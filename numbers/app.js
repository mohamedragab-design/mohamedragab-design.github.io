function relDate(s){
 try{
  if(!s) return 'التاريخ غير ظاهر';
  var p=String(s).slice(0,10).split('-');
  if(p.length<3) return String(s);
  var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
  if(isNaN(d.getTime())) return String(s);
  var t=new Date();
  var u=new Date(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()));
  var n=Math.round((u-d)/86400000);
  if(n<=0) return 'النهاردة';
  if(n===1) return 'امبارح';
  if(n<7) return 'من '+n+' أيام';
  if(n<14) return 'من أسبوع';
  if(n<30) return 'من أسبوعين';
  if(n<60) return 'من شهر';
  return 'من أكتر من شهر';
 }catch(e){ return String(s||''); }
}
const CN={US:'أمريكا',GB:'بريطانيا',DE:'ألمانيا',FR:'فرنسا',NL:'هولندا',ES:'إسبانيا',IT:'إيطاليا',PT:'البرتغال',PL:'بولندا',IE:'أيرلندا',SE:'السويد',CH:'سويسرا',AT:'النمسا',BE:'بلجيكا',TR:'تركيا',EU:'أوروبا',REMOTE:'عن بعد',OTHER:'دولة أخرى',EG:'مصر',SA:'السعودية',AE:'الإمارات',KW:'الكويت',QA:'قطر',BH:'البحرين',OM:'عمان',JO:'الأردن',MA:'المغرب',IN:'الهند',SG:'سنغافورة',ID:'إندونيسيا',PH:'الفلبين',MY:'ماليزيا',VN:'فيتنام',JP:'اليابان',PK:'باكستان',AU:'أستراليا',CA:'كندا',BR:'البرازيل',MX:'المكسيك',AR:'الأرجنتين',ZA:'جنوب أفريقيا',NG:'نيجيريا',KE:'كينيا'};
const FEM=/(سارة|ساره|مريم|فاطمة|نور|هدى|منى|دينا|ياسمين|آية|اية|رنا|ريم|لينا|سلمى|هبة|شيماء|نهى|أميرة|اميرة|ندى|sara|mariam|maryam|fatma|nour|huda|mona|dina|yasmin|aya|rana|reem|lina|salma|heba|amira|nada)/i;
const MAL=/(محمد|أحمد|احمد|محمود|علي|عمر|خالد|يوسف|إبراهيم|ابراهيم|مصطفى|حسن|كريم|طارق|عبدالله|عبد الله|سعد|فهد|mohamed|mohammed|ahmed|ahmad|ali|omar|khaled|youssef|ibrahim|mostafa|hassan|karim|tarek|abdullah|saad|fahad)/i;
const $=s=>document.querySelector(s);
const deb=(fn,ms=170)=>{let t;return(...x)=>{clearTimeout(t);t=setTimeout(()=>fn(...x),ms)}};
function toast(m){let d=document.getElementById('tst');if(!d){d=document.createElement('div');d.id='tst';d.className='toast';document.body.appendChild(d)}d.textContent=m;d.style.opacity=1;clearTimeout(d._t);d._t=setTimeout(()=>d.style.opacity=0,1800)}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let B=[],W=[],J=[];
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtStamp(v){if(!v)return '…';let d;
 if(/^\d{4}-\d{2}-\d{2}T/.test(v)){d=new Date(v);}
 else if(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(v)){d=new Date(v.replace(' ','T')+':00Z');}
 else {d=new Date(v);}
 if(isNaN(d))return String(v);
 const o={timeZone:'Africa/Cairo',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:true};
 try{return new Intl.DateTimeFormat('ar-EG',o).format(d);}catch(e){return d.toLocaleString();}
}
function appliedSet(){try{return new Set(JSON.parse(localStorage.getItem('applied')||'[]'))}catch(e){return new Set()}}
function toggleApplied(u){const s=appliedSet();if(s.has(u)){s.delete(u);localStorage.setItem('applied',JSON.stringify([...s]));const l=appsLog();const i=findApp(l,String(u).toLowerCase());if(i>=0&&l[i].status==='sent'){l.splice(i,1);saveApps(l)}drawApps();toast('اتشال من قائمة التقديم');return}
 s.add(u);localStorage.setItem('applied',JSON.stringify([...s]));const r=(window.__L||[]).find(x=>x.url===u)||{};upsertApp({url:u,company:cleanName(r.company)||'',title:r.title||'',to:(r.c&&r.c.mail)||''});toast('اتعلم: قدّمت عليه')}
