import json,base64,subprocess,os
tok=open('/home/sandbox/.vault/github-pat-zain-arena-admin-panel-8fcf8c/password').read().strip()
repo='mohamedragab-design/mohamedragab-design.github.io'
def api(method,path,data=None):
    cmd=['curl','-s','-X',method,'https://api.github.com/repos/'+repo+path,'-H','Authorization: token '+tok,'-H','Accept: application/vnd.github+json']
    if data is not None:
        open('/tmp/aq/_b.json','w').write(json.dumps(data)); cmd+=['-d','@/tmp/aq/_b.json']
    out=subprocess.run(cmd,capture_output=True,text=True).stdout
    return json.loads(out or '{}')
base='/tmp/aq/web'
tree=[]
for r,_,fs in os.walk(base):
    for f in sorted(fs):
        if f.startswith('_'): continue
        p=os.path.join(r,f); rel=os.path.relpath(p,base).replace(os.sep,'/')
        b=api('POST','/git/blobs',{'content':base64.b64encode(open(p,'rb').read()).decode(),'encoding':'base64'})
        tree.append({'path':'aqary/'+rel,'mode':'100644','type':'blob','sha':b['sha']})
        print(rel,'blob ok' if b.get('sha') else b)
ref=api('GET','/git/ref/heads/main'); parent=ref['object']['sha']
t=api('POST','/git/trees',{'base_tree':parent,'tree':tree})
c=api('POST','/git/commits',{'message':'Aqary World web update (purple buttons, sheet spacing)','tree':t['sha'],'parents':[parent]})
u=api('PATCH','/git/refs/heads/main',{'sha':c['sha'],'force':False})
print('commit',c.get('sha'),'ref',u.get('object',{}).get('sha'))
