import csv, io, json, re, urllib.parse
from collections import defaultdict
from common import get, med, write

PAGE = 'https://www.dubaipulse.gov.ae/data/dld-transactions/dld_transactions-open'
cands = []
try:
    html = get(PAGE, timeout=90).decode('utf-8', 'replace')
    cands += re.findall(r'https?://[^"\'\s]+?\.csv', html)
    for m in re.finditer(r'/dataset/[^"\'\s]+/resource/[^"\'\s]+/download[^"\'\s]*', html):
        cands.append('https://www.dubaipulse.gov.ae' + m.group(0))
except Exception as e:
    print('page err', e)

cands += ['https://www.dubaipulse.gov.ae/dataset/dld-transactions/resource/dld_transactions-open/download/Transactions.csv',
          'https://www.dubaipulse.gov.ae/dataset/dld-transactions/resource/0f1a6b1e/download/transactions.csv']
seen = []
for c in cands:
    if c not in seen: seen.append(c)

rows_total = 0
g = defaultdict(lambda: {'p': [], 'm2': [], 'n': 0, 'last': ''})
status = 'failed'; err = None; used = None
for url in seen[:6]:
    try:
        raw = get(url, timeout=900)
        if len(raw) < 5000: continue
        txt = raw.decode('utf-8', 'replace')
        if ',' not in txt[:2000]: continue
        rd = csv.DictReader(io.StringIO(txt))
        cols = {c.lower().strip(): c for c in (rd.fieldnames or [])}
        def col(*names):
            for n in names:
                if n in cols: return cols[n]
            return None
        c_area = col('area_name_en'); c_pt = col('property_type_en'); c_val = col('actual_worth')
        c_date = col('instance_date'); c_size = col('procedure_area'); c_grp = col('trans_group_en')
        if not (c_area and c_val): continue
        used = url
        for r in rd:
            if c_grp and (r.get(c_grp) or '').lower() != 'sales': continue
            try: v = float(str(r.get(c_val) or '').replace(',', ''))
            except Exception: continue
            if v <= 0: continue
            k = ((r.get(c_area) or '').strip(), (r.get(c_pt) or '').strip())
            if not k[0]: continue
            d = g[k]; d['n'] += 1
            if len(d['p']) < 4000: d['p'].append(v)
            if c_size:
                try:
                    s = float(str(r.get(c_size) or '').replace(',', ''))
                    if s > 5 and len(d['m2']) < 4000: d['m2'].append(v / s)
                except Exception: pass
            dt = (r.get(c_date) or '')[:10]
            if dt > d['last']: d['last'] = dt
            rows_total += 1
        if rows_total: status = 'ok'; break
    except Exception as e:
        err = str(e)[:200]
        print('ERR', url[:80], e)

areas = []
for (area, pt), d in g.items():
    if d['n'] < 3: continue
    areas.append({'c': 'AE', 'city': 'Dubai', 'area': area, 'pt': (pt or 'other').lower(), 'n': d['n'],
                  'med': med(d['p']), 'm2': med(d['m2']), 'cur': 'AED', 'last': d['last']})
areas.sort(key=lambda x: -x['n'])
write('dubai.json', {'source': 'Dubai Land Department - Open Data (Transactions)', 'url': PAGE,
                     'licence': 'Dubai Pulse open data', 'rows': rows_total, 'status': status, 'error': err,
                     'file': used, 'areas': areas[:800]})
