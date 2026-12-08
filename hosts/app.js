(function(){
'use strict';

var SB = 'https://ggfszanqfmipjusvmyta.supabase.co';
var KEY = 'sb_publishable_e9vphZwluitGN0wxdQkEGQ_d9tN4Ikg';

var APPS = [
 {id:'bigo', n:'Bigo Live', d:'أكبر تطبيق بث مباشر وهدايا، غرف صوتية وبث من الموبايل.', t:['بث مباشر','هدايا'], u:'https://play.google.com/store/apps/details?id=sg.bigo.live'},
 {id:'mico', n:'Mico', d:'بث مباشر ودردشة، ومسلسلات قصيرة جوه التطبيق.', t:['بث مباشر','دردشة فيديو'], u:'https://play.google.com/store/apps/details?id=com.mico'},
 {id:'tango', n:'Tango', d:'بث مباشر ودردشة فيديو وغرف.', t:['بث مباشر','دردشة فيديو'], u:'https://tango.me/download/'},
 {id:'chamet', n:'Chamet', d:'دردشة فيديو فردية وحفلات، وهدايا للمضيفين.', t:['دردشة فيديو','هدايا'], u:'https://play.google.com/store/apps/details?id=com.hkfuliao.chamet'},
 {id:'livu', n:'Livu', d:'دردشة فيديو عشوائية وتعارف سريع.', t:['دردشة فيديو'], u:'https://play.google.com/store/apps/details?id=com.videochat.livu'},
 {id:'hala', n:'Hala Party', d:'غرف صوتية وحفلات جماعية.', t:['غرف صوتية'], u:'https://play.google.com/store/apps/details?id=com.chat.haloparty'},
 {id:'higo', n:'Higo', d:'بث مباشر وحفلات صوتية.', t:['بث مباشر','غرف صوتية'], u:'https://play.google.com/store/apps/details?id=com.global.hiyapro'},
 {id:'zina', n:'Zina TV', d:'بث مباشر ودردشة — زينا لايف.', t:['بث مباشر'], u:'https://play.google.com/store/apps/details?id=com.zina.zinatv'},
 {id:'timo', n:'Timo', d:'دردشة قريبة وتعارف مع ناس حواليك.', t:['دردشة فيديو'], u:'https://play.google.com/store/apps/details?id=com.hwsj.chat'},
 {id:'laho', n:'Laho', d:'غرف صوتية وتعارف عالمي.', t:['غرف صوتية'], u:'https://play.google.com/store/apps/details?id=com.lahochat.app'},
 {id:'salsa', n:'Salsa', d:'بث مباشر ودردشة فيديو.', t:['بث مباشر','دردشة فيديو'], u:'https://play.google.com/store/apps/details?id=app.salsayou.android'},
 {id:'linker', n:'Linker', d:'غرف صوتية ودردشة عربية.', t:['غرف صوتية'], u:'https://play.google.com/store/apps/details?id=com.linker.mobile.app'}
];

var GOVS = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الدقهلية','الشرقية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];
var CATS = ['الكل','بث مباشر','دردشة فيديو','غرف صوتية','هدايا'];

var WEB = (location.protocol==='http:'||location.protocol==='https:');
var S = { tab: (location.protocol==='http:'||location.protocol==='https:')?'join':'home', q:'', cat:'الكل', pass:'', rows:null, busy:false, sent:false };

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];}); }
function toast(m){ var t=$('toast'); t.textContent=m; t.classList.add('on'); clearTimeout(t._h); t._h=setTimeout(function(){t.classList.remove('on');},2400); }

/* ---------- transport: native bridge, fetch fallback in a browser ---------- */
var seq=0, pend={};
function api(method, path, body){
  var url = SB + path;
  var hdr = {apikey:KEY, 'Authorization':'Bearer '+KEY, 'Content-Type':'application/json'};
  if (typeof Android !== 'undefined' && Android.http){
    return new Promise(function(res,rej){
      var id='r'+(++seq);
      var timer=setTimeout(function(){ if(pend[id]){ delete pend[id]; rej(new Error('timeout')); } },30000);
      pend[id]={res:res,rej:rej,timer:timer};
      try{ Android.http(id, method, url, JSON.stringify(hdr), body?JSON.stringify(body):''); }
      catch(e){ clearTimeout(timer); delete pend[id]; rej(e); }
    });
  }
  return fetch(url,{method:method,headers:hdr,body:body?JSON.stringify(body):undefined}).then(function(r){
    return r.text().then(function(t){ var d=null; try{d=t?JSON.parse(t):null}catch(e){d=t}
      if(r.ok) return d; var e=new Error('http'); e.status=r.status; e.data=d; throw e; });
  });
}
window.__httpResult=function(id, raw){
  var p=pend[id]; if(!p) return; delete pend[id]; clearTimeout(p.timer);
  var r; try{ r=JSON.parse(raw); }catch(e){ p.rej(new Error('net')); return; }
  if(r.error){ p.rej(new Error('net')); return; }
  var data=null; if(r.body){ try{ data=JSON.parse(r.body); }catch(e){ data=r.body; } }
  if(r.status>=200 && r.status<300){ p.res(data); }
  else { var e=new Error('http'); e.status=r.status; e.data=data; p.rej(e); }
};

