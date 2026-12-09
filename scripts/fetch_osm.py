import json
from common import get, write

MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter',
           'https://overpass.private.coffee/api/interpreter', 'https://overpass.osm.ch/api/interpreter']
AREAS = [('Cairo Governorate', 'cairo'), ('Giza Governorate', 'giza'), ('Alexandria Governorate', 'alexandria'),
         ('Qalyubia Governorate', 'qalyubia'), ('Port Said Governorate', 'portsaid'), ('Suez Governorate', 'suez'),
         ('Dakahlia Governorate', 'dakahlia'), ('Sharqia Governorate', 'sharqia'), ('Gharbia Governorate', 'gharbia'),
         ('Monufia Governorate', 'monufia'), ('Beheira Governorate', 'beheira'), ('Kafr el-Sheikh Governorate', 'kafrelsheikh'),
         ('Damietta Governorate', 'damietta'), ('Faiyum Governorate', 'faiyum'), ('Beni Suef Governorate', 'benisuef'),
         ('Minya Governorate', 'minya'), ('Asyut Governorate', 'asyut'), ('Sohag Governorate', 'sohag'),
         ('Qena Governorate', 'qena'), ('Luxor Governorate', 'luxor'), ('Aswan Governorate', 'aswan'),
         ('Red Sea Governorate', 'redsea'), ('Matrouh Governorate', 'matrouh'), ('North Sinai Governorate', 'northsinai'),
         ('South Sinai Governorate', 'southsinai'), ('New Valley Governorate', 'newvalley'), ('Ismailia Governorate', 'ismailia')]

def q(areas):
    parts = []
    for i, (name, _) in enumerate(areas):
        parts.append('area["name:en"="%s"]["boundary"="administrative"]->.a%d;' % (name, i))
    body = ''
    for i, (_, slug) in enumerate(areas):
        body += '(node["office"="estate_agent"](area.a%d);way["office"="estate_agent"](area.a%d););' % (i, i)
    return '[out:json][timeout:180];%s%sout center tags;' % (''.join(parts), body)

out = []
status = 'ok'; err = None
BATCH = 5
for start in range(0, len(AREAS), BATCH):
    chunk = AREAS[start:start + BATCH]
    data = None
    for m in MIRRORS:
        try:
            r = get(m + '?data=' + __import__('urllib.parse', fromlist=['quote']).quote(q(chunk)), timeout=240)
            j = json.loads(r.decode('utf-8', 'replace'))
            data = j.get('elements', [])
            break
        except Exception as e:
            err = str(e)[:160]
            continue
    if data is None:
        status = 'partial' if out else 'failed'
        continue
    for el in data:
        t = el.get('tags') or {}
        name = t.get('name') or t.get('name:en') or t.get('operator')
        if not name: continue
        lat = el.get('lat') or (el.get('center') or {}).get('lat')
        lon = el.get('lon') or (el.get('center') or {}).get('lon')
        addr = ' '.join(x for x in [t.get('addr:street'), t.get('addr:housenumber'), t.get('addr:district'), t.get('addr:city')] if x)
        out.append({'n': name, 'g': chunk[0][1] if len(chunk) == 1 else None,
                    'gov': None, 'a': addr or t.get('addr:full') or '', 'p': t.get('phone') or t.get('contact:phone') or '',
                    'w': t.get('website') or t.get('contact:website') or '', 'lat': lat, 'lon': lon,
                    'osm': '%s/%s' % (el.get('type'), el.get('id'))})
    print('chunk', start, 'total', len(out))

# assign governorate by point-in-polygon is overkill: match by addr:city / area name keyword
import unicodedata
seen = set(); clean = []
for a in out:
    k = (a['n'].strip().lower(), round((a['lat'] or 0), 3), round((a['lon'] or 0), 3))
    if k in seen: continue
    seen.add(k); clean.append(a)
write('osm-agents.json', {'source': 'OpenStreetMap contributors', 'url': 'https://www.openstreetmap.org',
                          'licence': 'ODbL 1.0', 'rows': len(clean), 'status': status, 'error': err, 'items': clean})