function showTab(name){const b=document.querySelector('.tabs button[data-t="'+name+'"]');if(!b)return;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));['jobs','social','wanted','biz','search','msg'].forEach(t=>{const el=$('#'+t);if(el)el.hidden=t!==name});try{localStorage.setItem('tab',name)}catch(e){}if(name==='jobs')loadJobs();if(name==='social')loadSocial()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
function gender(n){if(FEM.test(n))return'f';if(MAL.test(n))return'm';return''}
function wCard(r){return `<div class="card"><h3>${isNewJob(r)?'<span class="tag" style="background:#0a7d43;color:#fff">جديد</span> ':''}${esc(r.title)}</h3>${r.text?`<div class="meta">${esc(r.text.slice(0,160))}</div>`:''}<div class="meta"><span class="tag">${esc(r.platform)}</span>${r.country?`<span class="tag">${CN[r.country]}</span>`:''}${esc(r.name)} · ${esc(r.posted||'التاريخ غير ظاهر')}</div>${r.contact_in_post&&r.contact_in_post.length?`<div class="meta">رقم في المنشور: ${r.contact_in_post.map(esc).join(' ، ')}</div>`:''}<div class="acts"><a target="_blank" rel="noopener" data-in href="${esc(r.url)}">افتح المنشور</a></div></div>`}
function bCard(r){const wa=r.status==='whatsapp';const n=r.number.replace(/\D/g,'');const g=gender(r.name);return `<div class="card"><h3>${esc(r.name)}</h3><div class="meta"><span class="tag ${wa?'wa':'ph'}">${wa?'رابط واتساب منشور':'رقم هاتف فقط'}</span><span class="tag">${CN[r.country]||''}</span><span class="tag">كلمة البحث: ${esc(r.field)}</span>${g?`<span class="tag">${g==='f'?'اسم بنات':'اسم ولاد'} (من الاسم)</span>`:''}</div><div class="meta" dir="ltr" style="text-align:right">+${esc(n.replace(/^0+/,''))}</div><div class="meta">المصدر: <a target="_blank" rel="noopener" data-in href="${esc(r.source)}">${esc(new URL(r.source).host)}</a> · اتشيّك ${esc(r.checked)}</div><div class="acts">${wa?`<a class="g" href="https://wa.me/${n}">واتساب</a>`:''}<a href="tel:+${n.replace(/^0+/,'')}">اتصال</a><button data-copy="+${esc(n.replace(/^0+/,''))}">نسخ الرقم</button><a target="_blank" rel="noopener" data-in href="${esc(r.site)}">الموقع</a></div></div>`}
function bFilter(q,c,f,g,s){q=(q||'').trim().toLowerCase();return B.filter(r=>(!c||r.country===c)&&(!s||r.status===s)&&(!g||gender(r.name)===g)&&(!q||(r.name+' '+r.field+' '+r.site).toLowerCase().includes(q)))}
function rWanted(){const c=$('#wc').value,q=$('#wq').value.trim();const l=W.filter(r=>(!c||r.country===c)&&(!q||(r.title+r.text).includes(q)));$('#wn').textContent=`${l.length} طلب منشور علناً (الأحدث أولاً). مستقل وخمسات مش بيعرضوا بلد صاحب الطلب، فالدولة بتظهر بس لما المنشور نفسه يذكرها (قليل). الفلتر بيخبّي الباقي. تحديث: ${WG}`;$('#wl').innerHTML=l.slice(0,150).map(wCard).join('')||'<p class="note">مفيش نتائج.</p>'}
function rBiz(){const l=bFilter($('#bf').value,$('#bc').value,0,$('#bg').value,$('#bs').value);$('#bn').textContent=`${l.length} نتيجة. كل رقم اتقرأ من صفحة حقيقية، ورابط الواتساب معناه الصفحة نفسها حاطاه.`;$('#bl').innerHTML=l.slice(0,200).map(bCard).join('')||'<p class="note">مفيش نتائج.</p>'}
let ALL=false;function rSearch(){const q=$('#sq').value.trim();if(!q&&!ALL){$('#sl').innerHTML='';return}const l=bFilter(q,$('#sc').value,0,'','');$('#sl').innerHTML=(l.length?l:[]).slice(0,100).map(bCard).join('')||'<p class="note">مفيش نتيجة جوه البيانات المجمعة.</p>'}
let WG='',JG='';
/* ===== متتبع التقديمات (حالة + ملاحظة + تصدير) ===== */
const STAGES=[['sent','قدّمت'],['replied','ردوا'],['interview','مقابلة'],['offer','عرض'],['rejected','مرفوض']];
const STG={};STAGES.forEach(p=>{STG[p[0]]=p[1]});
function appsLog(){try{return JSON.parse(localStorage.getItem('apps')||'[]').map(x=>Object.assign({status:'sent',note:''},x))}catch(e){return[]}}
function saveApps(l){try{localStorage.setItem('apps',JSON.stringify(l.slice(0,300)))}catch(e){}}
function appKey(x){return String((x&&x.url)||(((x&&x.company)||'')+'|'+((x&&x.title)||''))).toLowerCase()}
function findApp(l,k){for(let i=0;i<l.length;i++){if(appKey(l[i])===k)return i}return -1}
function upsertApp(o){const l=appsLog();const k=appKey(o);const i=findApp(l,k);if(i<0){l.unshift(Object.assign({t:Date.now(),status:'sent',note:''},o))}else{l[i]=Object.assign({},l[i],o)}saveApps(l);drawApps()}
function dlFile(name,type,text){try{const u=URL.createObjectURL(new Blob([text],{type:type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},800);toast('بيتنزل: '+name)}catch(e){toast('التنزيل مش متاح هنا')}}
let trFilter='';
function drawApps(){
 const l=appsLog();
 const counts={};STAGES.forEach(p=>{counts[p[0]]=0});l.forEach(x=>{counts[x.status]=(counts[x.status]||0)+1});
 const sum=$('#trsum');
 if(sum)sum.textContent=l.length?(l.length+' تقديم · '+STAGES.filter(p=>counts[p[0]]).map(p=>p[1]+' '+counts[p[0]]).join(' · ')):'لسه مفيش تقديمات مسجلة';
 const tf=$('#trf');
 if(tf){
  tf.innerHTML=STAGES.map(p=>'<button class="chip'+(trFilter===p[0]?' on':'')+'" data-tr="'+p[0]+'">'+p[1]+' '+(counts[p[0]]||0)+'</button>').join('')+'<button class="chip'+(trFilter===''?' on':'')+'" data-tr="">الكل</button>';
  tf.querySelectorAll('[data-tr]').forEach(b=>{b.onclick=()=>{trFilter=b.dataset.tr;drawApps()}});
 }
 const rows=l.map((x,i)=>({x:x,i:i})).filter(o=>!trFilter||o.x.status===trFilter);
 const box=$('#mal');
 if(!box)return;
 box.innerHTML=rows.length?rows.map(o=>{const x=o.x;
  return '<div class="trkrow"><div class="trk-t"><b>'+esc(x.company||'—')+'</b>'+(x.title?' · '+esc(x.title):'')+'</div>'
  +'<div class="meta">'+new Date(x.t).toLocaleDateString('ar-EG')+(x.to?' · '+esc(x.to):'')+'</div>'
  +'<div class="chips wrap" style="margin-top:6px">'+STAGES.map(p=>'<button class="chip'+(x.status===p[0]?' on':'')+'" data-stg="'+o.i+'|'+p[0]+'">'+p[1]+'</button>').join('')+'</div>'
  +'<input class="trknote" data-note="'+o.i+'" placeholder="ملاحظة: مين رد، معاد المقابلة..." value="'+esc(x.note||'')+'">'
  +'<div class="acts"><button data-delapp="'+o.i+'">حذف</button>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">افتح الإعلان</a>':'')+'</div></div>';
 }).join(''):'<p class="note">مفيش تقديمات في الحالة دي.</p>';
 box.querySelectorAll('[data-stg]').forEach(b=>{b.onclick=()=>{const v=b.dataset.stg.split('|');const l2=appsLog();if(l2[+v[0]]){l2[+v[0]].status=v[1];saveApps(l2);drawApps()}}});
 box.querySelectorAll('[data-note]').forEach(inp=>{inp.onchange=()=>{const l2=appsLog();if(l2[+inp.dataset.note]){l2[+inp.dataset.note].note=inp.value;saveApps(l2);toast('اتحفظت الملاحظة')}}});
 box.querySelectorAll('[data-delapp]').forEach(b=>{b.onclick=()=>{const l2=appsLog();l2.splice(+b.dataset.delapp,1);saveApps(l2);drawApps()}});
}
function exportApps(){
 const l=appsLog();if(!l.length){toast('لسه مفيش تقديمات');return}
 const q=v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 const head=['التاريخ','الشركة','الوظيفة','الحالة','الإيميل','ملاحظة','الرابط'];
 const body=l.map(x=>[new Date(x.t).toISOString().slice(0,10),x.company,x.title,STG[x.status]||x.status,x.to,x.note,x.url].map(q).join(','));
 dlFile('applications-'+new Date().toISOString().slice(0,10)+'.csv','text/csv;charset=utf-8','\ufeff'+[head.map(q).join(',')].concat(body).join('\r\n'));
}
function stageOf(u){const l=appsLog();const i=findApp(l,String(u).toLowerCase());return i>=0?(STG[l[i].status]||'قدّمت'):''}
function recordApp(o){upsertApp(o)}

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
const DEVRE=/mobile (app )?develop|application develop|app develop|ios develop|android develop|flutter|react native|web develop|web design|frontend|front-end|front end|backend|back-end|full ?stack|wordpress|laravel|php develop|shopify develop|node\.?js|django|ruby on rails|software develop|software engineer|programmer|javascript develop|typescript develop|react develop|angular develop|vue\.?js|web engineer|mobile engineer|software architect|مطور|مبرمج/i;
const BADRE=/data scien|machine learning engineer|devops|site reliability|security engineer|qa engineer|test engineer|salesforce|sap |embedded|firmware|hardware|network engineer|database admin|support engineer|solution architect|business analyst|scrum|product owner|technical writer|recruit/i;
const SOCRE=/social[\s\-]*media|community\s+manager|community\s+management|content\s+creator|content\s+strateg|content\s+market|content\s+manager|paid\s+social|social\s+strateg|influencer|social\s+analyst|social\s+market|social\s+content|social\s+coordinator|social\s+specialist|tiktok|instagram|creator\s+market|digital\s+market|copywriter|content\s+writer|brand\s+manager|communications/i;
const isDev=t=>DEVRE.test(t||'')&&!BADRE.test(t||'');
const isSocial=t=>SOCRE.test(t||'');
function applyLang(cc){return GULF.test(cc||'')?'ar':'en'}
function mailto(r,to){const lg=applyLang(r.country);const s=(lg==='en'?`Application: ${r.title} - Mohamed Ragab`:`تقديم على وظيفة ${r.title} - محمد رجب`);
 return `mailto:${to}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(msgText(r.company,r.title,lg))}`}
function isNewJob(r){const t=Date.parse(r.posted||'');return !isNaN(t)&&(Date.now()-t)<86400000}
const JREGS=['الخليج','مصر','عن بعد','أوروبا','أمريكا','آسيا وأفريقيا','أخرى'];
function cleanName(v){let x=String(v==null?'':v);try{if(/%[0-9A-Fa-f]{2}/.test(x))x=decodeURIComponent(x)}catch(e){}return x.replace(/_/g,' ').replace(/\s+/g,' ').trim()}
function jCard(r){const c=r.c||{};const has=c.wa||c.fb||c.ig||c.tel||c.mail;
 return `<div class="card"><h3>${isNewJob(r)?'<span class="tag" style="background:#0a7d43;color:#fff">جديد</span> ':''}${esc(r.title)}</h3><div class="meta"><b>${esc(cleanName(r.company)||'الشركة غير ظاهرة في الإعلان')}</b></div><div class="meta"><span class="tag">${esc(jReg(r))}</span>${r.city?`<span class="tag">${esc(r.city.slice(0,30))}</span>`:''}${r.__n>1?`<span class="tag" style="background:#1e3a8a;color:#fff">متاح في ${r.__n} مدينة</span>`:''}<span class="tag">${esc(r.source)}</span> <span class="datebadge" title="${esc(r.posted||'')}">${esc(relDate(r.posted))}</span></div>
 ${has?`<div class="meta">تواصل منشور على موقع الشركة نفسه</div>`:``}
 <div class="acts">${c.wa?`<a class="g" href="https://wa.me/${esc(c.wa)}">واتساب</a>`:''}${c.fb?`<a target="_blank" rel="noopener" data-in href="${esc(c.fb)}">فيسبوك</a>`:''}${c.ig?`<a target="_blank" rel="noopener" data-in href="${esc(c.ig)}">انستجرام</a>`:''}${c.tel?`<a href="tel:${esc(c.tel)}">اتصال</a>`:''}${c.mail?`<a href="mailto:${esc(c.mail)}">إيميل</a>`:''}<a class="g" target="_blank" rel="noopener" href="${esc(r.url)}">قدّم على الموقع</a><button data-msg="${r.__i}">رسالة جاهزة</button><button data-app="${r.__i}">${appliedSet().has(r.url)?('✓ '+(stageOf(r.url)||'قدّمت')):'علّم كـ قدّمت'}</button>${c.mail?`<a href="${mailto(r,c.mail)}">إيميل تقديم</a>`:''}${r.company_site?`<a target="_blank" rel="noopener" data-in href="${esc(r.company_site)}">موقع الشركة</a>`:''}</div></div>`}
function jFilter(){const c=$('#jc').value,q=$('#jq').value.trim().toLowerCase();
 return J.filter(r=>{
   let okC=true;
   if(c){okC=jReg(r)===c;}
   if(!okC)return false;
   if(!q)return true;
   if(q==='@dev')return isDev(r.title);
   if(q==='@social')return isSocial(r.title);
   if(q==='ai')return /\bai\b|artificial/i.test(r.title);
   return (r.title+' '+r.company+' '+(r.city||'')).toLowerCase().includes(q);
 })}
let shown=120,onlyApplied=false,devOnly=false,newOnly=false;
function jList(){const l=jFilter().filter(r=>(!onlyApplied||appliedSet().has(r.url))&&(!devOnly||isDev(r.title))&&(!newOnly||isNewJob(r)));
 const ts=r=>{const t=Date.parse(r.posted||'');return isNaN(t)?0:t};
 const gulf=$('#jsort')&&$('#jsort').value==='gulf';
 const gk=r=>jReg(r)==='الخليج'?0:1;
 return [...l].sort((a,b)=>(gulf?(gk(a)-gk(b)):0)||(ts(b)-ts(a)));}
