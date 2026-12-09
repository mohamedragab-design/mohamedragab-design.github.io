import json, os, statistics, urllib.request, gzip, io, sys, time

UA = {'User-Agent':'AqaryWorld-DataBot/1.0 (+https://mohamedragab-design.github.io/aqary/)'}

def get(url, timeout=180, headers=None):
    req = urllib.request.Request(url, headers={**UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = r.read()
        if r.headers.get('Content-Encoding') == 'gzip' or url.endswith('.gz'):
            try: data = gzip.decompress(data)
            except Exception: pass
        return data

def med(xs):
    xs = [x for x in xs if x is not None]
    return round(statistics.median(xs)) if xs else None

def write(name, obj):
    os.makedirs('data', exist_ok=True)
    with open('data/' + name, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
    print('wrote', name, os.path.getsize('data/' + name), 'bytes')
