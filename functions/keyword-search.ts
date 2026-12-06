// keyword-search: live keyword + country search for the numbers app.
// One Google search via SearchApi per NEW keyword+country (cached 7 days), then reads each result page
// and keeps only contacts the page itself publishes (wa.me, tel:, facebook, instagram, mailto).
const CORS={"access-control-allow-origin":"*","access-control-allow-headers":"authorization, x-client-info, apikey, content-type","access-control-allow-methods":"POST, GET, OPTIONS","content-type":"application/json"};
const KEY=Deno.env.get("SEARCHAPI_KEY")||"";
const SB=Deno.env.get("SUPABASE_URL")!, SR=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CN:Record<string,[string,string,string]>={EG:["مصر","Egypt","eg"],SA:["السعودية","Saudi Arabia","sa"],AE:["الإمارات","UAE","ae"],KW:["الكويت","Kuwait","kw"],QA:["قطر","Qatar","qa"],BH:["البحرين","Bahrain","bh"],OM:["عمان","Oman","om"],US:["أمريكا","United States","us"],GB:["بريطانيا","United Kingdom","gb"],DE:["ألمانيا","Germany","de"],FR:["فرنسا","France","fr"],NL:["هولندا","Netherlands","nl"],ES:["إسبانيا","Spain","es"],IT:["إيطاليا","Italy","it"]};
const BAD=/facebook|instagram|twitter|x\.com|youtube|linkedin|tiktok|wikipedia|pinterest|reddit|quora|amazon|snapchat|google|bayt|indeed|gulftalent|naukri/i;
const WA=/(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)\+?(\d{8,15})/gi, TEL=/href="tel:([+\d\s\-()]{7,20})"/gi, ML=/href="mailto:([^"?]+)/gi;
const FB=/https?:\/\/(?:www\.|m\.)?facebook\.com\/(?!sharer|share|plugins|tr\?|dialog|login)[A-Za-z0-9_.\-\/]{3,80}/i, IG=/https?:\/\/(?:www\.)?instagram\.com\/(?!p\/|explore|accounts|share)[A-Za-z0-9_.]{2,40}/i;
async function rest(path:string,init:RequestInit={}){return fetch(SB+"/rest/v1/"+path,{...init,headers:{apikey:SR,Authorization:"Bearer "+SR,"content-type":"application/json",...(init.headers||{})}})}
async function remaining():Promise<number|null>{try{const r=await fetch("https://www.searchapi.io/api/v1/me?api_key="+encodeURIComponent(KEY));const j=await r.json();return j?.account?.remaining_searches??null}catch{return null}}
async function page(u:string){try{const c=new AbortController();const t=setTimeout(()=>c.abort(),6000);const r:any=await fetch(u,{signal:c.signal,redirect:"follow",headers:{"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}});clearTimeout(t);return {h:(await r.text()).slice(0,400000),final:r.url as string}}catch{return null}}
function pick(h:string){const wa=[...new Set([...h.matchAll(WA)].map(m=>m[1]))],tel=[...new Set([...h.matchAll(TEL)].map(m=>m[1].replace(/[^\d+]/g,"")))],ml=[...new Set([...h.matchAll(ML)].map(m=>m[1]))];return{wa:wa[0]||"",tel:tel[0]||"",mail:ml[0]||"",fb:(h.match(FB)||[""])[0].replace(/\/$/,""),ig:(h.match(IG)||[""])[0].replace(/\/$/,"")}}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:CORS});
 let b:any={};try{b=req.method==="POST"?await req.json():Object.fromEntries(new URL(req.url).searchParams)}catch{}
 const q=String(b.q||"").trim().slice(0,80), c=String(b.country||"").toUpperCase();
 if(b.mode==="quota")return new Response(JSON.stringify({ok:true,remaining:await remaining()}),{headers:CORS});
 if(!q)return new Response(JSON.stringify({ok:false,error:"no keyword"}),{status:400,headers:CORS});
 const key=(q.toLowerCase()+"|"+c);
 const cr=await rest("kw_cache?key=eq."+encodeURIComponent(key)+"&select=result,created_at");
 if(cr.ok){const a=await cr.json();if(a[0]&&Date.now()-Date.parse(a[0].created_at)<7*864e5){return new Response(JSON.stringify({...a[0].result,cached:true,remaining:await remaining()}),{headers:CORS})}}
 const rem=await remaining();
 if(rem!==null&&rem<=0)return new Response(JSON.stringify({ok:false,error:"quota",remaining:0}),{headers:CORS});
 const m=CN[c];const query=m?`${q} ${m[0]} واتساب`:`${q} واتساب`;
 const u="https://www.searchapi.io/api/v1/search?engine=google&num=20"+(m?"&gl="+m[2]:"")+"&api_key="+encodeURIComponent(KEY)+"&q="+encodeURIComponent(query);
 let org:any[]=[];try{const r=await fetch(u);const j=await r.json();org=j.organic_results||[]}catch{}
 const seen=new Set<string>();const items:any[]=[];const rows:any[]=[];let nocontact=0;let social=0;
 const PH=/(?:\+|00)?\d[\d\s\-]{8,14}\d/g;
 for(const o of org){try{const h=String(o.domain||new URL(o.link).host).replace(/^www\./,"");
  const sn0=((o.title||"")+" "+(o.snippet||"")).replace(/[٠-٩]/g,(d:string)=>String(d.charCodeAt(0)-1632));
  if(/instagram\.com|facebook\.com/.test(h)){const ph=(sn0.match(PH)||[]).map((x:string)=>x.replace(/[^\d+]/g,"")).filter((x:string)=>x.replace(/\D/g,"").length>=9)[0]||"";const ig=/instagram/.test(h);social++;rows.push({name:String(o.title||h).split(/\s[|\-–—:•]\s/)[0].slice(0,70),site:o.link,source:o.link,checked:new Date().toISOString().slice(0,10),wa:"",tel:ph,mail:"",fb:ig?"":o.link,ig:ig?o.link:"",from:"snippet"});continue}
  if(BAD.test(h)||seen.has(h))continue;seen.add(h);items.push({host:h,url:o.link,title:o.title||h})}catch{}}
 await Promise.all(items.slice(0,20).map(async it=>{const pg:any=await page(it.url);if(!pg||!pg.h){nocontact++;return}const fh=(()=>{try{return new URL(pg.final).host.replace(/^www\./,"")}catch{return it.host}})();it.host=fh;it.url=pg.final;const p=pick(pg.h);if(!p.wa&&!p.tel&&!p.fb&&!p.ig&&!p.mail){nocontact++;return}rows.push({name:String(it.title).split(/\s[|\-–—:]\s/)[0].slice(0,70),site:"https://"+it.host+"/",source:it.url,checked:new Date().toISOString().slice(0,10),...p})}));
 const result={ok:true,q,country:c,searched:items.length,social,results:org.length,nocontact,count:rows.length,rows};
 if(org.length)await rest("kw_cache?on_conflict=key",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({key,result,created_at:new Date().toISOString()})});
 return new Response(JSON.stringify({...result,cached:false,remaining:await remaining()}),{headers:CORS});
});
