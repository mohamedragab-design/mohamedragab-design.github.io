import csv, io
from common import get, write

BASE = 'https://publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/'
MONTH = '2025-09'
PT = {'Detached': 'house', 'Semi_Detached': 'house2', 'Terraced': 'terraced', 'Flat': 'flat'}
rows = []
rows_total = 0
status = 'ok'; err = None
try:
    raw = get(BASE + 'Average-prices-%s.csv' % MONTH, timeout=180)
    rd = list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig', 'replace'))))
    latest = max(r['Date'] for r in rd)
    for r in rd:
        if r['Date'] != latest or not r['Average_Price']: continue
        rows.append({'c': 'GB', 'area': r['Region_Name'], 'pt': 'all', 'n': None,
                     'med': int(float(r['Average_Price'])), 'cur': 'GBP', 'last': latest,
                     'chg': float(r['Annual_Change']) if r['Annual_Change'] else None})
        rows_total += 1
    raw2 = get(BASE + 'Average-prices-Property-Type-%s.csv' % MONTH, timeout=180)
    for r in csv.DictReader(io.StringIO(raw2.decode('utf-8-sig', 'replace'))):
        if r['Date'] != latest: continue
        for k, v in PT.items():
            p = r.get(k + '_Average_Price')
            if not p: continue
            ch = r.get(k + '_Annual_Change')
            rows.append({'c': 'GB', 'area': r['Region_Name'], 'pt': v, 'n': None,
                         'med': int(float(p)), 'cur': 'GBP', 'last': latest,
                         'chg': float(ch) if ch else None})
            rows_total += 1
except Exception as e:
    status = 'failed'; err = str(e)[:200]

write('uk.json', {'source': 'HM Land Registry — UK House Price Index', 'url': 'https://www.gov.uk/government/statistical-data-sets/uk-house-price-index-data-downloads',
                  'licence': 'Open Government Licence v3', 'month': MONTH, 'rows': rows_total, 'status': status,
                  'error': err, 'areas': rows})
print('uk rows', rows_total, status, err)
