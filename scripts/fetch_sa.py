import csv, io, json, urllib.parse
from collections import defaultdict
from common import get, med, write

API = 'https://open.data.gov.sa/data/api'
H = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
     'Accept': 'application/json'}
rows_total = 0; status = 'failed'; err = None; used = None
g = defaultdict(lambda: {'p': [], 'n': 0, 'last': ''})
try:
    org = json.loads(get(API + '/organizations?version=-1&organization=' + urllib.parse.quote('وزارة العدل'), headers=H, timeout=90).decode())
    dsets = []
    for o in (org.get('data') or org.get('organizations') or []):
        for d in (o.get('datasets') or []):
            dsets.append(d)
    print('datasets', len(dsets))
    picked = [d for d in dsets if any(k in (d.get('title') or '') for k in ['صفقات', 'عقاري', 'عقار'])][:3]
    for d in picked:
        did = d.get('id') or d.get('dataset_id')
        res = json.loads(get(API + '/datasets/resources?version=-1&dataset=' + str(did), headers=H, timeout=90).decode())
        for r in (res.get('data') or res.get('resources') or [])[:2]:
            url = r.get('url') or r.get('download_url') or r.get('link')
            if not url or not str(url).lower().endswith(('.csv', '.csv.gz')): continue
            try:
                raw = get(url, timeout=600, headers=H)
                if len(raw) < 5000: continue
                txt = raw.decode('utf-8-sig', 'replace')
                rd = csv.DictReader(io.StringIO(txt))
                cols = {c.strip(): c for c in (rd.fieldnames or [])}
                def col(*names):
                    for n in names:
                        for k, v in cols.items():
                            if n in k: return v
                    return None
                c_city = col('المدينة', 'city'); c_dist = col('الحي', 'district'); c_price = col('السعر', 'price')
                c_size = col('المساحة', 'area'); c_date = col('التاريخ', 'date')
                if not (c_price and c_dist): continue
                used = url
                for row in rd:
                    try: v = float(str(row.get(c_price) or '').replace(',', ''))
                    except Exception: continue
                    if v <= 0: continue
                    k = ((row.get(c_city) or '').strip(), (row.get(c_dist) or '').strip())
                    d2 = g[k]; d2['n'] += 1
                    if len(d2['p']) < 4000: d2['p'].append(v)
                    dt = str(row.get(c_date) or '')[:10]
                    if dt > d2['last']: d2['last'] = dt
                    rows_total += 1
                if rows_total: status = 'ok'; break
            except Exception as e:
                err = str(e)[:200]
        if rows_total: break
except Exception as e:
    err = str(e)[:200]
    print('ERR', e)

areas = []
for (city, dist), d in g.items():
    if d['n'] < 3 or not dist: continue
    areas.append({'c': 'SA', 'city': city, 'area': dist, 'pt': 'other', 'n': d['n'], 'med': med(d['p']), 'cur': 'SAR', 'last': d['last']})
areas.sort(key=lambda x: -x['n'])
write('sa.json', {'source': 'Saudi Open Data (Ministry of Justice real estate transactions)', 'url': 'https://open.data.gov.sa',
                  'licence': 'Saudi Open Data Licence', 'rows': rows_total, 'status': status, 'error': err, 'file': used, 'areas': areas[:800]})