let dedupe=true;
function collapseDup(list){
 const by=new Map();
 // key = company + title + country. same job in two countries = two real jobs,
 // so they must not collapse into one card. when the country is missing or
 // unknown we fall back to the city, and with no city at all we key by url so
 // nothing is ever merged on a guess.
 const dk=r=>{
  const base=(String(r.company||'').trim().toLowerCase())+'|'+(String(r.title||'').trim().toLowerCase());
  const cc=(String(r.country||'').trim().toLowerCase());
  if(cc&&cc!=='other'&&cc!=='unknown')return base+'|'+cc;
  const city=(String(r.city||'').trim().toLowerCase());
  if(city&&city!=='none')return base+'|?'+city;
  return base+'|#'+(String(r.url||'').trim().toLowerCase());
 };
 list.forEach(r=>{
  const k=dk(r);
  const g=by.get(k);
  if(!g){ r.__n=1; r.__cities=r.city?[r.city]:[]; by.set(k,r); }
  else { g.__n++; if(r.city&&g.__cities.indexOf(r.city)<0&&g.__cities.length<4) g.__cities.push(r.city); }
 });
 return [...by.values()];
}
function drawJobs(){
 const l=window.__L||[],part=l.slice(0,shown);
 $('#jl').innerHTML=part.map(jCard).join('')||'<p class="note">مفيش نتائج.</p>';
 const m=$('#jmore');if(m){m.hidden=shown>=l.length;m.textContent='عرض المزيد ('+(l.length-shown)+' فاضل)'}
}
function rJobs(){
 let all=jList();
 let dnote='';
 if(dedupe){const before=all.length;all=collapseDup(all);dnote=' - من غير المتكرر (اتشال '+(before-all.length)+' إعلان)';}
 else{all.forEach(r=>{r.__n=0})}
 window.__L=all;all.forEach((r,i)=>r.__i=i);
 const ALLOWED=['greenhouse','ashby','smartrecruiters','workable','lever','arbeitnow.com','arbeitnow','weworkremotely.com','himalayas.app','jobicy.com','jobicy','remoteok.com','remotive.com','workingnomads.com'];
 const by={};all.forEach(r=>{const s=r.source||'';if(ALLOWED.indexOf(s.toLowerCase())>=0)by[s]=(by[s]||0)+1});
 $('#jn').textContent=`${all.length} إعلان وظيفة${onlyApplied?' - اللي علّمته كـ قدّمت بس':''}${devOnly?' - تطبيقات ومواقع بس':''}${newOnly?' - الجديد بس (آخر ٢٤ ساعة)':''}${dnote}. الأحدث أولاً.`;
 const srcs=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 $('#js').textContent='حسب المصدر: '+(srcs.slice(0,6).map(([k,v])=>k+' '+v).join(' · '))+(srcs.length>6?' · وباقي '+(srcs.length-6)+' مصدر':'' )+'. المصادر: بوابات التوظيف الرسمية للشركات (Ashby, Greenhouse, Lever, SmartRecruiters, Workable) + Jobicy وRemotive وHimalayas وRemoteOK وArbeitnow وWeWorkRemotely. التحديث أوتوماتيك كل ساعة.';
 $('#jg2').textContent=fmtStamp(JG);
 shown=120;drawJobs();
 try{localStorage.setItem('jf2',JSON.stringify({c:$('#jc').value,q:$('#jq').value,s:$('#jsort').value,a:onlyApplied,d:devOnly,n:newOnly,dd:dedupe}))}catch(e){}
}
(function(){const box=document.querySelector('#jobs .chips');if(box&&!box.querySelector('[data-q="@dedupe"]')){const b=document.createElement('button');b.className='chip';b.dataset.q='@dedupe';b.textContent='دمج المتكرر';box.appendChild(b);}})();
(function(){try{const f=JSON.parse(localStorage.getItem('jf2')||'{}');const c=$('#jc'),q=$('#jq');if(f.c!=null)c.value=f.c;if(f.q!=null)q.value=f.q;if(f.s!=null&&$('#jsort'))$('#jsort').value=f.s;onlyApplied=!!f.a;devOnly=!!f.d;newOnly=!!f.n;dedupe=(f.dd==null?true:!!f.dd);const mark=(k,on)=>{const b=document.querySelector('#jobs .chips .chip[data-q="'+k+'"]');if(b)b.classList.toggle('on',on)};mark('@applied',onlyApplied);mark('@dev',devOnly);mark('@new',newOnly);mark('@dedupe',dedupe);}catch(e){}})();
document.querySelectorAll('#jobs .chips .chip').forEach(b=>b.onclick=()=>{const q=b.dataset.q||'';if(q.charAt(0)==='@'){if(q==='@applied'){onlyApplied=!onlyApplied;b.classList.toggle('on',onlyApplied)}else if(q==='@dev'){devOnly=!devOnly;b.classList.toggle('on',devOnly)}else if(q==='@new'){newOnly=!newOnly;b.classList.toggle('on',newOnly)}else if(q==='@dedupe'){dedupe=!dedupe;b.classList.toggle('on',dedupe)}else if(q==='@social'){$('#jq').value='@social';}rJobs();return}$('#jq').value=q;rJobs()});
document.addEventListener('click',e=>{const m=e.target.closest('#jmore');if(m){shown+=120;drawJobs();return}
 const ap=e.target.closest('[data-app]');if(ap){const r=window.__L[+ap.dataset.app];if(r){toggleApplied(r.url);drawJobs()}return}
 const cp=e.target.closest('[data-copy]');if(cp){const v=cp.dataset.copy;if(navigator.clipboard)navigator.clipboard.writeText(v);toast('اتنسخ: '+v)}});
let jobsPromise=null;
/* كاش محلي: البيانات تتخزن في المتصفح، فالفتحة الجاية تفتح فوراً من غير ما تستنى التحميل */
const IDB_DB='nfdb',IDB_ST='feed';
function idbGet(){return new Promise(r=>{try{const q=indexedDB.open(IDB_DB,1);
 q.onupgradeneeded=()=>{const db=q.result;if(!db.objectStoreNames.contains(IDB_ST))db.createObjectStore(IDB_ST)};
 q.onsuccess=()=>{try{const t=q.result.transaction(IDB_ST,'readonly').objectStore(IDB_ST).get('feed');t.onsuccess=()=>r(t.result||null);t.onerror=()=>r(null)}catch(e){r(null)}};
 q.onerror=()=>r(null)}catch(e){r(null)}})}
function idbPut(v){return new Promise(r=>{try{const q=indexedDB.open(IDB_DB,1);
 q.onupgradeneeded=()=>{const db=q.result;if(!db.objectStoreNames.contains(IDB_ST))db.createObjectStore(IDB_ST)};
 q.onsuccess=()=>{try{const t=q.result.transaction(IDB_ST,'readwrite').objectStore(IDB_ST).put(v,'feed');t.onsuccess=()=>r(1);t.onerror=()=>r(0)}catch(e){r(0)}};
 q.onerror=()=>r(0)}catch(e){r(0)}})}
function applyFeed(jb){
 window.__cos=[...new Set(jb.rows.map(r=>r.company).filter(Boolean))].slice(0,3000);
 $('#mcl').innerHTML=window.__cos.map(c=>`<option value="${esc(c)}">`).join('');
 J=jb.rows;JG=jb.generated;
 const soc=(jb.social||{});
 SOC=(soc.jobs||[]).map(x=>({t:x.t,c:x.c,l:x.l,d:x.d,u:x.u,src:x.src,
   cat:socKind(x.t),
   reg:socRegion(x.l),rem:REMW.test(x.l||''),lvl:socLevel(x.t)}));
 SOCG=soc.generated||JG;SOCSRC=soc.sources||[];
 $('#jn').textContent='';
 rJobs();if(!$('#social').hidden)socRender();
}
function loadJobs(force){
 if(J.length&&!force){if(SOC.length)socRender();return Promise.resolve()}
 if(jobsPromise&&!force)return jobsPromise;
 $('#jn').textContent='بيحمّل إعلانات الوظائف...';
 const FEED='https://nf-feed-api.zs4dg2.workers.dev/';
 const u=FEED+(force?('?t='+Date.now()):'');
 const fallback=()=>fetch('data/jobs.json'+(force?('?t='+Date.now()):''),{cache:force?'reload':'default'}).then(r=>r.json());
 if(!force)idbGet().then(c=>{if(c&&c.rows&&c.rows.length&&!J.length)applyFeed(c)});
 jobsPromise=fetch(u,{cache:force?'reload':'default'}).then(r=>{if(!r.ok)throw new Error('feed '+r.status);return r.json()}).catch(fallback).then(jb=>{
  applyFeed(jb);
  idbPut({generated:jb.generated,rows:jb.rows,social:jb.social});
  return J;
 }).catch(()=>{if(!J.length)$('#jn').textContent='ملف الوظائف مش متاح دلوقتي.';jobsPromise=null});
 return jobsPromise;
}




