import json,urllib.request,time,os
T=open('/home/sandbox/.vault/supabase-access-token-cli-deploy-zain-3beb75/password').read().strip()
REF='ggfszanqfmipjusvmyta'
def sql(q):
    req=urllib.request.Request(f'https://api.supabase.com/v1/projects/{REF}/database/query',
        data=json.dumps({'query':q}).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'},method='POST')
    return urllib.request.urlopen(req,timeout=60).read().decode()
def get(u):
    r=urllib.request.Request(u,headers={'User-Agent':'AqaryWorld/1.0'})
    return json.loads(urllib.request.urlopen(r,timeout=40).read().decode())
rows=[];url='https://www.ajar-eg.com/api/public/units?limit=50';pages=0
while url and pages<25:
    d=get(url);pages+=1
    for u in d['data']:
        rows.append({'id':u['id'],'title':u['title'],'type':u.get('type'),'area':u.get('area'),
          'gov':(u.get('address') or {}).get('governorate'),'city':(u.get('address') or {}).get('city'),
          'district':(u.get('address') or {}).get('district'),'price':u.get('price'),'currency':u.get('currency'),
          'period':u.get('pricePeriod'),'space':u.get('space'),'rooms':u.get('rooms'),'baths':u.get('bathrooms'),
          'furnished':u.get('furnished'),'status':u.get('status'),'image':u.get('image'),'url':u.get('url'),
          'updated_at':u.get('updatedAt')})
    url=d['meta'].get('next') if d['meta'].get('hasMore') else None
print('fetched',len(rows),'pages',pages)
sql("""create table if not exists aq_units(
 id text primary key, title text, type text, area text, gov text, city text, district text,
 price numeric, currency text, period text, space numeric, rooms text, baths int, furnished text,
 status text, image text, url text, source text default 'ajar', updated_at timestamptz, fetched_at timestamptz default now());""")
sql("alter table aq_units enable row level security;")
sql("drop policy if exists aq_units_read on aq_units; create policy aq_units_read on aq_units for select using (true);")
sql("grant select on aq_units to anon, authenticated; grant all on aq_units to service_role;")
for i in range(0,len(rows),150):
    chunk=json.dumps(rows[i:i+150],ensure_ascii=False)
    q="""insert into aq_units(id,title,type,area,gov,city,district,price,currency,period,space,rooms,baths,furnished,status,image,url,updated_at)
select id,title,type,area,gov,city,district,price,currency,period,space,rooms,baths,furnished,status,image,url,updated_at::timestamptz
from jsonb_to_recordset($j$"""+chunk+"""$j$::jsonb) as x(id text,title text,type text,area text,gov text,city text,district text,price numeric,currency text,period text,space numeric,rooms text,baths int,furnished text,status text,image text,url text,updated_at text)
on conflict (id) do update set title=excluded.title,area=excluded.area,gov=excluded.gov,city=excluded.city,district=excluded.district,price=excluded.price,space=excluded.space,rooms=excluded.rooms,baths=excluded.baths,furnished=excluded.furnished,status=excluded.status,image=excluded.image,url=excluded.url,updated_at=excluded.updated_at,fetched_at=now();"""
    sql(q); print('upserted',i+len(rows[i:i+150]))
print(sql("select count(*) c, min(price) mn, max(price) mx from aq_units"))
sql("""insert into aq_sources(key,name,url,licence,rows,status,note,last_run) values('ajar','أجّر (ajar-eg.com)','https://www.ajar-eg.com/data','Public read API, attribution + link required',933,'ok','free keyless public API',now())
on conflict (key) do update set rows=933,status='ok',last_run=now(),note='free keyless public API';""")
