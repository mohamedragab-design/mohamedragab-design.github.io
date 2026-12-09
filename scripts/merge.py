import json, os, datetime
from common import write

SRC = {
 'uk':     ('GB', 'HM Land Registry — Price Paid Data', 'uk.json', 'https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads', 'Open Government Licence v3'),
 'dubai':  ('AE', 'Dubai Land Department — Open Data', 'dubai.json', 'https://www.dubaipulse.gov.ae/data/dld-transactions/dld_transactions-open', 'Dubai Pulse'),
 'sa':     ('SA', 'Saudi Open Data — Real estate transactions', 'sa.json', 'https://open.data.gov.sa', 'Saudi Open Data Licence'),
}
sources = []
areas = []
for key, (cc, name, fname, url, lic) in SRC.items():
    if not os.path.exists('data/' + fname):
        sources.append({'k': key, 'c': cc, 'n': name, 'u': url, 'lic': lic, 'rows': 0, 'status': 'failed', 'last': ''})
        continue
    j = json.load(open('data/' + fname, encoding='utf-8'))
    rows = j.get('rows', 0)
    src_areas = j.get('areas', [])
    if key == 'uk':
        src_areas = j.get('cities', []) + j.get('areas', [])
    last = ''
    for a in src_areas:
        if a.get('last') and a['last'] > last: last = a['last']
    sources.append({'k': key, 'c': cc, 'n': name, 'u': url, 'lic': lic, 'rows': rows,
                    'status': j.get('status', 'ok'), 'last': last or j.get('years', [''])[-1] if isinstance(j.get('years'), list) else last})
    for a in src_areas[:1500]:
        areas.append(a)

# cap and sort: most transacted areas first
areas.sort(key=lambda x: -(x.get('n') or 0))
areas = areas[:2200]
out = {'generated': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'), 'sources': sources, 'areas': areas}
write('market.json', out)
print('sources:', [(s['k'], s['status'], s['rows']) for s in sources], 'areas', len(areas))