/* ---------- views ---------- */
function viewHome(){
  var q=S.q.trim();
  var list=APPS.filter(function(a){
    var okCat = S.cat==='الكل' || a.t.indexOf(S.cat)>=0;
    var okQ = !q || (a.n+' '+a.d+' '+a.t.join(' ')).toLowerCase().indexOf(q.toLowerCase())>=0;
    return okCat && okQ;
  });
  var cards=list.map(function(a){
    return '<div class="app">'
      +'<img class="ico" src="icons/'+a.id+'.png" alt="'+esc(a.n)+'">'
      +'<div class="meta"><div class="nm">'+esc(a.n)+'</div><div class="ds">'+esc(a.d)+'</div>'
      +'<div class="tg">'+a.t.map(function(t){return '<span>'+esc(t)+'</span>';}).join('')+'</div></div>'
      +'<button class="dl" data-u="'+esc(a.u)+'">تحميل</button>'
      +'</div>';
  }).join('');
  return '<div class="hero"><h1>كل تطبيقات اللايف في مكان واحد</h1>'
    +'<p>اختار التطبيق وحمّله من اللينك الرسمي. ولو بتشتغل أو عايز تشتغل مضيف/مضيفة، سجل في «اشتغل معانا».</p></div>'
    +'<div class="search"><span class="sic">⌕</span><input id="q" placeholder="ابحث باسم التطبيق..." value="'+esc(S.q)+'"></div>'
    +'<div class="chips">'+CATS.map(function(c){return '<button class="chip'+(c===S.cat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>';}).join('')+'</div>'
    +(cards || '<div class="empty">مفيش تطبيق بالاسم ده</div>');
}

function viewJoin(){
  if(S.sent){
    return '<div class="card done"><div class="ck">✓</div><h3>وصلنا تسجيلك</h3>'
      +'<p>محمد رجب هيكلمك على واتساب على الرقم اللي كتبته.</p>'
      +'<button class="btn ghost" id="again">تسجيل تاني</button></div>';
  }
  var opts=APPS.map(function(a){return '<option>'+esc(a.n)+'</option>';}).join('');
  var govs=GOVS.map(function(g){return '<option>'+esc(g)+'</option>';}).join('');
  return '<div class="card"><div class="h2">اشتغل معانا</div>'
    +'<p class="p">لو بتشتغل أو عايز تشتغل مضيف/مضيفة على تطبيقات اللايف، سجل بياناتك هنا ومحمد هيكلمك على واتساب.</p>'
    +'<label>الاسم</label><input class="f" id="f-name" placeholder="اسمك">'
    +'<label>رقم الواتساب</label><input class="f" id="f-phone" type="tel" inputmode="numeric" placeholder="01xxxxxxxxx">'
    +'<label>التطبيق</label><select class="f" id="f-app">'+opts+'</select>'
    +'<label>المحافظة</label><select class="f" id="f-gov">'+govs+'</select>'
    +'<label>ملاحظة (اختياري)</label><textarea class="f" id="f-note" placeholder="أي حاجة تحب تقولها"></textarea>'
    +'<div class="err" id="f-err"></div>'
    +'<button class="btn" id="f-send">سجل بياناتي</button>'
    +'<div class="fine">بياناتك بتوصل لمحمد رجب بس، ومش بتظهر لأي حد تاني.</div></div>';
}

function viewAdmin(){
  if(!S.pass){
    return '<div class="card"><div class="h2">الإدارة</div>'
      +'<p class="p">ده الجزء الخاص بمحمد بس. اكتب كلمة السر عشان تشوف المسجلين.</p>'
      +'<label>كلمة السر</label><input class="f" id="a-pass" type="password" placeholder="••••••••">'
      +'<div class="err" id="a-err"></div>'
      +'<button class="btn" id="a-login">دخول</button></div>';
  }
  var rows=S.rows||[];
  var q=S.aq?S.aq.trim().toLowerCase():'';
  var list=q?rows.filter(function(r){return ((r.name||'')+' '+(r.phone||'')+' '+(r.app||'')+' '+(r.governorate||'')).toLowerCase().indexOf(q)>=0;}):rows;
  var items=list.map(function(r){
    return '<div class="row"><div class="top"><span class="nm">'+esc(r.name)+'</span>'
      +'<span class="ap">'+esc(r.app)+'</span><span class="dt">'+fmt(r.created_at)+'</span></div>'
      +'<div class="ph">'+esc(r.phone)+' · '+esc(r.governorate||'')+'</div>'
      +(r.note?'<div class="ds" style="color:#8FA1BE;font-size:12px;margin-bottom:8px">'+esc(r.note)+'</div>':'')
      +'<div class="btns"><button class="wa" data-wa="'+esc(r.phone)+'">واتساب</button>'
      +'<button class="del" data-del="'+esc(r.id)+'">حذف</button></div></div>';
  }).join('');
  return '<div class="abar"><span class="pill">'+rows.length+' مسجل</span>'
    +'<button class="mini" id="a-refresh">تحديث</button>'
    +'<button class="mini gold" id="a-export">تصدير القايمة</button>'
    +'<button class="mini" id="a-out">خروج</button></div>'
    +'<div class="search"><span class="sic">⌕</span><input id="a-q" placeholder="ابحث بالاسم أو الرقم..." value="'+esc(S.aq||'')+'"></div>'
    +(items || '<div class="empty">لسه مفيش تسجيلات</div>')
    +'<div class="card" style="margin-top:14px"><div class="h2">تغيير كلمة السر</div>'
    +'<label>كلمة السر الحالية</label><input class="f" id="p-old" type="password">'
    +'<label>كلمة السر الجديدة</label><input class="f" id="p-new" type="password" placeholder="٦ حروف على الأقل">'
    +'<div class="err" id="p-err"></div><button class="btn ghost" id="p-save">حفظ</button></div>';
}

function fmt(ts){
  if(!ts) return '';
  var d=new Date(ts); if(isNaN(d)) return '';
  try{ return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'}); }catch(e){ return d.toISOString().slice(0,10); }
}

function render(){
  var v=$('view');
  v.innerHTML = S.tab==='home'?viewHome() : S.tab==='join'?viewJoin() : viewAdmin();
  Array.prototype.forEach.call(document.querySelectorAll('.nb'),function(b){
    b.classList.toggle('on', b.getAttribute('data-t')===S.tab);
  });
  window.scrollTo(0,0);
  bind();
}

/* ---------- events ---------- */
function bind(){
  if(S.tab==='home'){
    var q=$('q');
    if(q){ q.addEventListener('input',function(){ S.q=q.value; var keep=q.selectionStart; render(); var n=$('q'); if(n){ n.focus(); try{n.setSelectionRange(keep,keep);}catch(e){} } }); }
    Array.prototype.forEach.call(document.querySelectorAll('.chip'),function(c){
      c.addEventListener('click',function(){ S.cat=c.getAttribute('data-c'); render(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dl'),function(b){
      b.addEventListener('click',function(){ openLink(b.getAttribute('data-u')); });
    });
  }
  if(S.tab==='join'){
    var send=$('f-send');
    if(send) send.addEventListener('click',submitForm);
    var again=$('again');
    if(again) again.addEventListener('click',function(){ S.sent=false; render(); });
  }
  if(S.tab==='admin'){
    var lg=$('a-login');
    if(lg) lg.addEventListener('click',login);
    var pas=$('a-pass');
    if(pas) pas.addEventListener('keydown',function(e){ if(e.key==='Enter') login(); });
    var rf=$('a-refresh'); if(rf) rf.addEventListener('click',loadRows);
    var ex=$('a-export'); if(ex) ex.addEventListener('click',exportCsv);
    var out=$('a-out'); if(out) out.addEventListener('click',function(){ S.pass=''; S.rows=null; S.aq=''; render(); });
    var aq=$('a-q');
    if(aq) aq.addEventListener('input',function(){ S.aq=aq.value; var keep=aq.selectionStart; render(); var n=$('a-q'); if(n){ n.focus(); try{n.setSelectionRange(keep,keep);}catch(e){} } });
    Array.prototype.forEach.call(document.querySelectorAll('[data-wa]'),function(b){
      b.addEventListener('click',function(){ openLink('https://wa.me/'+normPhone(b.getAttribute('data-wa'))); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-del]'),function(b){
      b.addEventListener('click',function(){ delRow(b.getAttribute('data-del'), b); });
    });
    var ps=$('p-save'); if(ps) ps.addEventListener('click',changePass);
  }
}

function openLink(u){
  if(typeof Android!=='undefined' && Android.open) Android.open(u);
  else window.open(u,'_blank');
}

function normPhone(p){
  var d=String(p||'').replace(/[^0-9]/g,'');
  if(d.indexOf('00')===0) d=d.slice(2);
  if(d.indexOf('20')===0) return d;
  if(d.charAt(0)==='0') return '20'+d.slice(1);
  return d;
}

function submitForm(){
  if(S.busy) return;
  var name=$('f-name').value.trim();
  var phone=$('f-phone').value.trim();
  var app=$('f-app').value;
  var gov=$('f-gov').value;
  var note=$('f-note').value.trim();
  var err=$('f-err');
  var digits=phone.replace(/[^0-9]/g,'');
  if(name.length<2){ err.textContent='اكتب اسمك'; return; }
  if(digits.length<9 || digits.length>15){ err.textContent='رقم الواتساب مش مظبوط'; return; }
  err.textContent='';
  var btn=$('f-send');
  S.busy=true; btn.disabled=true; btn.innerHTML='<span class="spin"></span>بيسجل...';
  api('POST','/rest/v1/host_signups',[{name:name,phone:phone,app:app,governorate:gov,note:note||null}])
    .then(function(){ S.busy=false; S.sent=true; render(); toast('تم التسجيل ✓'); })
    .catch(function(){ S.busy=false; btn.disabled=false; btn.textContent='سجل بياناتي'; err.textContent='مش قادر يوصل للسيرفر. جرب تاني بعد شوية.'; });
}

function login(){
  var pass=$('a-pass').value;
  var err=$('a-err');
  if(!pass){ err.textContent='اكتب كلمة السر'; return; }
  var btn=$('a-login'); btn.disabled=true; btn.innerHTML='<span class="spin"></span>بيدخل...';
  api('POST','/rest/v1/rpc/host_admin',{p_pass:pass})
    .then(function(rows){ S.pass=pass; S.rows=rows||[]; render(); })
    .catch(function(e){
      btn.disabled=false; btn.textContent='دخول';
      err.textContent = (e && e.status===400) ? 'كلمة السر غلط' : 'مش قادر يوصل للسيرفر. جرب تاني.';
    });
}

function loadRows(){
  if(!S.pass) return;
  toast('بيحدث...');
  api('POST','/rest/v1/rpc/host_admin',{p_pass:S.pass})
    .then(function(rows){ S.rows=rows||[]; render(); toast('اتحدث ✓'); })
    .catch(function(e){ if(e&&e.status===400){ S.pass=''; render(); toast('كلمة السر اتغيرت'); } else toast('مش قادر يحدث'); });
}

function delRow(id, btn){
  if(btn && btn.getAttribute('data-ok')!=='1'){
    btn.setAttribute('data-ok','1'); btn.textContent='متأكد؟';
    setTimeout(function(){ if(btn && btn.parentNode){ btn.removeAttribute('data-ok'); btn.textContent='حذف'; } },3000);
    return;
  }
  api('POST','/rest/v1/rpc/host_admin_delete',{p_pass:S.pass,p_id:id})
    .then(function(){ S.rows=(S.rows||[]).filter(function(r){return r.id!==id;}); render(); toast('اتحذف'); })
    .catch(function(){ toast('مش قادر يحذف'); });
}

function exportCsv(){
  var rows=S.rows||[];
  if(!rows.length){ toast('مفيش حاجة تتصدر'); return; }
  var lines=['الاسم,الواتساب,التطبيق,المحافظة,ملاحظة,التاريخ'];
  rows.forEach(function(r){
    lines.push([r.name,r.phone,r.app,r.governorate||'',r.note||'',(r.created_at||'').slice(0,10)].map(function(v){
      return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';
    }).join(','));
  });
  var text='\ufeff'+lines.join('\n');
  if(typeof Android!=='undefined' && Android.share){ Android.share('قايمة المضيفين', text); return; }
  var blob=new Blob([text],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='hosts-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1500);
  toast('نزل ملف القايمة');
}

function changePass(){
  var o=$('p-old').value, n=$('p-new').value, err=$('p-err');
  if(!o||!n){ err.textContent='اكتب كلمة السر الحالية والجديدة'; return; }
  if(n.length<6){ err.textContent='كلمة السر الجديدة ٦ حروف على الأقل'; return; }
  err.textContent='';
  api('POST','/rest/v1/rpc/host_admin_set_pass',{p_old:o,p_new:n})
    .then(function(){ S.pass=n; $('p-old').value=''; $('p-new').value=''; toast('اتغيرت ✓'); })
    .catch(function(e){ err.textContent=(e&&e.status===400)?'كلمة السر الحالية غلط':'مش قادر يحفظ'; });
}

Array.prototype.forEach.call(document.querySelectorAll('.nb'),function(b){
  b.addEventListener('click',function(){ S.tab=b.getAttribute('data-t'); render(); });
});

window.appBack=function(){
  if(S.tab!=='home'){ S.tab='home'; render(); return true; }
  return false;
};

render();
})();
