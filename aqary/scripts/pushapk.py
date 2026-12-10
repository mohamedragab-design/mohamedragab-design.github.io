import json,base64,subprocess
tok=open('/home/sandbox/.vault/github-pat-zain-arena-admin-panel-8fcf8c/password').read().strip()
repo='mohamedragab-design/mohamedragab-design.github.io'
def api(method,path,data=None):
    cmd=['curl','-s','-X',method,'https://api.github.com/repos/'+repo+path,'-H','Authorization: token '+tok,'-H','Accept: application/vnd.github+json']
    if data is not None:
        open('/tmp/aq/_b2.json','w').write(json.dumps(data)); cmd+=['-d','@/tmp/aq/_b2.json']
    return json.loads(subprocess.run(cmd,capture_output=True,text=True).stdout or '{}')
p='/tmp/aq/Aqary-World-v1.5.apk'
b=api('POST','/git/blobs',{'content':base64.b64encode(open(p,'rb').read()).decode(),'encoding':'base64'})
print('blob',b.get('sha'))
ref=api('GET','/git/ref/heads/main'); parent=ref['object']['sha']
t=api('POST','/git/trees',{'base_tree':parent,'tree':[{'path':'aqary/download/Aqary-World-v1.5.apk','mode':'100644','type':'blob','sha':b['sha']}]})
c=api('POST','/git/commits',{'message':'Aqary World APK v1.4 (in-app WebView for platforms)','tree':t['sha'],'parents':[parent]})
u=api('PATCH','/git/refs/heads/main',{'sha':c['sha'],'force':False})
print('commit',c.get('sha'),'ref',u.get('object',{}).get('sha'))
