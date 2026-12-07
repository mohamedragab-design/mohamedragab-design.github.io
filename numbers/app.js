const CN={US:'أمريكا',GB:'بريطانيا',DE:'ألمانيا',FR:'فرنسا',NL:'هولندا',ES:'إسبانيا',IT:'إيطاليا',EU:'أوروبا',REMOTE:'عن بعد',EG:'مصر',SA:'السعودية',AE:'الإمارات',KW:'الكويت',QA:'قطر',BH:'البحرين',OM:'عمان'};
const FEM=/(سارة|ساره|مريم|فاطمة|نور|هدى|منى|دينا|ياسمين|آية|اية|رنا|ريم|لينا|سلمى|هبة|شيماء|نهى|أميرة|اميرة|ندى|sara|mariam|maryam|fatma|nour|huda|mona|dina|yasmin|aya|rana|reem|lina|salma|heba|amira|nada)/i;
const MAL=/(محمد|أحمد|احمد|محمود|علي|عمر|خالد|يوسف|إبراهيم|ابراهيم|مصطفى|حسن|كريم|طارق|عبدالله|عبد الله|سعد|فهد|mohamed|mohammed|ahmed|ahmad|ali|omar|khaled|youssef|ibrahim|mostafa|hassan|karim|tarek|abdullah|saad|fahad)/i;
const $=s=>document.querySelector(s);
const deb=(fn,ms=170)=>{let t;return(...x)=>{clearTimeout(t);t=setTimeout(()=>fn(...x),ms)}};
function toast(m){let d=document.getElementById('tst');if(!d){d=document.createElement('div');d.id='tst';d.className='toast';document.body.appendChild(d)}d.textContent=m;d.style.opacity=1;clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity=0,1600)}const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let B=[],W=[],J=[];
function appliedSet(){try{return new Set(JSON.parse(localStorage.getItem('applied')||'[]'))}catch{return new Set()}}
function toggleApplied(u){const s=appliedSet();if(s.has(u))s.delete(u);else s.add(u);localStorage.setItem('applied',JSON.stringify([...s]));toast(s.has(u)?'اتعلم: قدّمت عليه':'اتشال من قائمة التقديم')}
function showTab(name){const b=document.querySelector('.tabs button[data-t="'+name+'"]');if(!b)return;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));['jobs','wanted','biz','search','msg'].forEach(t=>$('#'+t).hidden=t!==name);try{localStorage.setItem('tab',name)}catch{}if(name==='jobs')loadJobs()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
// كل لينك خارجي بيفتح في تاب/متصفح حقيقي، مش في إطار جوه التطبيق
function gender(n){if(FEM.test(n))return'f';if(MAL.test(n))return'm';return''}
function wCard(r){return `<div class="card"><h3>${isNewJob(r)?'<span class="tag" style="background:#0a7d43;color:#fff">جديد</span> ':''}${esc(r.title)}</h3>${r.text?`<div class="meta">${esc(r.text.slice(0,160))}</div>`:''}<div class="meta"><span class="tag">${esc(r.platform)}</span>${r.country?`<span class="tag">${CN[r.country]}</span>`:''}${esc(r.name)} · ${esc(r.posted||'التاريخ غير ظاهر')}</div>${r.contact_in_post?.length?`<div class="meta">رقم في المنشور: ${r.contact_in_post.map(esc).join(' ، ')}</div>`:''}<div class="acts"><a target="_blank" rel="noopener" data-in href="${esc(r.url)}">افتح المنشور</a></div></div>`}
function bCard(r){const wa=r.status==='whatsapp';const n=r.number.replace(/\D/g,'');const g=gender(r.name);return `<div class="card"><h3>${esc(r.name)}</h3><div class="meta"><span class="tag ${wa?'wa':'ph'}">${wa?'رابط واتساب منشور':'رقم هاتف فقط'}</span><span class="tag">${CN[r.country]||''}</span><span class="tag">كلمة البحث: ${esc(r.field)}</span>${g?`<span class="tag">${g==='f'?'اسم بنات':'اسم ولاد'} (من الاسم)</span>`:''}</div><div class="meta" dir="ltr" style="text-align:right">+${esc(n.replace(/^0+/,''))}</div><div class="meta">المصدر: <a target="_blank" rel="noopener" data-in href="${esc(r.source)}">${esc(new URL(r.source).host)}</a> · اتشيّك ${esc(r.checked)}</div><div class="acts">${wa?`<a class="g" href="https://wa.me/${n}">واتساب</a>`:''}<a href="tel:+${n.replace(/^0+/,'')}">اتصال</a><button data-copy="+${esc(n.replace(/^0+/,''))}">نسخ الرقم</button><a target="_blank" rel="noopener" data-in href="${esc(r.site)}">الموقع</a></div></div>`}
function bFilter(q,c,f,g,s){q=(q||'').trim().toLowerCase();return B.filter(r=>(!c||r.country===c)&&(!s||r.status===s)&&(!g||gender(r.name)===g)&&(!q||(r.name+' '+r.field+' '+r.site).toLowerCase().includes(q)))}
function rWanted(){const c=$('#wc').value,q=$('#wq').value.trim();const l=W.filter(r=>(!c||r.country===c)&&(!q||(r.title+r.text).includes(q)));$('#wn').textContent=`${l.length} طلب منشور علناً (الأحدث أولاً). مستقل وخمسات مش بيعرضوا بلد صاحب الطلب، فالدولة بتظهر بس لما المنشور نفسه يذكرها (قليل). الفلتر بيخبّي الباقي. تحديث: ${WG}`;$('#wl').innerHTML=l.slice(0,150).map(wCard).join('')||'<p class="note">مفيش نتائج.</p>'}
function rBiz(){const l=bFilter($('#bf').value,$('#bc').value,0,$('#bg').value,$('#bs').value);$('#bn').textContent=`${l.length} نتيجة. كل رقم اتقرأ من صفحة حقيقية، ورابط الواتساب معناه الصفحة نفسها حاطاه.`;$('#bl').innerHTML=l.slice(0,200).map(bCard).join('')||'<p class="note">مفيش نتائج.</p>'}
let ALL=false;function rSearch(){const q=$('#sq').value.trim();if(!q&&!ALL){$('#sl').innerHTML='';return}const l=bFilter(q,$('#sc').value,0,'','');$('#sl').innerHTML=(l.length?l:[]).slice(0,100).map(bCard).join('')||'<p class="note">مفيش نتيجة جوه البيانات المجمعة.</p>'}
let WG='',JG='';