/* ================= سوشيال ميديا ================= */
let SOC=[],SOCG='',SOCSRC=[],socShown=80,socReg='',socLvl='',socCat='',socFresh=false;
const LIVE_SRC=[
 {n:'Jobicy',u:'https://jobicy.com/api/v2/remote-jobs?count=50&tag=social%20media',map:j=>({t:j.jobTitle,c:j.companyName,l:j.jobGeo,d:j.pubDate,u:j.url,src:'jobicy.com'})},
 {n:'Jobicy',u:'https://jobicy.com/api/v2/remote-jobs?count=50&tag=marketing',map:j=>({t:j.jobTitle,c:j.companyName,l:j.jobGeo,d:j.pubDate,u:j.url,src:'jobicy.com'})},
 {n:'Remotive',u:'https://remotive.com/api/remote-jobs?search=social%20media&limit=100',map:j=>({t:j.title,c:j.company_name,l:j.candidate_required_location,d:j.publication_date,u:j.url,src:'remotive.com'})},
 {n:'Remotive',u:'https://remotive.com/api/remote-jobs?category=marketing&limit=100',map:j=>({t:j.title,c:j.company_name,l:j.candidate_required_location,d:j.publication_date,u:j.url,src:'remotive.com'})},
 {n:'Arbeitnow',u:'https://www.arbeitnow.com/api/job-board-api',map:j=>({t:j.title,c:j.company_name,l:j.location,d:j.created_at,u:j.url,src:'arbeitnow.com'})},
 {n:'RemoteOK',u:'https://remoteok.com/api',map:j=>({t:j.position,c:j.company,l:j.location||'Remote',d:j.date,u:j.url,src:'remoteok.com'})}
];
const SOCBAD=/social\s+worker|social\s+care|social\s+services|social\s+impact|social\s+sector|social\s+science/i;
const CREG={"EG":"مصر","SA":"الخليج","AE":"الخليج","KW":"الخليج","QA":"الخليج","BH":"الخليج","OM":"الخليج","JO":"الخليج","LB":"الخليج","GB":"أوروبا","IE":"أوروبا","DE":"أوروبا","FR":"أوروبا","NL":"أوروبا","BE":"أوروبا","LU":"أوروبا","ES":"أوروبا","PT":"أوروبا","IT":"أوروبا","CH":"أوروبا","AT":"أوروبا","PL":"أوروبا","CZ":"أوروبا","SK":"أوروبا","HU":"أوروبا","RO":"أوروبا","BG":"أوروبا","GR":"أوروبا","HR":"أوروبا","RS":"أوروبا","SI":"أوروبا","BA":"أوروبا","AL":"أوروبا","AD":"أوروبا","MT":"أوروبا","CY":"أوروبا","DK":"أوروبا","NO":"أوروبا","SE":"أوروبا","FI":"أوروبا","IS":"أوروبا","EE":"أوروبا","LV":"أوروبا","LT":"أوروبا","UA":"أوروبا","BY":"أوروبا","MD":"أوروبا","TR":"أوروبا","US":"أمريكا","CA":"أمريكا","MX":"أمريكا","BR":"أمريكا","AR":"أمريكا","CL":"أمريكا","CO":"أمريكا","PE":"أمريكا","UY":"أمريكا","EC":"أمريكا","VE":"أمريكا","CR":"أمريكا","PA":"أمريكا","GT":"أمريكا","DO":"أمريكا","PR":"أمريكا","BO":"أمريكا","PY":"أمريكا","IN":"آسيا وأفريقيا","PK":"آسيا وأفريقيا","BD":"آسيا وأفريقيا","LK":"آسيا وأفريقيا","NP":"آسيا وأفريقيا","SG":"آسيا وأفريقيا","MY":"آسيا وأفريقيا","ID":"آسيا وأفريقيا","PH":"آسيا وأفريقيا","VN":"آسيا وأفريقيا","TH":"آسيا وأفريقيا","JP":"آسيا وأفريقيا","KR":"آسيا وأفريقيا","CN":"آسيا وأفريقيا","HK":"آسيا وأفريقيا","TW":"آسيا وأفريقيا","AU":"آسيا وأفريقيا","NZ":"آسيا وأفريقيا","ZA":"آسيا وأفريقيا","NG":"آسيا وأفريقيا","KE":"آسيا وأفريقيا","GH":"آسيا وأفريقيا","UG":"آسيا وأفريقيا","RW":"آسيا وأفريقيا","TZ":"آسيا وأفريقيا","ET":"آسيا وأفريقيا","CI":"آسيا وأفريقيا","TJ":"آسيا وأفريقيا","TM":"آسيا وأفريقيا","NE":"آسيا وأفريقيا","MA":"آسيا وأفريقيا","TN":"آسيا وأفريقيا","DZ":"آسيا وأفريقيا","IL":"آسيا وأفريقيا","RU":"أوروبا","KZ":"آسيا وأفريقيا","GE":"آسيا وأفريقيا","AM":"آسيا وأفريقيا","AZ":"آسيا وأفريقيا","MK":"أوروبا","ME":"أوروبا","XK":"أوروبا","GI":"أوروبا","IQ":"الخليج","IR":"آسيا وأفريقيا","YE":"الخليج","SY":"الخليج","PS":"الخليج","SD":"آسيا وأفريقيا","LY":"آسيا وأفريقيا","SN":"آسيا وأفريقيا","CM":"آسيا وأفريقيا","ZW":"آسيا وأفريقيا","MZ":"آسيا وأفريقيا","AO":"آسيا وأفريقيا","MU":"آسيا وأفريقيا","BW":"آسيا وأفريقيا","NA":"آسيا وأفريقيا","MN":"آسيا وأفريقيا","MM":"آسيا وأفريقيا","KH":"آسيا وأفريقيا","LA":"آسيا وأفريقيا","UZ":"آسيا وأفريقيا","KG":"آسيا وأفريقيا","JM":"أمريكا","TT":"أمريكا","CU":"أمريكا","HN":"أمريكا","SV":"أمريكا","NI":"أمريكا","BZ":"أمريكا","GY":"أمريكا","FJ":"آسيا وأفريقيا"};
const CNAME={"egypt":"EG","misr":"EG","مصر":"EG","saudi arabia":"SA","saudi":"SA","ksa":"SA","kingdom of saudi arabia":"SA","السعودية":"SA","united arab emirates":"AE","uae":"AE","u.a.e.":"AE","emirates":"AE","الإمارات":"AE","kuwait":"KW","الكويت":"KW","qatar":"QA","قطر":"QA","bahrain":"BH","البحرين":"BH","oman":"OM","عمان":"OM","jordan":"JO","الأردن":"JO","lebanon":"LB","united kingdom":"GB","uk":"GB","u.k.":"GB","great britain":"GB","england":"GB","scotland":"GB","wales":"GB","ireland":"IE","republic of ireland":"IE","germany":"DE","deutschland":"DE","france":"FR","netherlands":"NL","the netherlands":"NL","holland":"NL","belgium":"BE","luxembourg":"LU","spain":"ES","portugal":"PT","italy":"IT","switzerland":"CH","austria":"AT","poland":"PL","czech republic":"CZ","czechia":"CZ","slovakia":"SK","hungary":"HU","romania":"RO","bulgaria":"BG","greece":"GR","croatia":"HR","serbia":"RS","slovenia":"SI","bosnia and herzegovina":"BA","bosnia":"BA","albania":"AL","andorra":"AD","malta":"MT","cyprus":"CY","denmark":"DK","norway":"NO","sweden":"SE","finland":"FI","iceland":"IS","estonia":"EE","latvia":"LV","lithuania":"LT","ukraine":"UA","belarus":"BY","moldova":"MD","turkey":"TR","türkiye":"TR","turkiye":"TR","united states":"US","united states of america":"US","usa":"US","u.s.":"US","u.s.a.":"US","us":"US","canada":"CA","mexico":"MX","brazil":"BR","brasil":"BR","argentina":"AR","chile":"CL","colombia":"CO","peru":"PE","uruguay":"UY","ecuador":"EC","venezuela":"VE","costa rica":"CR","panama":"PA","guatemala":"GT","dominican republic":"DO","puerto rico":"PR","bolivia":"BO","paraguay":"PY","india":"IN","pakistan":"PK","bangladesh":"BD","sri lanka":"LK","nepal":"NP","singapore":"SG","malaysia":"MY","indonesia":"ID","philippines":"PH","the philippines":"PH","vietnam":"VN","viet nam":"VN","thailand":"TH","japan":"JP","south korea":"KR","korea":"KR","republic of korea":"KR","china":"CN","hong kong":"HK","taiwan":"TW","australia":"AU","new zealand":"NZ","south africa":"ZA","nigeria":"NG","kenya":"KE","ghana":"GH","uganda":"UG","rwanda":"RW","tanzania":"TZ","ethiopia":"ET","cote d ivoire":"CI","cote d'ivoire":"CI","ivory coast":"CI","tajikistan":"TJ","turkmenistan":"TM","niger":"NE","morocco":"MA","tunisia":"TN","algeria":"DZ","israel":"IL","russia":"RU","russian federation":"RU","kazakhstan":"KZ","georgia":"GE","armenia":"AM","azerbaijan":"AZ","north macedonia":"MK","macedonia":"MK","montenegro":"ME","kosovo":"XK","gibraltar":"GI","iraq":"IQ","iran":"IR","yemen":"YE","syria":"SY","palestine":"PS","palestinian territories":"PS","sudan":"SD","libya":"LY","senegal":"SN","cameroon":"CM","zimbabwe":"ZW","mozambique":"MZ","angola":"AO","mauritius":"MU","botswana":"BW","namibia":"NA","mongolia":"MN","myanmar":"MM","burma":"MM","cambodia":"KH","laos":"LA","uzbekistan":"UZ","kyrgyzstan":"KG","jamaica":"JM","trinidad and tobago":"TT","trinidad":"TT","cuba":"CU","honduras":"HN","el salvador":"SV","nicaragua":"NI","belize":"BZ","guyana":"GY","fiji":"FJ"};
const CCITY={"cairo":"EG","alexandria":"US","giza":"EG","new cairo":"EG","riyadh":"SA","jeddah":"SA","dammam":"SA","khobar":"SA","neom":"SA","dubai":"AE","abu dhabi":"AE","sharjah":"AE","ajman":"AE","doha":"QA","kuwait city":"KW","manama":"BH","muscat":"OM","amman":"JO","beirut":"LB","london":"GB","manchester":"GB","edinburgh":"GB","birmingham":"GB","leeds":"GB","dublin":"IE","berlin":"DE","munich":"DE","hamburg":"DE","frankfurt":"DE","cologne":"DE","paris":"FR","lyon":"FR","amsterdam":"NL","rotterdam":"NL","madrid":"ES","barcelona":"ES","lisbon":"PT","porto":"PT","milan":"IT","rome":"IT","zurich":"CH","geneva":"CH","vienna":"AT","warsaw":"PL","krakow":"PL","bucharest":"RO","athens":"GR","sofia":"BG","stockholm":"SE","copenhagen":"DK","oslo":"NO","helsinki":"FI","tallinn":"EE","vilnius":"LT","riga":"LV","istanbul":"TR","prague":"CZ","budapest":"HU","new york":"US","san francisco":"US","austin":"US","seattle":"US","boston":"US","chicago":"US","los angeles":"US","miami":"US","denver":"US","atlanta":"US","washington":"US","dallas":"US","houston":"US","phoenix":"US","san diego":"US","toronto":"CA","vancouver":"CA","montreal":"CA","ottawa":"CA","mexico city":"MX","sao paulo":"BR","são paulo":"BR","buenos aires":"AR","bangalore":"IN","bengaluru":"IN","mumbai":"IN","delhi":"IN","new delhi":"IN","hyderabad":"IN","pune":"IN","chennai":"IN","gurgaon":"IN","noida":"IN","jakarta":"ID","manila":"PH","kuala lumpur":"MY","hanoi":"VN","ho chi minh city":"VN","tokyo":"JP","seoul":"KR","karachi":"PK","lahore":"PK","islamabad":"PK","dhaka":"BD","sydney":"AU","melbourne":"AU","auckland":"NZ","cape town":"ZA","johannesburg":"ZA","lagos":"NG","nairobi":"KE","casablanca":"MA","tunis":"TN","mesa":"US","bakersfield":"US","calabasas":"US","issaquah":"US","foster city":"US","state college":"US","el segundo":"US","suitland":"US","chantilly":"US","marina del rey":"US","boca raton":"US","schaumburg":"US","woodfield mall":"US","torrance":"US","bellevue":"US","tacoma":"US","spokane":"US","boise":"US","salt lake city":"US","provo":"US","lehi":"US","draper":"US","orem":"US","boulder":"US","fort collins":"US","colorado springs":"US","kansas city":"US","st louis":"US","saint louis":"US","minneapolis":"US","detroit":"US","ann arbor":"US","pittsburgh":"US","philadelphia":"US","baltimore":"US","durham":"US","charlotte":"US","nashville":"US","columbus":"US","madison":"US","des moines":"US","tulsa":"US","little rock":"US","new orleans":"US","orlando":"US","tampa":"US","fort lauderdale":"US","west palm beach":"US","naples":"IT","sarasota":"US","clearwater":"US","st petersburg":"RU","charleston":"US","columbia":"US","greensboro":"US","norfolk":"US","arlington":"US","fairfax":"US","mclean":"US","tysons":"US","rockville":"US","silver spring":"US","annapolis":"US","wilmington":"US","newark":"US","princeton":"US","trenton":"US","portland":"US","eugene":"US","salem":"US","sacramento":"US","san jose":"US","oakland":"US","berkeley":"US","sunnyvale":"US","cupertino":"US","menlo park":"US","redwood city":"US","san mateo":"US","burlingame":"US","south san francisco":"US","emeryville":"US","walnut creek":"US","pleasanton":"US","livermore":"US","irvine":"US","santa ana":"US","anaheim":"US","costa mesa":"US","newport beach":"US","huntington beach":"US","riverside":"US","las vegas":"US","henderson":"US","reno":"US","chandler":"US","gilbert":"US","san antonio":"US","frisco":"US","richardson":"US","omaha":"US","kansas":"US","koln":"DE","munchen":"DE","unterfohring":"DE","luneburg":"DE","lingen":"DE","hanau":"DE","moosach":"DE","leipzig":"DE","dresden":"DE","stuttgart":"DE","nuremberg":"DE","nurnberg":"DE","bonn":"DE","essen":"DE","dortmund":"DE","duisburg":"DE","bremen":"DE","hannover":"DE","karlsruhe":"DE","mannheim":"DE","freiburg":"DE","mainz":"DE","wiesbaden":"DE","potsdam":"DE","jena":"DE","ulm":"DE","augsburg":"DE","regensburg":"DE","wuppertal":"DE","bielefeld":"DE","munster":"DE","kiel":"DE","rostock":"DE","erfurt":"DE","magdeburg":"DE","saarbrucken":"DE","kassel":"DE","aachen":"DE","darmstadt":"DE","heidelberg":"DE","tubingen":"DE","konstanz":"DE","passau":"DE","bamberg":"DE","bayreuth":"DE","ingolstadt":"DE","landshut":"DE","annecy":"FR","aix-en-provence":"FR","aix en provence":"FR","bordeaux":"FR","toulouse":"FR","nantes":"FR","lille":"FR","marseille":"FR","strasbourg":"FR","montpellier":"FR","rennes":"FR","nice":"FR","cannes":"FR","grenoble":"FR","dijon":"FR","reims":"FR","rouen":"FR","toulon":"FR","avignon":"FR","biarritz":"FR","la croisette":"FR","valencia":"ES","seville":"ES","sevilla":"ES","malaga":"ES","bilbao":"ES","zaragoza":"ES","granada":"ES","palma":"ES","murcia":"ES","alicante":"ES","san sebastian":"ES","turin":"IT","torino":"IT","napoli":"IT","florence":"IT","firenze":"IT","bologna":"IT","venice":"IT","venezia":"IT","verona":"IT","genoa":"IT","genova":"IT","palermo":"IT","catania":"IT","bari":"IT","cagliari":"IT","reggio emilia":"IT","modena":"IT","parma":"IT","trieste":"IT","bergamo":"IT","brescia":"IT","padova":"IT","pisa":"IT","siena":"IT","perugia":"IT","lecce":"IT","utrecht":"NL","eindhoven":"NL","the hague":"NL","den haag":"NL","haarlem":"NL","groningen":"NL","tilburg":"NL","breda":"NL","antwerp":"BE","antwerpen":"BE","ghent":"BE","gent":"BE","brussels":"BE","bruxelles":"BE","leuven":"BE","liege":"BE","namur":"BE","bruges":"BE","charleroi":"BE","luxembourg city":"LU","bergen":"NO","trondheim":"NO","stavanger":"NO","gothenburg":"SE","goteborg":"SE","malmo":"SE","uppsala":"SE","linkoping":"SE","aarhus":"DK","odense":"DK","aalborg":"DK","espoo":"FI","tampere":"FI","vantaa":"FI","turku":"FI","oulu":"FI","reykjavik":"IS","kyiv":"UA","kiev":"UA","lviv":"UA","kharkiv":"UA","odessa":"UA","odesa":"UA","dnipro":"UA","wroclaw":"PL","poznan":"PL","gdansk":"PL","katowice":"PL","lodz":"PL","brno":"CZ","bratislava":"SK","kosice":"SK","debrecen":"HU","szeged":"HU","cluj":"RO","cluj-napoca":"RO","timisoara":"RO","iasi":"RO","brasov":"RO","plovdiv":"BG","varna":"BG","burgas":"BG","belgrade":"RS","novi sad":"RS","zagreb":"HR","split":"HR","ljubljana":"SI","maribor":"SI","sarajevo":"BA","skopje":"MK","tirana":"AL","podgorica":"ME","pristina":"XK","chisinau":"MD","minsk":"BY","tartu":"EE","kaunas":"LT","klaipeda":"LT","thessaloniki":"GR","patras":"GR","heraklion":"GR","nicosia":"CY","limassol":"CY","larnaca":"CY","valletta":"MT","gzira":"MT","birkirkara":"MT","sliema":"MT","gibraltar":"GI","cork":"IE","galway":"IE","glasgow":"GB","bristol":"GB","liverpool":"GB","sheffield":"GB","newcastle":"GB","newcastle upon tyne":"GB","nottingham":"GB","leicester":"GB","coventry":"GB","cardiff":"GB","swansea":"GB","belfast":"GB","southampton":"GB","portsmouth":"GB","brighton":"GB","cambridge":"US","oxford":"GB","reading":"GB","milton keynes":"GB","luton":"GB","watford":"GB","slough":"GB","maidenhead":"GB","warrington":"GB","wantage":"GB","grove":"GB","aberdeen":"GB","dundee":"GB","norwich":"GB","ipswich":"GB","exeter":"GB","plymouth":"GB","bournemouth":"GB","york":"GB","chester":"GB","bath":"GB","guildford":"GB","woking":"GB","egham":"GB","staines":"GB","heathrow":"GB","uxbridge":"GB","croydon":"GB","hammersmith":"GB","makati":"PH","taguig":"PH","pasig":"PH","quezon city":"PH","cebu":"PH","davao":"PH","jecheon":"KR","jecheon-si":"KR","busan":"KR","incheon":"KR","suwon":"KR","seongnam":"KR","pangyo":"KR","osaka":"JP","kyoto":"JP","nagoya":"JP","yokohama":"JP","fukuoka":"JP","sapporo":"JP","taipei":"TW","kaohsiung":"TW","shenzhen":"CN","guangzhou":"CN","beijing":"CN","shanghai":"CN","hangzhou":"CN","chengdu":"CN","wuhan":"CN","ahmedabad":"IN","kolkata":"IN","jaipur":"IN","kochi":"IN","coimbatore":"IN","trivandrum":"IN","colombo":"LK","kathmandu":"NP","yangon":"MM","phnom penh":"KH","siem reap":"KH","bangkok":"TH","chiang mai":"TH","penang":"MY","johor":"MY","kl eco city":"MY","singapore":"SG","batam":"ID","bandung":"ID","surabaya":"ID","bali":"ID","denpasar":"ID","da nang":"VN","ras al-khaimah":"AE","fujairah":"AE","umm al quwain":"AE","al ain":"AE","medina":"SA","mecca":"SA","abha":"SA","dhahran":"SA","jubail":"SA","yanbu":"SA","tabuk":"SA","6th of october city":"EG","el nozha":"EG","nasr city":"EG","maadi":"EG","heliopolis":"EG","smouha":"EG","mansoura":"EG","tanta":"EG","aswan":"EG","luxor":"EG","hurghada":"EG","port said":"EG","suez":"EG","ismailia":"EG","damietta":"EG","zagazig":"EG","beni suef":"EG","minya":"EG","sohag":"EG","qena":"EG","faiyum":"EG","10th of ramadan":"EG","obour":"EG","badr city":"EG","mombasa":"KE","kampala":"UG","kigali":"RW","dar es salaam":"TZ","addis ababa":"ET","accra":"GH","abuja":"NG","port harcourt":"NG","ibadan":"NG","rabat":"MA","marrakech":"MA","tangier":"MA","fes":"MA","agadir":"MA","algiers":"DZ","oran":"DZ","tripoli":"LY","benghazi":"LY","khartoum":"SD","irbid":"JO","zarqa":"JO","aqaba":"JO","aley":"LB","jounieh":"LB","byblos":"LB","damascus":"SY","aleppo":"SY","baghdad":"IQ","erbil":"IQ","basra":"IQ","sulaymaniyah":"IQ","tehran":"IR","isfahan":"IR","mashhad":"IR","shiraz":"IR","tel aviv":"IL","jerusalem":"IL","haifa":"IL","herzliya":"IL","ramat gan":"IL","petah tikva":"IL","netanya":"IL","beer sheva":"IL","tbilisi":"GE","batumi":"GE","yerevan":"AM","baku":"AZ","almaty":"KZ","astana":"KZ","nur-sultan":"KZ","tashkent":"UZ","samarkand":"UZ","bishkek":"KG","dushanbe":"TJ","ashgabat":"TM","ulaanbaatar":"MN","brisbane":"AU","perth":"AU","adelaide":"AU","canberra":"AU","gold coast":"AU","hobart":"AU","darwin":"AU","wollongong":"AU","wellington":"NZ","christchurch":"NZ","hamilton nz":"NZ","tauranga":"NZ","dunedin":"NZ","quebec":"CA","laval":"CA","mississauga":"CA","brampton":"CA","markham":"CA","waterloo":"CA","kitchener":"CA","london ontario":"CA","halifax":"CA","winnipeg":"CA","calgary":"CA","edmonton":"CA","victoria bc":"CA","avenida das nacoes unidas":"BR","bucuresti":"RO","warszawa":"PL","praha":"CZ","lisboa":"PT","roma":"IT","milano":"IT","kobenhavn":"DK","göteborg":"SE","brussel":"BE","wien":"AT","genève":"CH","geneve":"CH","athena":"GR","athina":"GR","sofia city":"BG","beograd":"RS","zagrab":"HR","kiyev":"UA","kiev city":"UA","moskva":"RU","sankt peterburg":"RU","moscow":"RU","north macedonia":"MK","korea republic of":"KR","united states of america":"US","great britain":"GB","türkiye":"TR","cote d ivoire":"CI","ivory coast":"CI","cape town city":"ZA","sao paulo city":"BR","ho chi minh":"VN","alabama":"US","alaska":"US","arizona":"US","arkansas":"US","california":"US","colorado":"US","connecticut":"US","delaware":"US","florida":"US","hawaii":"US","idaho":"US","illinois":"US","indiana":"US","iowa":"US","kentucky":"US","louisiana":"US","maine":"US","maryland":"US","massachusetts":"US","michigan":"US","minnesota":"US","mississippi":"US","missouri":"US","montana":"US","nebraska":"US","nevada":"US","new hampshire":"US","new jersey":"US","new mexico":"US","north carolina":"US","north dakota":"US","ohio":"US","oklahoma":"US","oregon":"US","pennsylvania":"US","rhode island":"US","south carolina":"US","south dakota":"US","tennessee":"US","texas":"US","utah":"US","vermont":"US","virginia":"US","west virginia":"US","wisconsin":"US","wyoming":"US","ontario":"CA","british columbia":"CA","alberta":"CA","manitoba":"CA","saskatchewan":"CA","nova scotia":"CA","new brunswick":"CA","newfoundland":"CA","prince edward island":"CA","yukon":"CA","nunavut":"CA","northwest territories":"CA","new south wales":"AU","queensland":"AU","south australia":"AU","western australia":"AU","tasmania":"AU","northern territory":"AU","maharashtra":"IN","karnataka":"IN","telangana":"IN","tamil nadu":"IN","uttar pradesh":"IN","haryana":"IN","gujarat":"IN","west bengal":"IN","kerala":"IN","rajasthan":"IN","madhya pradesh":"IN","andhra pradesh":"IN","odisha":"IN","bihar":"IN","assam":"IN","uttarakhand":"IN","goa":"IN","jharkhand":"IN","chhattisgarh":"IN","himachal pradesh":"IN","baden-wurttemberg":"DE","bavaria":"DE","bayern":"DE","brandenburg":"DE","hesse":"DE","hessen":"DE","mecklenburg-vorpommern":"DE","niedersachsen":"DE","lower saxony":"DE","north rhine-westphalia":"DE","nordrhein-westfalen":"DE","rhineland-palatinate":"DE","rheinland-pfalz":"DE","saarland":"DE","saxony":"DE","sachsen":"DE","saxony-anhalt":"DE","sachsen-anhalt":"DE","schleswig-holstein":"DE","thuringia":"DE","thuringen":"DE","noord-holland":"NL","zuid-holland":"NL","noord-brabant":"NL","gelderland":"NL","limburg":"NL","friesland":"NL","drenthe":"NL","flevoland":"NL","zeeland":"NL","overijssel":"NL","andalucia":"ES","cataluna":"ES","catalonia":"ES","galicia":"ES","pais vasco":"ES","basque country":"ES","aragon":"ES","castilla y leon":"ES","castilla-la mancha":"ES","extremadura":"ES","navarra":"ES","asturias":"ES","cantabria":"ES","baleares":"ES","canarias":"ES","northern ireland":"GB","isle of man":"GB","jersey":"GB","guernsey":"GB","minas gerais":"BR","bahia":"BR","parana":"BR","rio grande do sul":"BR","pernambuco":"BR","ceara":"BR","jalisco":"MX","nuevo leon":"MX","cdmx":"MX","ciudad de mexico":"MX","gauteng":"ZA","western cape":"ZA","kwazulu-natal":"ZA","albuquerque":"US","milwaukee":"US","tucson":"US","indianapolis":"US","el paso":"US","oklahoma city":"US","louisville":"US","jacksonville":"US","fort worth":"US","fresno":"US","long beach":"US","corpus christi":"US","culver city":"US","bethesda":"US","irving":"US","framingham":"US","manassas":"US","englewood":"US","aurora":"US","dahlgren":"US","east rutherford":"US","knoxville":"US","wilkes barre":"US","shaw air force base":"US","pinon":"US","milford":"US","lakewood":"US","chelsea":"US","lawrenceville":"US","keystone":"US","santa monica":"US","playa vista":"US","burbank":"US","pasadena":"US","glendale":"US","scottsdale":"US","tempe":"US","plano":"US","reston":"US","herndon":"US","jersey city":"US","hoboken":"US","stamford":"US","providence":"US","new haven":"US","memphis":"US","baton rouge":"US","richmond":"US","buffalo":"US","cleveland":"US","cincinnati":"US","ludwigshafen":"DE","halle":"DE","wendelsheim":"DE","furth":"DE","lietzow":"DE","wessling":"DE","diemen":"NL","oirschot":"NL","amstelveen":"NL","leiden":"NL","chaponost":"FR","massy":"FR","saint-tropez":"FR","capri":"IT","st gallen":"CH","rapperswil-jona":"CH","rotkreuz":"CH","dokki":"EG","zamalek":"EG","madinah":"SA","madina":"SA","riffa":"BH","lusail":"QA","goyang":"KR","hongkong":"HK","hkg":"HK","wan chai":"HK","sheung wan":"HK","peterborough":"GB","royal leamington spa":"GB","old street":"GB","aldermanbury square":"GB","niger":"NE","hawthorne":"US","redmond":"US","palo alto":"US","bastrop":"US","greenville":"US","brooklyn":"US","beverly hills":"US","raleigh":"US","starbase":"US","edmond":"US","westminster":"US","nyc":"US","new york city":"US","manhattan":"US","santa clara":"US","palo":"US","mountain view":"US","sunrise":"US","hollywood":"US","washington dc":"US","washington, dc":"US","georgia state":"US","dusseldorf":"DE","hanover":"DE","graz":"AT","linz":"AT","salzburg":"AT","elsbethen":"AT","innsbruck":"AT","basel":"CH","lausanne":"CH","bern":"CH","lucerne":"CH","zug":"CH","saint-denis":"FR","braga":"PT","coimbra":"PT","hague":"NL","oud-beijerland":"NL","ostrava":"CZ","saint petersburg":"RU","ankara":"TR","izmir":"TR","antalya":"TR","sanaa":"YE","ramallah":"PS","dakar":"SN","douala":"CM","yaounde":"CM","harare":"ZW","maputo":"MZ","luanda":"AO","port louis":"MU","gaborone":"BW","windhoek":"NA","johor bahru":"MY","indore":"IN","chandigarh":"IN","bogota":"CO","medellin":"CO","cali":"CO","lima":"PE","santiago":"CL","montevideo":"UY","quito":"EC","caracas":"VE","havana":"CU","kingston":"JM","san juan":"PR","santo domingo":"DO","guatemala city":"GT","san salvador":"SV","san jose costa rica":"CR","panama city":"PA","tijuana":"MX","guadalajara":"MX","monterrey":"MX","rio de janeiro":"BR","brasilia":"BR","belo horizonte":"BR","porto alegre":"BR","curitiba":"BR","cordoba":"AR","rosario":"AR","durban":"ZA","pretoria":"ZA","cairo festival city":"EG","sheikh zayed":"EG"};
const REMW=/remote|anywhere|worldwide|global|distributed|work from home|home-based|hybrid|telecommute/i;
const REGW=[['أوروبا',/europe|\beu\b|emea|dach|nordic|benelux|central europe|eastern europe/i],['الخليج',/middle east|\bgcc\b|gulf|levant|\bmena\b/i],['آسيا وأفريقيا',/\basia\b|apac|oceania|africa|asia pacific/i],['أمريكا',/america|latam|latin america/i]];
function socKind(t){
 const s=String(t||'').toLowerCase();
 if(/influencer|content creator|ugc\b|brand ambassador|kol\b|talent manager|creator economy/.test(s))return 'مؤثرين';
 if(/graphic|video|motion|editor|photograph|copywrit|content design|content writer|content strateg|content producer|content designer|designer|تصميم/.test(s))return 'تصميم محتوى';
 if(/social media|community|tiktok|instagram|facebook|linkedin|page admin|page manager|content manager|content moderat|paid social|social\b/.test(s))return 'إدارة صفحات';
 if(/marketing|marketer|growth|seo|brand|communications|media buyer|performance|public relations|\bpr\b|علاقات/.test(s))return 'تسويق';
 return 'غير مصنف';
}
function socRegion(l){
 const t=(l||'').toLowerCase();
 const pieces=t.split(/[,;|\/()\[\]]/).map(x=>x.replace(/[^a-z\u0600-\u06ff0-9 .'-]/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
 for(const p of pieces){
  if(CNAME[p])return CREG[CNAME[p]];
  if(CCITY[p])return CREG[CCITY[p]];
  const parts=p.split(' ');
  for(let i=1;i<parts.length;i++){const sub=parts.slice(i).join(' ');
   if(CNAME[sub])return CREG[CNAME[sub]];if(CCITY[sub])return CREG[CCITY[sub]];}
 }
 const hit=(map)=>{for(const k in map){const re=new RegExp('(?:^|[^a-z])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:[^a-z]|$)');if(re.test(t))return map[k]}return null};
 const c1=hit(CNAME)||hit(CCITY);if(c1)return CREG[c1];
 for(const rw of REGW){if(rw[1].test(t))return rw[0];}
 return REMW.test(t)?'عن بعد':'أخرى';}
function jReg(r){const c=CREG[r.country];if(c)return c;return socRegion(r.city||'')||'أخرى';}
function socLevel(t){t=(t||'').toLowerCase();
 if(/intern|trainee|entry.level|graduate|werkstudent|mini job|mini-job/.test(t))return 'مبتدئ';
 if(/head|director|vp |vice president|chief|principal|\blead\b/.test(t))return 'قيادة';
 if(/senior|sr\.?\s/.test(t))return 'خبير';
 if(/junior|jr\.?\s|assistant|coordinator|associate|specialist/.test(t))return 'مبتدئ';
 if(/manager/.test(t))return 'مدير';
 return 'غير محدد'}
function socFromLive(r){
 if(!r||!r.t||!r.u)return null;
 if(!SOCRE.test(r.t)||SOCBAD.test(r.t))return null;
 let d=r.d;if(typeof d==='number'){d=new Date(d*1000).toISOString().slice(0,10)}
 else if(d)d=String(d).slice(0,10);
 return {t:r.t,c:r.c||'—',l:r.l||'—',d:d||'',u:r.u,src:r.src,reg:socRegion(r.l),rem:REMW.test(r.l||''),lvl:socLevel(r.t),cat:socKind(r.t)};
}
function socMerge(list){
 const seen=new Set(SOC.map(x=>x.u.split('?')[0].replace(/\/$/,'')));let add=0;
 list.forEach(x=>{const k=x.u.split('?')[0].replace(/\/$/,'');if(seen.has(k))return;seen.add(k);SOC.push(x);add++});
 if(add)SOC.sort((a,b)=>(b.d||'').localeCompare(a.d||''));
 return add;
}
async function socLive(silent){
 const out=[];
 for(const s of LIVE_SRC){
  try{const r=await fetch(s.u,{cache:'no-store'});const d=await r.json();
   const rows=Array.isArray(d)?d.filter(x=>x&&typeof x==='object'):(d.jobs||[]);
   rows.forEach(x=>{const m=s.map(x);const o=socFromLive(m);if(o)out.push(o)});
  }catch(e){}
 }
 const add=socMerge(out);
 try{localStorage.setItem('soc_live',JSON.stringify({at:Date.now(),jobs:out.slice(0,300)}))}catch(e){}
 if(!silent){toast(add?('اتضاف '+add+' وظيفة جديدة من المصادر الحية'):'مفيش جديد في المصادر الحية دلوقتي');}
 return add;
}
let socDupN=0;
function socKey(r){return (String(r.t||'')+'|'+String(r.c||'')).toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g,' ').trim()}
function socDedupe(list){const seen=new Set(),out=[];list.forEach(r=>{const k=socKey(r);if(seen.has(k))return;seen.add(k);out.push(r)});socDupN=list.length-out.length;return out}
function socFiltered(){
 const q=($('#socq').value||'').trim().toLowerCase();
 const base=SOC.filter(r=>{
  if(socReg==='عن بعد'){if(!r.rem)return false}else if(socReg&&r.reg!==socReg)return false;
  if(socLvl&&r.lvl!==socLvl)return false;
  if(socCat&&r.cat!==socCat)return false;
  if(socFresh){const t=Date.parse(r.d||'');if(isNaN(t)||Date.now()-t>86400000)return false}
  if(!q)return true;
  return (r.t+' '+r.c+' '+r.l+' '+r.src).toLowerCase().includes(q);
 });
 return socDedupe(base);
}
function socCard(r){
 const isNew=(()=>{const t=Date.parse(r.d||'');return !isNaN(t)&&Date.now()-t<86400000})();
 return `<div class="card"><h3>${isNew?'<span class="tag" style="background:#0a7d43;color:#fff">جديد</span> ':''}${esc(r.t)}</h3>
 <div class="meta"><b>${esc(r.c)}</b></div>
 <div class="meta"><span class="tag">${esc(r.l)}</span><span class="tag">${esc(r.reg)}</span>${r.rem?'<span class="tag" style="background:#dcf3e4;color:#1d7a3f">عن بعد</span>':''}<span class="tag">${esc(r.lvl)}</span><span class="tag">${esc(r.cat)}</span></div>
 <div class="meta"><span class="datebadge">نُشر: ${esc(r.d||'التاريخ غير ظاهر')}</span> · المصدر: ${esc(r.src)}</div>
 <div class="acts"><a class="g" target="_blank" rel="noopener" href="${esc(r.u)}">التقديم على الإعلان الأصلي</a></div></div>`;
}
function socDraw(){
 const l=window.__S||[],part=l.slice(0,socShown);
 $('#socl').innerHTML=part.map(socCard).join('')||'<p class="note">مفيش نتائج للفلتر ده.</p>';
 const m=$('#socmore');if(m){m.hidden=socShown>=l.length;m.textContent='عرض المزيد ('+(l.length-socShown)+' فاضل)'}
}
function socChips(){
 const regs=['', 'مصر','الخليج','عن بعد','أوروبا','أمريكا','آسيا وأفريقيا','أخرى'];
 const cnt={};SOC.forEach(r=>{cnt[r.reg]=(cnt[r.reg]||0)+1});
 $('#socreg').innerHTML=regs.map(g=>`<button class="chip${socReg===g?' on':''}" data-reg="${esc(g)}">${g?esc(g):'الكل'} <b>${g?(cnt[g]||0):SOC.length}</b></button>`).join('');
 const lvls=['','مبتدئ','مدير','خبير','قيادة','غير محدد'];
 $('#soclvl').innerHTML=lvls.map(g=>`<button class="chip${socLvl===g?' on':''}" data-lvl="${esc(g)}">${g?esc(g):'كل المستويات'}</button>`).join('');
 const kinds=['','إدارة صفحات','تصميم محتوى','مؤثرين','تسويق'];
 const kc={};SOC.forEach(r=>{kc[r.cat]=(kc[r.cat]||0)+1});
 $('#soccat').innerHTML=kinds.map(g=>`<button class="chip${socCat===g?' on':''}" data-cat="${esc(g)}">${g?esc(g):'الكل'}${g?' <b>'+(kc[g]||0)+'</b>':''}</button>`).join('')+
  `<button class="chip${socFresh?' on':''}" data-fresh="1">آخر ٢٤ ساعة</button>`;
 $('#socreg').querySelectorAll('[data-reg]').forEach(b=>b.onclick=()=>{socReg=b.dataset.reg;socRender()});
 $('#soclvl').querySelectorAll('[data-lvl]').forEach(b=>b.onclick=()=>{socLvl=b.dataset.lvl;socRender()});
 $('#soccat').querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{socCat=b.dataset.cat;socRender()});
 const f=$('#soccat').querySelector('[data-fresh]');if(f)f.onclick=()=>{socFresh=!socFresh;socRender()};
}
let socCachedLoaded=false;
const SRCMAP={'ashby':'Ashby','greenhouse':'Greenhouse','lever':'Lever','smartrecruiters':'SmartRecruiters','workable':'Workable','jobicy.com':'Jobicy','remotive.com':'Remotive','himalayas.app':'Himalayas','remoteok.com':'RemoteOK','arbeitnow.com':'Arbeitnow','workingnomads.com':'Working Nomads','weworkremotely.com':'WeWorkRemotely'};
function liveSrc(list){const seen=[];(list||[]).forEach(x=>{const k=String(x).toLowerCase();if(SRCMAP[k]&&seen.indexOf(SRCMAP[k])<0)seen.push(SRCMAP[k])});return seen}
function socRender(){
 if(SOCG)$('#socg').textContent=fmtStamp(SOCG);
 if(!socCachedLoaded){socCachedLoaded=true;try{const c=JSON.parse(localStorage.getItem('soc_live')||'null');if(c&&c.jobs)socMerge(c.jobs)}catch(e){}}
 window.__S=socFiltered();socShown=80;
 socChips();socDraw();
 const n=window.__S.length;
 $('#socn').textContent=`${n} وظيفة${socReg?' · '+socReg:''}${socLvl?' · '+socLvl:''}${socCat?' · '+socCat:''}${socFresh?' · آخر ٢٤ ساعة':''}${socDupN?' · اتشال '+socDupN+' إعلان مكرر':''} — الأحدث أولاً.`;
 const LS=liveSrc(SOCSRC);
 $('#socs').textContent=`${SOC.length} وظيفة في القسم · ${LS.length?LS.slice(0,6).join(' · ')+(LS.length>6?' · و'+(LS.length-6)+' مصدر تاني':''):''}`;
}
function loadSocial(force){
 if(SOC.length&&!force){socRender();socLiveMaybe();return Promise.resolve()}
 if(!force&&jobsPromise)return jobsPromise.then(()=>{socRender();socLiveMaybe()});
 $('#socg').textContent='بيحمّل...';
 return loadJobs(force).then(()=>{
  if(!SOC.length){$('#socg').textContent='القسم مش متاح دلوقتي.';return SOC}
  $('#socg').textContent=fmtStamp(SOCG);
  socRender();socLiveMaybe();return SOC;
 });
}
function socLiveMaybe(){
 let last=0;try{last=+(localStorage.getItem('soc_live_at')||0)}catch(e){}
 if(last&&Date.now()-last<86400000)return;
 try{localStorage.setItem('soc_live_at',String(Date.now()))}catch(e){}
 socLive(true).then(()=>{socRender();if(SOCG)$('#socg').textContent=fmtStamp(SOCG)});
}
document.addEventListener('click',e=>{
 if(e.target.closest('#socmore')){socShown+=80;socDraw();return}
 if(e.target.closest('#socnow')){
  const b=$('#socnow');b.disabled=true;b.textContent='بيحدّث...';
  loadSocial(true).then(()=>socLive(false)).then(()=>{socRender();$('#socg').textContent=fmtStamp(new Date().toISOString());b.disabled=false;b.textContent='تحديث الآن'}).catch(()=>{b.disabled=false;b.textContent='تحديث الآن'});
  return;
 }
 if(e.target.closest('#jnow')){
  const b=$('#jnow');b.disabled=true;b.textContent='بيحدّث...';
  loadJobs(true).then(()=>{b.disabled=false;b.textContent='تحديث الآن';toast('اتحدثت قائمة الوظايف')}).catch(()=>{b.disabled=false;b.textContent='تحديث الآن'});
 }
});
Promise.all([fetch('data/business.json').then(r=>r.json()),fetch('data/wanted.json').then(r=>r.json())]).then(([b,w])=>{B=b.rows;W=w.rows;WG=w.generated;
 const opts='<option value="">كل الدول</option>'+Object.entries(CN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('#bc').innerHTML=opts;$('#sc').innerHTML=opts;
 $('#fl').innerHTML=[...new Set(B.map(r=>r.field))].map(f=>`<option value="${esc(f)}">`).join('');
 ['jc','jq'].forEach(i=>$('#'+i).oninput=deb(rJobs));$('#jsort').onchange=()=>rJobs();['wc','wq'].forEach(i=>$('#'+i).oninput=deb(rWanted));['bc','bf','bg','bs'].forEach(i=>$('#'+i).oninput=deb(rBiz));['sq','sc'].forEach(i=>$('#'+i).oninput=deb(()=>{ALL=false;rSearch()}));$('#sall').onclick=()=>{ALL=true;$('#sq').value='';rSearch()};
 $('#socq').oninput=deb(socRender);
 rWanted();rBiz();
 const last=(()=>{try{return localStorage.getItem('tab')}catch(e){}})();if(last&&last!=='jobs')showTab(last);
 if(!$('#jobs').hidden)loadJobs();if(!$('#social').hidden)loadSocial();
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
$('#trcsv').onclick=exportApps;
$('#trbak').onclick=()=>{const l=appsLog();dlFile('applications-backup-'+new Date().toISOString().slice(0,10)+'.json','application/json',JSON.stringify({apps:l,applied:[...appliedSet()]},null,1))};
$('#trrst').onclick=()=>$('#trfile').click();
$('#trfile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const d=JSON.parse(rd.result);const cur=appsLog();(d.apps||[]).forEach(x=>{const i=findApp(cur,appKey(x));if(i<0)cur.push(x);else cur[i]=Object.assign(cur[i],x)});saveApps(cur);if(d.applied){const st=appliedSet();d.applied.forEach(u=>st.add(u));localStorage.setItem('applied',JSON.stringify([...st]))}drawApps();toast('اترجعت النسخة')}catch(err){toast('الملف مش مفهوم')}};rd.readAsText(f);e.target.value=''};
$('#mcvf').onchange=e=>{const f=e.target.files&&e.target.files[0];cvName=f?f.name:'';$('#mst').textContent=f?('الملف المختار: '+f.name+' - بيتضاف من جهازك وقت الإرسال، ومش مرفوع على أي سيرفر.'):'مفيش ملف مختار.'};
$('#mcp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText($('#mtx').value);$('#mcp').textContent='اتنسخت'; setTimeout(()=>$('#mcp').textContent='نسخ الرسالة',1500)};
function openMsg(co,role,wa,row){window.__cur=row||null;document.querySelector('.tabs button[data-t=msg]').click();$('#mco').value=co||'';$('#mro').value=role||'';$('#mwa').value=wa||'';rMsg(true);scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-msg]');if(b){const i=+b.dataset.msg;const r=window.__L[i];openMsg(r.company,r.title,(r.c&&r.c.wa)||r.number||'',r)}});
rMsg(true);drawApps();
if(location.hash==='#msg')document.querySelector('.tabs button[data-t=msg]').click();
const FN='https://ggfszanqfmipjusvmyta.supabase.co/functions/v1/keyword-search';
function lCard(r){const n=(r.wa||'').replace(/\D/g,'');const tel=(r.tel||'');return `<div class="card"><h3>${esc(r.name)}</h3><div class="meta"><span class="tag ${n?'wa':'ph'}">${n?'رابط واتساب منشور':(tel?'رقم منشور':'قناة تواصل')}</span>${r.from==='snippet'?'<span class="tag">من نص نتيجة البحث</span>':''}</div>${tel?`<div class="meta" dir="ltr" style="text-align:right">${esc(tel)}</div>`:''}<div class="meta">المصدر: <a target="_blank" rel="noopener" data-in href="${esc(r.source)}">${esc((()=>{try{return new URL(r.source).host}catch(e){return r.source}})())}</a> · ${esc(r.checked)}</div><div class="acts">${n?`<a class="g" href="https://wa.me/${n}">واتساب</a>`:''}${r.fb?`<a target="_blank" rel="noopener" data-in href="${esc(r.fb)}">فيسبوك</a>`:''}${r.ig?`<a target="_blank" rel="noopener" data-in href="${esc(r.ig)}">انستجرام</a>`:''}${tel?`<a href="tel:${esc(tel)}">اتصال</a>`:''}${r.mail?`<a href="mailto:${esc(r.mail)}">إيميل</a>`:''}${r.site&&!r.from?`<a target="_blank" rel="noopener" data-in href="${esc(r.site)}">الموقع</a>`:''}</div></div>`}
async function quota(){try{const r=await (await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:'{"mode":"quota"}'})).json();if(r.remaining!=null)$('#sqt').textContent=`البحث الحي: متبقي ${r.remaining} بحث مجاني. كل كلمة+دولة جديدة بتخصم 1، والتكرار من الذاكرة ببلاش 7 أيام.`}catch(e){$('#sqt').textContent='البحث الحي مش متاح دلوقتي.'}}
$('#slive').onclick=async()=>{const q=$('#sq').value.trim();if(!q){$('#sqt').textContent='اكتب كلمة الأول.';return}
 $('#slr').innerHTML='<p class="note">بيدوّر على الويب...</p>';
 try{const r=await (await fetch(FN,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({q,country:$('#sc').value})})).json();
  if(!r.ok){$('#slr').innerHTML=r.error==='quota'?'<p class="note">خلصت البحوث المجانية. اتعرضت النتايج من البيانات المجمعة تحت.</p>':'<p class="note">حصل خطأ في البحث.</p>';ALL=false;rSearch();return}
  $('#slr').innerHTML=`<p class="note">${r.cached?'من الذاكرة (من غير خصم). ':'بحث جديد. '}${r.results||0} نتيجة من جوجل، ${r.count} فيها قناة تواصل منشورة، ${r.nocontact||0} صفحة من غير تواصل. متبقي ${r.remaining!=null?r.remaining:'؟'} بحث.</p>`+(r.rows.map(lCard).join('')||'<p class="note">مفيش قنوات تواصل منشورة في نتايج الكلمة دي.</p>');
  if(r.remaining!=null)$('#sqt').textContent=`البحث الحي: متبقي ${r.remaining} بحث مجاني.`}catch(e){$('#slr').innerHTML='<p class="note">البحث الحي مش متاح دلوقتي.</p>'}};
quota();
(()=>{const m=decodeURIComponent(location.hash).match(/^#live=(.+)\|(\w*)$/);if(m){document.querySelector('.tabs button[data-t=search]').click();$('#sq').value=m[1];$('#sc').value=m[2];setTimeout(()=>{$('#slive').click()},800)}})();

/* PWA: يشتغل أوفلاين ويتثبّت على الشاشة */
if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{})})}
