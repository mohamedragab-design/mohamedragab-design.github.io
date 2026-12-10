import json,urllib.request,re
T=open('/home/sandbox/.vault/supabase-access-token-cli-deploy-zain-3beb75/password').read().strip()
def sql(q):
    req=urllib.request.Request('https://api.supabase.com/v1/projects/ggfszanqfmipjusvmyta/database/query',data=json.dumps({'query':q}).encode(),headers={'Authorization':'Bearer '+T,'Content-Type':'application/json'},method='POST')
    return urllib.request.urlopen(req,timeout=60).read().decode()
def get(u):
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    return json.loads(urllib.request.urlopen(r,timeout=40).read().decode())
sql("alter table aq_projects add column if not exists image text;")
rows=[];page=1
while page<=6:
    d=get(f'https://vistoraeg.com/wp-json/wp/v2/pcm_property?per_page=100&page={page}&_embed=wp:featuredmedia&_fields=id,link,title,excerpt,_links,_embedded')
    if not isinstance(d,list) or not d: break
    for x in d:
        img=None
        try:
            fm=x['_embedded']['wp:featuredmedia'][0]
            img=(fm.get('media_details') or {}).get('sizes',{}).get('medium_large',{}).get('source_url') or fm.get('source_url')
        except Exception: pass
        ex=re.sub('<[^>]+>','',x['excerpt']['rendered']).strip()
        m=re.search(r'تبدأ من\s*([\d,]{4,})',ex); price=int(m.group(1).replace(',','')) if m else None
        rows.append({'url':x['link'],'img':img,'price':price})
    page+=1
print('rows',len(rows),'with img',sum(1 for r in rows if r['img']))
for i in range(0,len(rows),150):
    ch=json.dumps(rows[i:i+150],ensure_ascii=False)
    sql("""update aq_projects p set image=v.img, price_from=coalesce(p.price_from,v.price) from jsonb_to_recordset($j$"""+ch+"""$j$::jsonb) as v(url text,img text,price bigint) where p.url=v.url;""")
print(sql("select count(*) c, count(image) with_img, count(price_from) with_price from aq_projects"))