function appsLog(){try{return JSON.parse(localStorage.getItem('apps')||'[]')}catch{return[]}}
function drawApps(){const l=appsLog().slice(0,12);$('#mal').innerHTML=l.length?l.map(x=>`<div class="row"><b>${esc(x.company||'—')}</b> · ${esc(x.title||'')} <span class="meta">${new Date(x.t).toLocaleDateString('ar-EG')} · ${x.to?esc(x.to):'من غير إيميل'}</span></div>`).join(''):'<p class="note">لسه مفيش تقديمات مسجلة.</p>'}
function recordApp(o){const l=appsLog();l.unshift(o);localStorage.setItem('apps',JSON.stringify(l.slice(0,200)));drawApps()}
let cvName='';
function sendApp(){
 const cur=window.__cur||{};const to=(cur.c&&cur.c.mail)||'';const body=$('#mtx').value;
 const lg=applyLang(cur.country);const subj=(lg==='en'?`Application: ${cur.title||''} - Mohamed Ragab`:`تقديم على وظيفة ${cur.title||''} - محمد رجب`);
 recordApp({t:Date.now(),company:cur.company||$('#mco').value,title:cur.title||$('#mro').value,to,method:(window.NApp&&(window.NApp.shareCv||window.NApp.pickSend))?'app':'web'});
 if(window.NApp&&window.NApp.shareCv){window.NApp.shareCv(to,subj,body);$('#mst').textContent='الرسالة والـ CV جاهزين في تطبيق الميل: اضغط إرسال هناك.';return}
 if(window.NApp&&window.NApp.pickSend){window.NApp.pickSend(to,subj,body);$('#mst').textContent='اختار ملف الـ CV من اللي هيظهر، وبعدها تطبيق الميل هيفتح بالرسالة والملف جواه.';return}
 const dl=document.createElement('a');dl.href=CVPDF;dl.download='Mohamed-Ragab-CV.pdf';document.body.appendChild(dl);dl.click();dl.remove();
 setTimeout(()=>{location.href='mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body)},600);
 $('#mst').textContent=cvName?('فتحنا تطبيق الميل. ضيف الملف اللي اخترته ('+cvName+') وابعت.'):'فتحنا تطبيق الميل. ضيف الـ CV من جهازك وابعت.';
}

const GULF=/^(EG|SA|AE|KW|QA|BH|OM)$/;
const DEVRE=/mobile (app )?develop|application develop|app develop|ios develop|android develop|flutter|react native|web develop|web design|frontend|front-end|front end|backend|back-end|full ?stack|wordpress|laravel|php develop|shopify develop|node\.?js|django|ruby on rails|software develop|software engineer|programmer|javascript develop|typescript develop|react develop|angular develop|vue\.?js|web engineer|mobile engineer|software architect|مطور|مبرمج/i,BADRE=/data scien|machine learning engineer|devops|site reliability|security engineer|qa engineer|test engineer|salesforce|sap |embedded|firmware|hardware|network engineer|database admin|support engineer|solution architect|business analyst|scrum|product owner|technical writer|recruit/i;
const isDev=t=>DEVRE.test(t||'')&&!BADRE.test(t||'');
function applyLang(cc){return GULF.test(cc||'')?'ar':'en'}
function mailto(r,to){const lg=applyLang(r.country);const s=(lg==='en'?`Application: ${r.title} - Mohamed Ragab`:`تقديم على وظيفة ${r.title} - محمد رجب`);
 return `mailto:${to}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(msgText(r.company,r.title,lg))}`}
function isNewJob(r){const t=Date.parse(r.posted||'');return !isNaN(t)&&(Date.now()-t)<86400000}
function jCard(r){const c=r.c||{};const has=c.wa||c.fb||c.ig||c.tel||c.mail;
 return `<div class="card"><h3>${isNewJob(r)?'<span class="tag" style="background:#0a7d43;color:#fff">جديد</span> ':''}${esc(r.title)}</h3><div class="meta"><b>${esc(r.company||'الشركة غير ظاهرة في الإعلان')}</b></div><div class="meta"><span class="tag">${CN[r.country]||''}</span>${r.city?`<span class="tag">${esc(r.city.slice(0,30))}</span>`:''}<span class="tag">${esc(r.source)}</span> ${esc(r.posted||'التاريخ غير ظاهر')}</div>
 ${has?`<div class="meta">تواصل منشور على موقع الشركة نفسه</div>`:`<div class="nodirect">مفيش تواصل مباشر منشور: استخدم رابط التقديم.</div>`}
 <div class="acts">${c.wa?`<a class="g" href="https://wa.me/${esc(c.wa)}">واتساب</a>`:''}${c.fb?`<a target="_blank" rel="noopener" data-in href="${esc(c.fb)}">فيسبوك</a>`:''}${c.ig?`<a target="_blank" rel="noopener" data-in href="${esc(c.ig)}">انستجرام</a>`:''}${c.tel?`<a href="tel:${esc(c.tel)}">اتصال</a>`:''}${c.mail?`<a href="mailto:${esc(c.mail)}">إيميل</a>`:''}<a class="g" target="_blank" rel="noopener" href="${esc(r.url)}">قدّم على الموقع</a><button data-msg="${r.__i}">رسالة جاهزة</button><button data-app="${r.__i}">${appliedSet().has(r.url)?'✓ قدّمت عليه':'علّم كـ قدّمت'}</button>${c.mail?`<a href="${mailto(r,c.mail)}">إيميل تقديم</a>`:``}${r.company_site?`<a target="_blank" rel="noopener" data-in href="${esc(r.company_site)}">موقع الشركة</a>`:''}</div></div>`}
function jFilter(){const c=$('#jc').value,q=$('#jq').value.trim().toLowerCase();return J.filter(r=>(!c||r.country===c)&&(!q||(q==='@dev'?isDev(r.title):q==='ai'?/\bai\b|artificial/i.test(r.title):(r.title+' '+r.company).toLowerCase().includes(q))))}
let shown=120,onlyApplied=false,devOnly=false,newOnly=false;
function jList(){const l=jFilter().filter(r=>(!onlyApplied||appliedSet().has(r.url))&&(!devOnly||isDev(r.title))&&(!newOnly||isNewJob(r)));
 const ts=r=>{const t=Date.parse(r.posted||'');return isNaN(t)?0:t};
 return [...l].sort((a,b)=>ts(b)-ts(a));}
function drawJobs(){
 const l=window.__L||[],part=l.slice(0,shown);
 $('#jl').innerHTML=part.map(jCard).join('')||'<p class="note">مفيش نتائج.</p>';
 const m=$('#jmore');if(m){m.hidden=shown>=l.length;m.textContent='عرض المزيد ('+(l.length-shown)+' فاضل)'}
}
function rJobs(){
 const all=jList();window.__L=all;all.forEach((r,i)=>r.__i=i);
 const by={};all.forEach(r=>by[r.source]=(by[r.source]||0)+1);const wc=all.filter(r=>r.c&&Object.keys(r.c).length).length;
 $('#jn').textContent=`${all.length} إعلان وظيفة (${wc} منهم عليهم تواصل منشور على موقع الشركة)${onlyApplied?' - اللي علّمته كـ قدّمت بس':''}${devOnly?' - تطبيقات ومواقع بس':''}${newOnly?' - الجديد بس (آخر ٢٤ ساعة)':''}. الأحدث أولاً بين اللي تاريخه ظاهر. التحديث: ${JG||'…'}`;
 $('#js').textContent='حسب المصدر: '+(e=>e.slice(0,8).map(([k,v])=>k+' '+v).join(' · ')+(e.length>8?' · مواقع أخرى '+e.slice(8).reduce((s,x)=>s+x[1],0)+' (من '+(e.length-8)+' موقع)':''))(Object.entries(by).sort((a,b)=>b[1]-a[1]))+'. النتائج من بحث الويب العام ومن واجهات التوظيف العامة (Workable, Greenhouse, Lever, Ashby, SmartRecruiters, LinkedIn)، مش من جوجل نفسه ومش عدد مفتوح. الوظايف بتتحدث أوتوماتيك كل ساعة ونص تقريباً من المصادر دي.';
 shown=120;drawJobs();
}
(function(){const cb=document.querySelector('.chips');if(cb&&!cb.querySelector('[data-q="@new"]')){const nb=document.createElement('button');nb.className='chip';nb.dataset.q='@new';nb.textContent='جديد (٢٤ ساعة)';nb.onclick=()=>{newOnly=!newOnly;nb.classList.toggle('on',newOnly);rJobs()};cb.appendChild(nb)}})();
document.querySelectorAll('.chips .chip').forEach(b=>b.onclick=()=>{const q=b.dataset.q||'';if(q.charAt(0)==='@'){if(q==='@applied'){onlyApplied=!onlyApplied;b.classList.toggle('on',onlyApplied)}else if(q==='@dev'){devOnly=!devOnly;b.classList.toggle('on',devOnly)}else if(q==='@new'){newOnly=!newOnly;b.classList.toggle('on',newOnly)}rJobs();return}$('#jq').value=q;rJobs()});
document.addEventListener('click',e=>{const m=e.target.closest('#jmore');if(m){shown+=120;drawJobs();return}
 const ap=e.target.closest('[data-app]');if(ap){const r=window.__L[+ap.dataset.app];if(r){toggleApplied(r.url);drawJobs()}return}
 const cp=e.target.closest('[data-copy]');if(cp){const v=cp.dataset.copy;if(navigator.clipboard)navigator.clipboard.writeText(v);toast('اتنسخ: '+v)}});
let jobsPromise=null;
function loadJobs(){
 if(J.length)return Promise.resolve();
 if(jobsPromise)return jobsPromise;
 $('#jn').textContent='بيحمّل إعلانات الوظائف...';
 jobsPromise=fetch('data/jobs.json').then(r=>r.json()).then(jb=>{
  window.__cos=[...new Set(jb.rows.map(r=>r.company).filter(Boolean))].slice(0,3000);
  $('#mcl').innerHTML=window.__cos.map(c=>`<option value="${esc(c)}">`).join('');
  J=jb.rows;JG=jb.generated;rJobs();return J;
 }).catch(()=>{$('#jn').textContent='ملف الوظائف مش متاح دلوقتي.';jobsPromise=null});
 return jobsPromise;
}
Promise.all([fetch('data/business.json').then(r=>r.json()),fetch('data/wanted.json').then(r=>r.json())]).then(([b,w])=>{B=b.rows;W=w.rows;WG=w.generated;
 const opts='<option value="">كل الدول</option>'+Object.entries(CN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('#bc').innerHTML=opts;$('#sc').innerHTML=opts;
 $('#fl').innerHTML=[...new Set(B.map(r=>r.field))].map(f=>`<option value="${esc(f)}">`).join('');
 ['jc','jq'].forEach(i=>$('#'+i).oninput=deb(rJobs));['wc','wq'].forEach(i=>$('#'+i).oninput=deb(rWanted));['bc','bf','bg','bs'].forEach(i=>$('#'+i).oninput=deb(rBiz));['sq','sc'].forEach(i=>$('#'+i).oninput=deb(()=>{ALL=false;rSearch()}));$('#sall').onclick=()=>{ALL=true;$('#sq').value='';rSearch()};rWanted();rBiz();
 const last=(()=>{try{return localStorage.getItem('tab')}catch{}})();if(last&&last!=='jobs')showTab(last);
 if(!$('#jobs').hidden)loadJobs();
 setTimeout(()=>{if(!J.length&&!jobsPromise)loadJobs()},3000);
});
const SITE='https://mohamedragab-design.github.io/';
const CVPDF='https://mohamedragab-design.github.io/numbers/cv/Mohamed-Ragab-CV-821a5c3c.pdf',CVDOCX='https://mohamedragab-design.github.io/numbers/cv/Mohamed-Ragab-CV-821a5c3c.docx';
function msgText(co,role,lg){const c=(co||'').trim(),r=(role||'').trim();
 if(lg==='en')return `Hello${c?' '+c+' team':''},\n\n`+(r?`I saw your opening for ${r}${c?' at '+c:''} and wanted to reach out directly. `:`I am looking for companies that may need design help${c?' and came across '+c:''}. `)+`I'm Mohamed Ragab, a graphic designer. I work on logos and branding, social media page management and design, and video editing.\n\nMy work: ${SITE}\nCV: ${CVPDF}\n\nIf it helps, I can send a few samples that fit your field. Thank you for your time.\n\nMohamed Ragab`;
 return `السلام عليكم${c?' فريق '+c:''}،\n\n`+(r?`شفت إعلانكم عن وظيفة ${r}${c?' في '+c:''} وحبيت أتواصل معاكم مباشرة. `:`بدوّر على شركات ممكن تحتاج مصمم${c?' وقابلت '+c:''}. `)+`أنا محمد رجب، مصمم جرافيك. شغلي في تصميم اللوجو والهوية البصرية، وإدارة وتصميم صفحات السوشيال ميديا، ومونتاج الفيديو.\n\nأعمالي: ${SITE}\nالسيرة الذاتية: ${CVPDF}\n\nلو مناسب، أبعتلكم كام نموذج قريب من مجالكم. شكراً لوقتكم.\n\nمحمد رجب`}
let edited=false;
function rMsg(force){if(edited&&!force)return;$('#mtx').value=msgText($('#mco').value,$('#mro').value,$('#mlg').value);edited=false;updSend()}
function updSend(){const n=($('#mwa').value||'').replace(/\D/g,'');const t=encodeURIComponent($('#mtx').value);$('#msd').href=(n?`https://wa.me/${n}`:'https://wa.me/')+`?text=${t}`;$('#mnt').textContent=n?'هيفتح واتساب على رقم الشركة والرسالة جاهزة.':'من غير رقم، واتساب هيفتح ويخليك تختار الشخص. الرسالة جاهزة. الرسالة قابلة للتعديل قبل الإرسال.'}
['mco','mro','mlg'].forEach(i=>$('#'+i).oninput=()=>rMsg(true));$('#mwa').oninput=updSend;$('#mtx').oninput=()=>{edited=true;updSend()};
$('#msend').onclick=sendApp;
$('#mcvf').onchange=e=>{const f=e.target.files&&e.target.files[0];cvName=f?f.name:'';$('#mst').textContent=f?('الملف المختار: '+f.name+' - بيتضاف من جهازك وقت الإرسال، ومش مرفوع على أي سيرفر.'):'مفيش ملف مختار.'};
$('#mcp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText($('#mtx').value);$('#mcp').textContent='اتنسخت'; setTimeout(()=>$('#mcp').textContent='نسخ الرسالة',1500)};
function openMsg(co,role,wa,row){window.__cur=row||null;document.querySelector('.tabs button[data-t=msg]').click();$('#mco').value=co||'';$('#mro').value=role||'';$('#mwa').value=wa||'';rMsg(true);scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-msg]');if(b){const i=+b.dataset.msg;const r=window.__L[i];openMsg(r.company,r.title,(r.c&&r.c.wa)||r.number||'',r)}});
rMsg(true);drawApps();

if(location.hash==='#msg')document.querySelector('.tabs button[data-t=msg]').click();

const FN='https://ggfszanqfmipjusvmyta.supabase.co/functions/v1/keyword-search';
function lCard(r){const n=(r.wa||'').replace(/\D/g,'');const tel=(r.tel||'');return `<div class="card"><h3>${esc(r.name)}</h3><div class="meta"><span class="tag ${n?'wa':'ph'}">${n?'رابط واتساب منشور':(tel?'رقم منشور':'قناة تواصل')}</span>${r.from==='snippet'?'<span class="tag">من نص نتيجة البحث</span>':''}</div>${tel?`<div class="meta" dir="ltr" style="text-align:right">${esc(tel)}</div>`:''}<div class="meta">المصدر: <a target="_blank" rel="noopener" data-in href="${esc(r.source)}">${esc((()=>{try{return new URL(r.source).host}catch{return r.source}})())}</a> · ${esc(r.checked)}</div><div class="acts">${n?`<a class="g" href="https://wa.me/${n}">واتساب</a>`:''}${r.fb?`<a target="_blank" rel="noopener" data-in href="${esc(r.fb)}">فيسبوك</a>`:''}${r.ig?`<a target="_blank" rel="noopener" data-in href="${esc(r.ig)}">انستجرام</a>`:''}${tel?`<a href="tel:${esc(tel)}">اتصال</a>`:''}${r.mail?`<a href="mailto:${esc(r.mail)}">إيميل</a>`:''}${r.site&&!r.from?`<a target="_blank" rel="noopener" data-in href="${esc(r.site)}">الموقع</a>`:''}</div></div>`}
async function quota(){try{const r=await (await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:'{"mode":"quota"}'})).json();if(r.remaining!=null)$('#sqt').textContent=`البحث الحي: متبقي ${r.remaining} بحث مجاني (حسب ما بيرجعه مزود البحث). كل كلمة+دولة جديدة بتخصم 1، والتكرار من الذاكرة ببلاش 7 أيام. لو خلصت: بيرجع للبيانات المجمعة.`}catch{$('#sqt').textContent='البحث الحي مش متاح دلوقتي.'}}
$('#slive').onclick=async()=>{const q=$('#sq').value.trim();if(!q){$('#sqt').textContent='اكتب كلمة الأول.';return}
 $('#slr').innerHTML='<p class="note">بيدوّر على الويب...</p>';
 try{const r=await (await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q,country:$('#sc').value})})).json();
  if(!r.ok){$('#slr').innerHTML=r.error==='quota'?'<p class="note">خلصت البحوث المجانية. اتعرضت النتايج من البيانات المجمعة تحت.</p>':'<p class="note">حصل خطأ في البحث.</p>';ALL=false;rSearch();return}
  $('#slr').innerHTML=`<p class="note">${r.cached?'من الذاكرة (من غير خصم). ':'بحث جديد. '}${r.results||0} نتيجة من جوجل، ${r.count} فيها قناة تواصل منشورة، ${r.nocontact||0} صفحة من غير تواصل. متبقي ${r.remaining ?? '؟'} بحث.</p>`+(r.rows.map(lCard).join('')||'<p class="note">مفيش قنوات تواصل منشورة في نتايج الكلمة دي. جرّب كلمة تانية أو دولة تانية.</p>');
  if(r.remaining!=null)$('#sqt').textContent=`البحث الحي: متبقي ${r.remaining} بحث مجاني.`}catch{$('#slr').innerHTML='<p class="note">البحث الحي مش متاح دلوقتي.</p>'}};
quota();
(()=>{const m=decodeURIComponent(location.hash).match(/^#live=(.+)\|(\w*)$/);if(m){document.querySelector('.tabs button[data-t=search]').click();$('#sq').value=m[1];$('#sc').value=m[2];setTimeout(()=>$('#slive').click(),800)}})();

