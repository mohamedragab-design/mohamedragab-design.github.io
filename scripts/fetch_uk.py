import csv, io, json, sys
from collections import defaultdict
from common import get, med, write

BASE = 'https://prod.publicdata.landregistry.gov.uk.s3.amazonaws.com/pp-%s.csv'
YEARS = ['2024', '2025']
PT = {'D': 'detached', 'S': 'semi', 'T': 'terraced', 'F': 'flat', 'O': 'other'}
rows_total = 0
groups = defaultdict(lambda: {'p': [], 'n': 0})
districts = defaultdict(lambda: {'p': [], 'n': 0})
status = 'ok'; err = None
for y in YEARS:
    try:
        raw = get(BASE % y, timeout=600)
        txt = io.StringIO(raw.decode('utf-8', 'replace'))
        for row in csv.reader(txt):
            if len(row) < 16 or row[1] in ('', 'Price'):
                continue
            try: price = int(float(row[1]))
            except Exception: continue
            if price <= 0: continue
            pc = (row[3] or '').strip().upper()
            outward = pc.split(' ')[0] if pc else ''
            pt = PT.get(row[4], 'other')
            town = (row[12] or row[11] or '').strip()
            if outward and len(outward) <= 5:
                g = groups[(outward, pt)]
                if len(g['p']) < 4000: g['p'].append(price)
                g['n'] += 1
                g['town'] = town
            if town:
                d = districts[(town, pt)]
                if len(d['p']) < 8000: d['p'].append(price)
                d['n'] += 1
            rows_total += 1
        print(y, 'rows so far', rows_total)
    except Exception as e:
        status = 'partial' if rows_total else 'failed'
        err = str(e)[:200]
        print('ERR', y, e)

areas = []
for (outward, pt), g in groups.items():
    if g['n'] < 5: continue
    areas.append({'c': 'GB', 'area': outward, 'town': g.get('town', ''), 'pt': pt,
                  'n': g['n'], 'med': med(g['p']), 'cur': 'GBP'})
areas.sort(key=lambda x: -x['n'])
areas = areas[:1200]

cities = []
for (town, pt), d in districts.items():
    if d['n'] < 20: continue
    cities.append({'c': 'GB', 'area': town, 'pt': pt, 'n': d['n'], 'med': med(d['p']), 'cur': 'GBP'})
cities.sort(key=lambda x: -x['n'])

write('uk.json', {'source': 'HM Land Registry - Price Paid Data', 'url': 'https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads',
                  'licence': 'Open Government Licence v3', 'years': YEARS, 'rows': rows_total, 'status': status,
                  'error': err, 'areas': areas, 'cities': cities[:400]})
