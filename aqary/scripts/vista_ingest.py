import json,urllib.request,re,time
T=open('/home/sandbox/.vault/supabase-access-token-cli-deploy-zain-3beb75/password').read().strip()
def sql(q):
    req=urllib.request.Request('https://api.supabase.com/v1/projects/ggfszanqfmipjusvmyta/database/query',data=json.dumps({'query':q}).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'},method='POST')
    return urllib.request.urlopen(req,timeout=60).read().decode()
def get(u):
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(r,timeout=40).read().decode())
rows=[];page=1
while page<=6:
    d=get(f'https://vistoraeg.com/wp-json/wp/v2/pcm_property?per_page=100&page={page}&_fields=id,link,title,excerpt,modified')
    if not isinstance(d,list) or not d: break
    for x in d:
        t=re.sub('<[^>]+>','',x['title']['rendered']).strip()
        ex=re.sub('<[^>]+>','',x['excerpt']['rendered']).strip()
        price=None
        m=re.search(r'تبدأ من\s*([\d,]{4,})',ex)
        if m: price=int(m.group(1).replace(',',''))
        dev=None
        m2=re.search(r'من\s+([^\s]+(?:\s+[^\s]+){0,3})\s+في\s+',ex)
        if m2: dev=m2.group(1).strip()
        city=None
        m3=re.search(r'في\s+(نيو هيليوبوليس|العاصمة الإدارية|المستقبل|مدينة نصر|التجمع الخامس|الشروق|العين السخنة|الساحل الشمالي|6 أكتوبر|الجيزة|القاهرة)',ex)
        if m3: city=m3.group(1)
        rows.append({'name':t,'developer':dev,'city':city,'area':None,'price_from':price,'currency':'EGP','handover':None,'url':x['link'],'status':'published','source':'Vistora','updated_at':x['modified']})
    page+=1
print('projects',len(rows))
sql("alter table aq_projects add column if not exists source text;")
sql("alter table aq_projects add column if not exists source_url text;")
sql("alter table aq_projects add column if not exists updated_at timestamptz;")
sql("alter table aq_projects add column if not exists ext_id text;")
sql("create unique index if not exists aq_projects_ext_uid on aq_projects(ext_id) where ext_id is not null;")
sql("grant select on aq_projects to anon, authenticated; grant all on aq_projects to service_role;")
for i in range(0,len(rows),150):
    ch=json.dumps(rows[i:i+150],ensure_ascii=False)
    q="""insert into aq_projects(name,developer,city,area,price_from,currency,handover,url,status,source,ext_id,updated_at)
select name,developer,city,area,price_from,currency,handover,url,status,source,url,updated_at::timestamptz
from jsonb_to_recordset($j$"""+ch+"""$j$::jsonb) as x(name text,developer text,city text,area text,price_from bigint,currency text,handover text,url text,status text,source text,updated_at text)
on conflict (ext_id) where ext_id is not null do update set name=excluded.name,developer=excluded.developer,city=excluded.city,price_from=excluded.price_from,url=excluded.url,updated_at=excluded.updated_at;"""
    sql(q)
print(sql("select count(*) c, count(price_from) with_price from aq_projects"))
