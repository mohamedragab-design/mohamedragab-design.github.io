(function(){
'use strict';
var SB='https://ggfszanqfmipjusvmyta.supabase.co';
var KEY='sb_publishable_e9vphZwluitGN0wxdQkEGQ_d9tN4Ikg';
var INVITE_BASE='https://mohamedragab-design.github.io/meet/?i=';
var OWNER_WA='201020183683';
var IS_APP=(typeof Android!=='undefined' && !!Android.http);

var COUNTRIES={
 arab:['مصر','السعودية','الإمارات','الكويت','قطر','البحرين','عُمان','الأردن','لبنان','سوريا','العراق','فلسطين','اليمن','ليبيا','تونس','الجزائر','المغرب','السودان','موريتانيا','الصومال'],
 europe:['ألمانيا','فرنسا','إيطاليا','إسبانيا','بريطانيا','هولندا','بلجيكا','السويد','النرويج','الدنمارك','فنلندا','النمسا','سويسرا','اليونان','البرتغال','أيرلندا','بولندا','رومانيا','التشيك','المجر','بلغاريا','صربيا','كرواتيا','أوكرانيا','روسيا','أخرى في أوروبا'],
 world:['أمريكا','كندا','أستراليا','تركيا','ماليزيا','إندونيسيا','الهند','باكستان','البرازيل','جنوب أفريقيا','أخرى']
};
var RNAME={arab:'مصر والعالم العربي',europe:'أوروبا',world:'باقي العالم'};
var REGIONS=['arab','europe','world'];

var S={tab:'browse',region:'arab',q:'',data:{},loading:false,pass:'',asub:'requests',reqs:[],profs:[],invs:[],feed:[],fsec:'all',frk:'all',fq:'',fseek:false,
  invite:null,joinOnly:false,pf:[],psec:'all',prk:'all',pfLoaded:false,photo:null,done:null,busy:false,sheet:null};

function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];});}
function toast(m){var t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on');},2600);}
function digits(s){return String(s||'').replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x660;}).replace(/[\u06F0-\u06F9]/g,function(c){return c.charCodeAt(0)-0x6F0;});}
function normPhone(p){var d=digits(p).replace(/[^0-9]/g,'');if(d.indexOf('00')===0)d=d.slice(2);if(d.indexOf('20')===0)return d;if(d.charAt(0)==='0')return '20'+d.slice(1);return d;}
function validPhone(p){var n=digits(p).replace(/[^0-9]/g,'').length;return n>=9&&n<=15;}
function waLink(p,text){return 'https://wa.me/'+normPhone(p)+(text?'?text='+encodeURIComponent(text):'');}
function openLink(u){if(IS_APP&&Android.open)Android.open(u);else window.open(u,'_blank');}
function fmt(ts){var d=new Date(ts);if(isNaN(d))return '';try{return d.toLocaleDateString('ar-EG',{day:'numeric',month:'short'});}catch(e){return d.toISOString().slice(0,10);}}

/* transport */
var seq=0,pend={};
function api(method,path,body){
  var url=SB+path;
  var hdr={apikey:KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'};
  if(IS_APP){
    return new Promise(function(res,rej){
      var id='r'+(++seq);
      var timer=setTimeout(function(){if(pend[id]){delete pend[id];rej(new Error('timeout'));}},45000);
      pend[id]={res:res,rej:rej,timer:timer};
      try{Android.http(id,method,url,JSON.stringify(hdr),body?JSON.stringify(body):'');}
      catch(e){clearTimeout(timer);delete pend[id];rej(e);}
    });
  }
  return fetch(url,{method:method,headers:hdr,body:body?JSON.stringify(body):undefined}).then(function(r){
    return r.text().then(function(t){var d=null;try{d=t?JSON.parse(t):null}catch(e){d=t}
      if(r.ok)return d;var e=new Error('http');e.status=r.status;e.data=d;throw e;});
  });
}
window.__httpResult=function(id,raw){
  var p=pend[id];if(!p)return;delete pend[id];clearTimeout(p.timer);
  var r;try{r=JSON.parse(raw);}catch(e){p.rej(new Error('net'));return;}
  if(r.error){p.rej(new Error('net'));return;}
  var data=null;if(r.body){try{data=JSON.parse(r.body);}catch(e){data=r.body;}}
  if(r.status>=200&&r.status<300)p.res(data);
  else{var e=new Error('http');e.status=r.status;e.data=data;p.rej(e);}
};
function rpc(name,args){return api('POST','/rest/v1/rpc/'+name,args||{});}
function errMsg(e){var m=(e&&e.data&&e.data.message)||'';return m;}

/* ---------- views ---------- */
function viewBrowse(){
  var tabs=REGIONS.map(function(r){return '<button data-act="region" data-id="'+r+'" class="'+(S.region===r?'on':'')+'">'+RNAME[r]+'</button>';}).join('');
  return '<div class="hero"><h1>تعارف بنية الجواز</h1><p>بروفايلات بنات سجّلوا بنفسهم وبموافقتهم. مفيش أرقام بتظهر لحد، ولو حد عجبك ابعت «طلب تواصل» وإدارة نصيب بتتواصل مع الطرفين.</p></div>'
   +'<div class="seg">'+tabs+'</div>'
   +'<div class="search"><input id="q" placeholder="ابحث بالاسم أو البلد..." value="'+esc(S.q)+'"></div>'
   +'<div id="grid">'+gridHtml()+'</div>';
}
function gridHtml(){
  var list=S.data[S.region];
  if(list===undefined)return '<div class="empty">بيحمّل...</div>';
  if(list===null)return '<div class="empty">مش قادر يوصل للسيرفر.<br><button class="link" data-act="reload">جرّب تاني</button></div>';
  var q=S.q.trim().toLowerCase();
  var l=q?list.filter(function(p){return (p.name+' '+p.country+' '+(p.bio||'')).toLowerCase().indexOf(q)>=0;}):list;
  if(!l.length)return '<div class="empty">لسه مفيش بروفايلات في القسم ده.</div>';
  return '<div class="grid">'+l.map(function(p){
    return '<div class="pc" data-act="open" data-id="'+esc(p.id)+'"><img class="ph" src="'+esc(p.photo)+'" alt="">'
     +'<div class="in"><div class="nm">'+esc(p.name)+' · '+esc(p.age)+'</div><div class="ct">'+esc(p.country)+'</div>'
     +(p.bio?'<div class="bi">'+esc(p.bio)+'</div>':'')+'</div></div>';
  }).join('')+'</div>';
}

function viewOpps(){
  var segS='<div class="seg" style="flex-wrap:wrap">'+SECS.filter(function(x){return x[0]!=='marriage';}).map(function(x){return '<button data-act="psec" data-id="'+x[0]+'" class="'+(S.psec===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>';
  var segR='<div class="seg">'+[['all','كل المناطق'],['arab','مصر والعرب'],['europe','أوروبا'],['world','العالم']].map(function(x){return '<button data-act="prk" data-id="'+x[0]+'" class="'+(S.prk===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>';
  return '<div class="hero"><h1>فرص وإعلانات</h1><p>إعلانات منشورة علنًا في قنوات تيليجرام عامة. كل إعلان بلينكه الأصلي، وأي أرقام فيه بتتخفّى. التقديم بيتم من الإعلان الأصلي نفسه.</p></div>'+segS+segR+'<div id="pitems">'+oppItems()+'</div>';
}
function oppItems(){
  if(!S.pfLoaded)return '<div class="empty">بيحمّل...</div>';
  if(S.pf===null)return '<div class="empty">مش قادر يوصل للسيرفر. <button class="link" data-act="preload">جرّب تاني</button></div>';
  var l=S.pf.filter(function(p){return (S.psec==='all'||p.section===S.psec)&&(S.prk==='all'||p.rk===S.prk);});
  if(!l.length)return '<div class="empty">مفيش إعلانات في القسم ده دلوقتي.</div>';
  return l.slice(0,60).map(function(p){
    return '<div class="row"><div class="top"><span class="nm">'+esc(p.source||'')+'</span><span class="st">'+esc((SECS.filter(function(x){return x[0]===p.section;})[0]||['','مجالات تانية'])[1])+'</span><span class="dt">'+fmt(p.at)+'</span></div>'
     +'<div class="ds">'+esc((p.body||'').slice(0,280))+((p.body||'').length>280?'...':'')+'</div>'
     +'<div class="btns"><button class="wa" data-act="popen" data-id="'+p.id+'">فتح الإعلان الأصلي</button></div></div>';
  }).join('');
}
function loadOpps(){
  rpc('meet_feed',{}).then(function(r){S.pf=r||[];S.pfLoaded=true;var e=$('pitems');if(e)e.innerHTML=oppItems();}).catch(function(){S.pf=null;S.pfLoaded=true;var e=$('pitems');if(e)e.innerHTML=oppItems();});
}
function viewReg(){
  if(S.done){
    return '<div class="card done"><div class="ck">✓</div><h3 style="margin:0 0 6px">شكرًا ليكي، وصل تسجيلك</h3>'
     +'<p class="p">بروفايلك هيظهر بعد ما الإدارة تراجعه. رقمك مش هيظهر لأي حد.</p>'
     +'<p class="p"><b>كود الحذف بتاعك، احتفظي بيه:</b><br>تقدري تمسحي بروفايلك فورًا في أي وقت بالكود ده. بيتعرض مرة واحدة بس.</p>'
     +'<div class="code">'+esc(S.done.replace(/(.{4})/g,'$1-').replace(/-$/,''))+'</div>'
     +'<button class="btn ghost" data-act="copycode">نسخ الكود</button>'
     +'<button class="btn" data-act="regagain" style="background:var(--soft);color:var(--rose2)">تمام</button></div>';
  }
  var lead=(S.invite||S.joinOnly)?'<div class="hero"><h1>أهلًا بيكي في نصيب</h1><p>سجّلي بياناتك في دقيقة. بروفايلك بيتعمل بس لما تسجّليه إنتي بنفسك، وإنتي اللي بتقرري كل حاجة.</p></div>':'';
  var all=[];REGIONS.forEach(function(r){COUNTRIES[r].forEach(function(c){all.push([c,r]);});});
  var opts=all.map(function(x){return '<option value="'+esc(x[0])+'|'+x[1]+'">'+esc(x[0])+'</option>';}).join('');
  var ph=S.photo?'<img src="'+S.photo+'" alt="">':'<img alt="" style="visibility:hidden">';
  return lead+'<div class="card"><div class="h2">سجّلي بياناتك</div>'
   +'<p class="p">التسجيل للبنات والسيدات اللي عندهم ١٨ سنة أو أكتر ونيّتهم جدّية. تقدري تكتبي اسمك الأول بس.</p>'
   +'<label>الاسم</label><input class="f" id="r-name" maxlength="40" placeholder="اسمك الأول">'
   +'<label>السن</label><input class="f" id="r-age" type="number" inputmode="numeric" min="18" max="80" placeholder="١٨ أو أكتر">'
   +'<label>البلد</label><select class="f" id="r-country">'+opts+'</select>'
   +'<label>صورتك</label><div class="photo-pick">'+ph+'<div style="flex:1"><button class="btn ghost" style="margin:0" data-act="pick">اختاري صورة</button><div class="fine" style="text-align:right">صورة واضحة ليكي إنتي بس.</div></div></div>'
   +'<input type="file" id="r-file" accept="image/*" style="display:none">'
   +'<label>نبذة قصيرة عنك</label><textarea class="f" id="r-bio" maxlength="300" placeholder="اكتبي سطرين عنك وعن اللي بتدوّري عليه"></textarea>'
   +'<label>رقم الواتساب</label><input class="f" id="r-wa" type="tel" inputmode="tel" placeholder="01xxxxxxxxx أو مع كود الدولة">'
   +'<div class="chk"><input type="checkbox" id="c1"><span>عندي ١٨ سنة أو أكتر.</span></div>'
   +'<div class="chk"><input type="checkbox" id="c2"><span>بسجّل بنفسي وبموافقتي، وموافقة إن صورتي واسمي وسني وبلدي ونبذتي تظهر في التطبيق.</span></div>'
   +'<div class="chk"><input type="checkbox" id="c3"><span>فاهمة إن رقمي بيوصل لإدارة نصيب بس، ومش بيظهر لأي حد، وإن مفيش تواصل بيتم من غير موافقتي.</span></div>'
   +'<div class="err" id="r-err"></div>'
   +'<button class="btn" id="r-send" data-act="register">سجّلي بروفايلي</button></div>'
   +'<div class="card"><div class="h2">حذف بروفايل</div><p class="p">عايزة تمسحي بروفايلك؟ اكتبي كود الحذف اللي اتعرضلك وقت التسجيل.</p>'
   +'<input class="f" id="d-code" style="direction:ltr" placeholder="xxxx-xxxx-xxxx-xxxx">'
   +'<div class="err" id="d-err"></div><button class="btn bad" data-act="delown">احذفي بروفايلي دلوقتي</button>'
   +'<button class="link" data-act="forgot">نسيتي الكود؟ كلّمي الإدارة على واتساب</button></div>';
}

function viewAdmin(){
  if(!S.pass){
    return '<div class="card"><div class="h2">الإدارة</div><p class="p">الصق لينك الإدارة هنا مرة واحدة بس. بعد كده الزرار بيفتح على طول من غير أي حاجة.</p>'
     +'<input class="f" id="atok" style="direction:ltr" placeholder="https://.../meet/#a=...">'
     +'<div class="err" id="atok-err"></div>'
     +'<button class="btn" data-act="atokin">دخول</button>'
     +'<p class="fine" style="text-align:right">لو مش معاك اللينك، خده من محمد.</p></div>';
  }
  var tabs=[['requests','طلبات التواصل ('+S.reqs.filter(function(r){return r.status==='pending';}).length+')'],['profiles','البروفايلات ('+S.profs.length+')'],['feed','الفيد ('+S.feed.length+')'],['invites','الدعوات'],['settings','الإعدادات']];
  var bar='<div class="abar">'+tabs.map(function(t){return '<button data-act="asub" data-id="'+t[0]+'" class="'+(S.asub===t[0]?'on':'')+'">'+t[1]+'</button>';}).join('')
    +'<button data-act="arefresh">تحديث</button><button data-act="alogout">خروج</button></div>';
  return bar+(S.asub==='requests'?adminReqs():S.asub==='profiles'?adminProfs():S.asub==='feed'?adminFeed():S.asub==='invites'?adminInv():adminSet());
}
function stLabel(s){return({pending:'قيد المراجعة',approved:'موافَق عليه',rejected:'مرفوض',active:'منشور',hidden:'مخفي'})[s]||s;}
function adminReqs(){
  if(!S.reqs.length)return '<div class="empty">مفيش طلبات تواصل لسه.</div>';
  return S.reqs.map(function(r){
    return '<div class="row"><div class="top"><span class="nm">'+esc(r.req_name)+'</span><span class="st '+r.status+'">'+stLabel(r.status)+'</span><span class="dt">'+fmt(r.created_at)+'</span></div>'
     +'<div class="num">طالب: '+esc(r.req_wa)+'</div>'
     +(r.msg?'<div class="ds">«'+esc(r.msg)+'»</div>':'')
     +'<div class="ds">على بروفايل: <b>'+esc(r.p_name)+'</b> · '+esc(r.p_age)+' · '+esc(r.p_country)+'</div><div class="num">البنت: '+esc(r.p_wa)+'</div>'
     +'<div class="btns"><button class="wa" data-act="wagirl" data-id="'+r.id+'">واتساب للبنت</button><button class="wa" data-act="waman" data-id="'+r.id+'">واتساب للطالب</button></div>'
     +'<div class="btns"><button data-act="rq" data-id="'+r.id+'" data-v="approved">موافقة</button><button data-act="rq" data-id="'+r.id+'" data-v="rejected">رفض</button><button class="del" data-act="rqdel" data-id="'+r.id+'">حذف</button></div></div>';
  }).join('');
}
function adminProfs(){
  if(!S.profs.length)return '<div class="empty">مفيش بروفايلات لسه.</div>';
  return S.profs.map(function(p){
    var rs=(p.reasons&&p.reasons.length)?'<div class="ds" style="color:var(--bad)">بلاغات: '+p.reasons.map(esc).join(' · ')+'</div>':'';
    return '<div class="row"><div class="pic"><img src="'+esc(p.photo)+'" alt=""><div style="flex:1"><div class="top"><span class="nm">'+esc(p.name)+' · '+esc(p.age)+'</span><span class="st '+p.status+'">'+stLabel(p.status)+'</span></div>'
     +'<div class="ds">'+esc(p.country)+' · '+esc(RNAME[p.region]||'')+'</div><div class="num">'+esc(p.wa)+'</div>'
     +'<div class="ds">المصدر: '+esc(p.source||'تسجيل مباشر')+(p.reports?' · بلاغات: '+p.reports:'')+'</div></div></div>'
     +(p.bio?'<div class="ds">'+esc(p.bio)+'</div>':'')+rs
     +'<div class="btns"><button data-act="ps" data-id="'+p.id+'" data-v="active">نشر</button><button data-act="ps" data-id="'+p.id+'" data-v="hidden">إخفاء</button><button class="wa" data-act="wap" data-id="'+p.id+'">واتساب</button><button class="del" data-act="pdel" data-id="'+p.id+'">حذف</button></div></div>';
  }).join('');
}
var SECS=[['all','الكل'],['dance','رقص'],['live','لايف'],['jobs','شغل'],['marriage','جواز'],['other','مجالات تانية']];
function feedList(){
  var q=S.fq.trim().toLowerCase();
  return S.feed.filter(function(p){return (S.fsec==='all'||p.section===S.fsec)&&(S.frk==='all'||p.rk===S.frk)&&(!S.fseek||p.seeker)&&(!q||((p.body||'')+' '+(p.source||'')).toLowerCase().indexOf(q)>=0);});
}
function feedItems(){
  var l=feedList();if(!l.length)return '<div class="empty">مفيش بوستات بالفلتر ده.</div>';
  return l.slice(0,80).map(function(p){
    return '<div class="row"><div class="top"><span class="nm">'+esc(p.source||'')+'</span><span class="st">'+esc((SECS.filter(function(x){return x[0]===p.section;})[0]||['','مجالات تانية'])[1])+'</span><span class="st">'+esc(RNAME[p.rk]||'')+'</span>'+(p.seeker?'<span class="st active">باحثة عن عمل</span>':'')+'<span class="dt">'+fmt(p.at)+'</span></div>'
     +'<div class="ds">'+esc((p.body||'').slice(0,320))+((p.body||'').length>320?'...':'')+'</div>'
     +'<div class="btns"><button class="wa" data-act="fopen" data-id="'+p.id+'">فتح البوست الأصلي</button></div></div>';
  }).join('');
}
function adminFeed(){
  var segS='<div class="seg" style="flex-wrap:wrap">'+SECS.map(function(x){return '<button data-act="fsec" data-id="'+x[0]+'" class="'+(S.fsec===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>';
  var segR='<div class="seg">'+[['all','كل المناطق'],['arab','مصر والعرب'],['europe','أوروبا'],['world','العالم']].map(function(x){return '<button data-act="frk" data-id="'+x[0]+'" class="'+(S.frk===x[0]?'on':'')+'">'+x[1]+'</button>';}).join('')+'</div>';
  return '<div class="fine" style="text-align:right;margin:0 0 6px">بوستات منشورة علنًا في قنوات تيليجرام عامة. كل بوست بلينكه الأصلي، ومفيش أي أرقام بتتجمع لوحدها.</div>'+segS+segR
   +'<div class="search"><input id="fq" placeholder="ابحث في البوستات..." value="'+esc(S.fq)+'"></div>'
   +'<div class="abar"><button data-act="fseek" class="'+(S.fseek?'on':'')+'">باحثات عن عمل فقط</button><span class="st">'+feedList().length+' بوست</span></div>'
   +'<div id="fitems">'+feedItems()+'</div>';
}
function adminInv(){
  var sent=S.invs.length,reg=0,opens=0;S.invs.forEach(function(i){reg+=i.registered;opens+=i.opens;});
  var out='<div class="card"><div class="h2">إنشاء دعوة</div><p class="p">لينك لكل بنت (اكتب اسمها أو رقمها عشان تتابعها)، أو لينك عام واحد.</p>'
   +'<input class="f" id="i-label" placeholder="اسمها / رقمها (اختياري للينك العام)">'
   +'<div class="btns" style="display:flex;gap:6px"><button class="btn" style="margin-top:10px" data-act="mkinv" data-v="single">لينك لبنت</button><button class="btn ghost" style="margin-top:10px" data-act="mkinv" data-v="general">لينك عام</button></div></div>'
   +'<div class="abar"><span class="st">دعوات: '+sent+'</span><span class="st">فتحوا اللينك: '+opens+'</span><span class="st active">سجّلوا: '+reg+'</span></div>';
  if(!S.invs.length)return out+'<div class="empty">لسه مفيش دعوات.</div>';
  return out+S.invs.map(function(i){
    var num=(String(i.label||'').match(/[0-9\u0660-\u0669+][0-9\u0660-\u0669 \-+]{7,}/)||[''])[0];
    return '<div class="row"><div class="top"><span class="nm">'+esc(i.kind==='general'?('لينك عام'+(i.label?' · '+i.label:'')):(i.label||'دعوة'))+'</span>'
     +'<span class="st '+(i.registered?'active':'')+'">'+(i.registered?'سجّلت':(i.kind==='general'?'مفتوح':'لسه ما سجّلتش'))+'</span><span class="dt">'+fmt(i.created_at)+'</span></div>'
     +'<div class="ds">فتح اللينك: '+i.opens+' · تسجيلات: '+i.registered+'</div><div class="num">'+esc(INVITE_BASE+i.code)+'</div>'
     +'<div class="btns"><button data-act="icopy" data-id="'+i.id+'">نسخ/مشاركة</button>'+(num?'<button class="wa" data-act="iwa" data-id="'+i.id+'">إرسال واتساب</button>':'')+'<button class="del" data-act="idel" data-id="'+i.id+'">حذف</button></div></div>';
  }).join('');
}
function adminSet(){
  var l=S.newLink?'<div class="code" style="font-size:12px;word-break:break-all;direction:ltr">'+esc(S.newLink)+'</div><button class="btn ghost" data-act="copylink">نسخ / مشاركة اللينك الجديد</button><div class="fine">اللينك القديم اتقفل. احفظ ده في مكان آمن.</div>':'';
  return '<div class="card"><div class="h2">لينك الإدارة</div><p class="p">لو حسيت إن اللينك اتسرّب، اعمل لينك جديد. القديم بيتقفل فورًا.</p>'+l
   +'<button class="btn bad" data-act="newlink">إنشاء لينك إدارة جديد</button>'
   +'<button class="btn ghost" data-act="alogout">خروج ومسح اللينك من الجهاز</button></div>';
}

/* ---------- sheets ---------- */
function closeSheet(){S.sheet=null;$('sheet').classList.remove('on');$('sheet').innerHTML='';}
function showSheet(html){var s=$('sheet');s.innerHTML='<div class="box"><button class="x" data-act="close">✕</button>'+html+'</div>';s.classList.add('on');}
function findProf(id){var l=S.data[S.region]||[];for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function sheetProfile(p){
  S.sheet={t:'p',id:p.id};
  showSheet('<img class="big" src="'+esc(p.photo)+'" alt=""><div class="h2">'+esc(p.name)+' · '+esc(p.age)+'</div>'
   +'<div style="margin-bottom:8px"><span class="tag">'+esc(p.country)+'</span></div>'
   +(p.bio?'<p class="p" style="font-size:14.5px">'+esc(p.bio)+'</p>':'')
   +'<button class="btn" data-act="reqform" data-id="'+esc(p.id)+'">طلب تواصل</button>'
   +'<button class="link" data-act="repform" data-id="'+esc(p.id)+'">إبلاغ عن البروفايل</button>'
   +'<div class="fine">مفيش رقم بيظهر. الإدارة بتتواصل مع الطرفين وبتتأكد من موافقتها قبل أي تواصل.</div>');
}
function sheetReq(id){
  S.sheet={t:'r',id:id};
  showSheet('<div class="h2">طلب تواصل</div><p class="p">اكتب اسمك ورقمك. الإدارة بس هي اللي هتشوفهم، وهتسأل البنت وبعدين ترجعلك.</p>'
   +'<label>اسمك</label><input class="f" id="q-name" maxlength="40"><label>رقم الواتساب</label><input class="f" id="q-wa" type="tel" inputmode="tel" placeholder="01xxxxxxxxx أو مع كود الدولة">'
   +'<label>رسالة قصيرة (اختياري)</label><textarea class="f" id="q-msg" maxlength="300" placeholder="عرّف بنفسك بجدّية واحترام"></textarea>'
   +'<div class="chk"><input type="checkbox" id="q-c"><span>عمري ١٨ سنة أو أكتر، وموافق إن الإدارة تشوف رقمي وتتواصل معايا.</span></div>'
   +'<div class="err" id="q-err"></div><button class="btn" data-act="sendreq" data-id="'+esc(id)+'">ابعت الطلب</button>');
}
function sheetRep(id){
  S.sheet={t:'rep',id:id};
  showSheet('<div class="h2">إبلاغ عن بروفايل</div><label>السبب</label><select class="f" id="rp-r"><option>صورة مش مناسبة</option><option>البروفايل مش حقيقي أو منتحل</option><option>شخص أقل من ١٨ سنة</option><option>محتوى مسيء</option><option>تحرش أو إزعاج</option><option>سبب تاني</option></select>'
   +'<button class="btn" data-act="sendrep" data-id="'+esc(id)+'">إرسال البلاغ</button><div class="fine">البلاغات بتتراجع، والبروفايل بيتخبّي تلقائي بعد عدة بلاغات.</div>');
}

/* ---------- render ---------- */
function render(){
  document.body.className=(S.invite||S.joinOnly)&&!IS_APP?'invite':'';
  var v=$('view');
  v.innerHTML=S.tab==='browse'?viewBrowse():S.tab==='opps'?viewOpps():S.tab==='reg'?viewReg():viewAdmin();
  Array.prototype.forEach.call(document.querySelectorAll('.nb'),function(b){b.classList.toggle('on',b.getAttribute('data-t')===S.tab);});
  if(S.tab==='browse'){
    var q=$('q');if(q)q.addEventListener('input',function(){S.q=q.value;$('grid').innerHTML=gridHtml();});
    if(S.data[S.region]===undefined)loadRegion(S.region);
  }
  var fq=$('fq');if(fq)fq.addEventListener('input',function(){S.fq=fq.value;$('fitems').innerHTML=feedItems();});
  if(S.tab==='opps'&&!S.pfLoaded)loadOpps();
  if(S.tab==='reg'){var f=$('r-file');if(f)f.addEventListener('change',onFile);}
  }
function loadRegion(r,force){
  if(force)delete S.data[r];
  rpc('meet_list',{p_region:r}).then(function(rows){S.data[r]=rows||[];if(S.tab==='browse'&&S.region===r)$('grid')&&($('grid').innerHTML=gridHtml());})
   .catch(function(){S.data[r]=null;if(S.tab==='browse'&&S.region===r)$('grid')&&($('grid').innerHTML=gridHtml());});
}

/* ---------- photo ---------- */
function onFile(){
  var f=$('r-file').files&&$('r-file').files[0];if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var img=new Image();
    img.onload=function(){
      var max=520,w=img.width,h=img.height,k=Math.min(1,max/Math.max(w,h));
      var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
      var ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
      var q=0.75,d=c.toDataURL('image/jpeg',q);
      while(d.length>200000&&q>0.4){q-=0.1;d=c.toDataURL('image/jpeg',q);}
      keepForm();S.photo=d;rebuildReg();
    };
    img.onerror=function(){toast('الصورة مش مقروءة، جرّبي صورة تانية');};
    img.src=rd.result;
  };
  rd.readAsDataURL(f);
}
var FORM={};
function keepForm(){['r-name','r-age','r-country','r-bio','r-wa'].forEach(function(i){var e=$(i);if(e)FORM[i]=e.value;});['c1','c2','c3'].forEach(function(i){var e=$(i);if(e)FORM[i]=e.checked;});}
function rebuildReg(){
  render();
  ['r-name','r-age','r-country','r-bio','r-wa'].forEach(function(i){var e=$(i);if(e&&FORM[i]!=null)e.value=FORM[i];});
  ['c1','c2','c3'].forEach(function(i){var e=$(i);if(e&&FORM[i])e.checked=true;});
}

/* ---------- actions ---------- */
function act(a,el){
  var id=el&&el.getAttribute('data-id'),v=el&&el.getAttribute('data-v');
  switch(a){
  case 'region':S.region=id;S.q='';render();break;
  case 'reload':loadRegion(S.region,true);render();break;
  case 'open':var p=findProf(id);if(p)sheetProfile(p);break;
  case 'close':closeSheet();break;
  case 'reqform':sheetReq(id);break;
  case 'repform':sheetRep(id);break;
  case 'sendreq':doReq(id,el);break;
  case 'sendrep':
    el.disabled=true;
    rpc('meet_report',{p_profile:id,p_reason:$('rp-r').value}).then(function(){closeSheet();toast('وصل البلاغ، شكرًا');}).catch(function(){el.disabled=false;toast('مش قادر يبعت، جرّب تاني');});break;
  case 'pick':
    if(IS_APP||true){var f=$('r-file');if(f)f.click();}break;
  case 'register':doRegister(el);break;
  case 'copycode':copyText(S.done||'');toast('اتنسخ');break;
  case 'regagain':S.done=null;S.photo=null;FORM={};if(S.invite&&!IS_APP){S.tab='reg';}render();break;
  case 'delown':doDelOwn(el);break;
  case 'forgot':openLink(waLink(OWNER_WA,'السلام عليكم، عايزة أحذف بروفايلي من نصيب. الاسم: '));break;
    case 'alogout':confirmBtn(el,function(){setTok('');S.pass='';S.reqs=[];S.profs=[];S.invs=[];S.newLink=null;S.tab='browse';render();toast('اتمسح اللينك من الجهاز');});break;
  case 'atokin':{var el=$('atok'),v=el?el.value:'',mm=/[A-Za-z0-9]{20,}/g,m2=(v.match(mm)||[]).pop()||'';
    if(!m2){var er=$('atok-err');if(er)er.textContent='اللينك مش مظبوط';break;}enterAdmin(m2);break;}
  case 'psec':S.psec=id;render();break;
  case 'prk':S.prk=id;render();break;
  case 'preload':S.pfLoaded=false;render();break;
  case 'popen':{var pp2=byId(S.pf||[],parseInt(id,10))||(S.pf||[]).filter(function(x){return String(x.id)===id;})[0];if(pp2&&/^https:\/\/t\.me\//.test(pp2.url||''))openLink(pp2.url);break;}
  case 'fsec':S.fsec=id;render();break;
  case 'frk':S.frk=id;render();break;
  case 'fseek':S.fseek=!S.fseek;render();break;
  case 'fopen':{var fp=byId(S.feed,id);if(fp&&/^https:\/\/t\.me\//.test(fp.url||''))openLink(fp.url);break;}
  case 'newlink':confirmBtn(el,newLink);break;
  case 'copylink':if(IS_APP&&Android.share)Android.share('لينك الإدارة',S.newLink);else{copyText(S.newLink);toast('اتنسخ');}break;
  case 'arefresh':loadAdmin(true);break;
  case 'asub':S.asub=id;render();break;
  case 'rq':adm('meet_admin_decide',{p_id:id,p_status:v},function(){S.reqs.forEach(function(r){if(r.id===id)r.status=v;});render();toast('تم');});break;
  case 'rqdel':confirmBtn(el,function(){adm('meet_admin_delete_request',{p_id:id},function(){S.reqs=S.reqs.filter(function(r){return r.id!==id;});render();});});break;
  case 'ps':adm('meet_admin_set_profile',{p_id:id,p_status:v},function(){S.profs.forEach(function(r){if(r.id===id){r.status=v;if(v==='active'){r.reports=0;r.reasons=[];}}});render();toast('تم');});break;
  case 'pdel':confirmBtn(el,function(){adm('meet_admin_delete',{p_id:id},function(){S.profs=S.profs.filter(function(r){return r.id!==id;});render();toast('اتحذف');});});break;
  case 'wap':var pp=byId(S.profs,id);if(pp)openLink(waLink(pp.wa,'أهلاً '+pp.name+'، معاكي محمد من تطبيق نصيب.'));break;
  case 'wagirl':var r1=byId(S.reqs,id);if(r1)openLink(waLink(r1.p_wa,'أهلاً '+r1.p_name+'، معاكي محمد من تطبيق نصيب. فيه شخص اسمه '+r1.req_name+' طلب يتواصل معاكي. تحبي أعرّفك عليه؟ لو لأ مفيش أي مشكلة ومش هيوصله أي حاجة عنك.'));break;
  case 'waman':var r2=byId(S.reqs,id);if(r2)openLink(waLink(r2.req_wa,'أهلاً '+r2.req_name+'، معاك محمد من تطبيق نصيب بخصوص طلب التواصل مع '+r2.p_name+'. هتأكد من رأيها وأرجعلك.'));break;
  case 'mkinv':{var lb=$('i-label').value;if(v==='single'&&!lb.trim()){toast('اكتب اسمها أو رقمها الأول');break;}
    adm('meet_admin_create_invite',{p_label:lb,p_kind:v},function(res){loadAdmin(true,function(){var url=INVITE_BASE+res.code;copyText(url);toast('اتعمل ✓ واتنسخ');});});break;}
  case 'icopy':var i1=byId(S.invs,id);if(i1){var u=INVITE_BASE+i1.code;if(IS_APP&&Android.share)Android.share('دعوة نصيب',inviteText(u));else{copyText(u);toast('اتنسخ');}}break;
  case 'iwa':var i2=byId(S.invs,id);if(i2){var n=(String(i2.label).match(/[0-9\u0660-\u0669+][0-9\u0660-\u0669 \-+]{7,}/)||[''])[0];openLink(waLink(n,inviteText(INVITE_BASE+i2.code)));}break;
  case 'idel':confirmBtn(el,function(){adm('meet_admin_delete_invite',{p_id:id},function(){S.invs=S.invs.filter(function(r){return r.id!==id;});render();});});break;
    }
}
function inviteText(u){return 'أهلاً، أنا محمد. ده لينك تسجيل سريع في تطبيق نصيب للتعارف الجدّي. التسجيل بإرادتك ومن غير ما أي رقم يظهر لحد: '+u;}
function byId(l,id){for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function confirmBtn(el,fn){
  if(el.getAttribute('data-ok')!=='1'){var t=el.textContent;el.setAttribute('data-ok','1');el.textContent='متأكد؟';setTimeout(function(){if(el.parentNode){el.removeAttribute('data-ok');el.textContent=t;}},3000);return;}
  fn();
}
function copyText(t){
  if(IS_APP&&Android.copy){Android.copy(t);return;}
  try{navigator.clipboard.writeText(t);}catch(e){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(x){}a.remove();}
}
function adm(fn,args,ok){
  args.p_pass=S.pass;
  rpc(fn,args).then(ok).catch(function(e){if(e&&e.status===400&&/bad password/.test(errMsg(e))){S.pass='';render();toast('كلمة السر اتغيرت');}else toast('حصل خطأ، جرّب تاني');});
}
function doRegister(btn){
  if(S.busy)return;
  var err=$('r-err');
  var name=$('r-name').value.trim(),age=parseInt(digits($('r-age').value),10),cv=$('r-country').value.split('|'),bio=$('r-bio').value.trim(),wa=$('r-wa').value.trim();
  if(name.length<2){err.textContent='اكتبي اسمك';return;}
  if(!(age>=18)){err.textContent='التسجيل لسن ١٨ سنة أو أكتر';return;}
  if(age>80){err.textContent='السن مش مظبوط';return;}
  if(!S.photo){err.textContent='اختاري صورتك';return;}
  if(!validPhone(wa)){err.textContent='رقم الواتساب مش مظبوط';return;}
  if(!($('c1').checked&&$('c2').checked&&$('c3').checked)){err.textContent='لازم توافقي على الإقرارات التلاتة';return;}
  err.textContent='';S.busy=true;btn.disabled=true;btn.textContent='بيتسجّل...';
  rpc('meet_register',{p_name:name,p_age:age,p_country:cv[0],p_region:cv[1],p_bio:bio,p_photo:S.photo,p_wa:digits(wa).replace(/\s/g,''),p_consent:true,p_invite:S.invite})
   .then(function(r){S.busy=false;S.done=r.code;S.photo=null;FORM={};render();})
   .catch(function(e){S.busy=false;btn.disabled=false;btn.textContent='سجّلي بروفايلي';var m=errMsg(e);
     err.textContent=/dup/.test(m)?'الرقم ده مسجّل قبل كده.':'مش قادر يسجّل دلوقتي. جرّبي تاني بعد شوية.';});
}
function doDelOwn(btn){
  var c=$('d-code').value.trim(),err=$('d-err');
  if(c.replace(/[^0-9a-fA-F]/g,'').length<16){err.textContent='اكتبي الكود كامل';return;}
  confirmBtn(btn,function(){
    rpc('meet_delete_own',{p_code:c}).then(function(ok){if(ok){err.style.color='var(--ok)';err.textContent='اتمسح بروفايلك نهائيًا.';$('d-code').value='';S.data={};}else{err.style.color='';err.textContent='الكود مش صح.';}})
     .catch(function(){err.textContent='مش قادر يوصل للسيرفر.';});
  });
}
function doReq(id,btn){
  var n=$('q-name').value.trim(),w=$('q-wa').value.trim(),m=$('q-msg').value.trim(),err=$('q-err');
  if(n.length<2){err.textContent='اكتب اسمك';return;}
  if(!validPhone(w)){err.textContent='رقم الواتساب مش مظبوط';return;}
  if(!$('q-c').checked){err.textContent='لازم توافق على الإقرار';return;}
  btn.disabled=true;btn.textContent='بيبعت...';
  rpc('meet_request',{p_profile:id,p_name:n,p_wa:digits(w).replace(/\s/g,''),p_msg:m}).then(function(){closeSheet();toast('وصل طلبك. الإدارة هتتواصل معاك');})
   .catch(function(e){btn.disabled=false;btn.textContent='ابعت الطلب';var x=errMsg(e);err.textContent=/dup/.test(x)?'بعتّ طلب قبل كده لنفس البروفايل.':/limit/.test(x)?'عندك طلبات كتير مستنية.':'مش قادر يبعت، جرّب تاني.';});
}
function setTok(t){try{if(t)localStorage.setItem('adm',t);else localStorage.removeItem('adm');}catch(e){}}
function genTok(){var a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',o='',r=new Uint8Array(48);(window.crypto||window.msCrypto).getRandomValues(r);for(var i=0;i<48;i++)o+=a.charAt(r[i]%a.length);return o;}
function newLink(){
  var t=genTok();
  rpc('host_admin_set_pass',{p_old:S.pass,p_new:t}).then(function(){S.pass=t;setTok(t);S.newLink=location.origin+location.pathname+'#a='+t;render();toast('اتعمل لينك جديد');})
   .catch(function(){toast('مش قادر، جرّب تاني');});
}
function enterAdmin(t){
  S.pass=t;
  loadAdmin(false,function(){setTok(t);S.tab='admin';render();},function(e){if(e&&e.status===400){setTok('');S.pass='';toast('لينك الإدارة مش شغال');}else{S.pass=t;toast('مش قادر يوصل للسيرفر');}render();});
}
window.__setAdmin=function(t){if(t&&/^[A-Za-z0-9]{20,}$/.test(t))enterAdmin(t);};
function loadAdmin(toastOn,done,fail){
  Promise.all([rpc('meet_admin_requests',{p_pass:S.pass}),rpc('meet_admin_profiles',{p_pass:S.pass}),rpc('meet_admin_invites',{p_pass:S.pass}),rpc('meet_admin_feed',{p_pass:S.pass})])
   .then(function(r){S.reqs=r[0]||[];S.profs=r[1]||[];S.invs=r[2]||[];S.feed=r[3]||[];render();if(toastOn)toast('اتحدّث');if(done)done();})
   .catch(function(e){if(fail)fail(e);else toast('مش قادر يحدّث');});
}
/* ---------- boot ---------- */
document.addEventListener('click',function(e){
  var t=e.target;while(t&&t!==document&&!(t.getAttribute&&t.getAttribute('data-act')))t=t.parentNode;
  if(!t||t===document)return;
  if(t.getAttribute('data-act')==='pick'){act('pick',t);return;}
  act(t.getAttribute('data-act'),t);
});
document.addEventListener('click',function(e){if(e.target&&e.target.id==='sheet')closeSheet();});
Array.prototype.forEach.call(document.querySelectorAll('.nb'),function(b){b.addEventListener('click',function(){S.tab=b.getAttribute('data-t');closeSheet();render();});});
window.appBack=function(){if(S.sheet){closeSheet();return true;}if(S.tab!=='browse'){S.tab='browse';render();return true;}return false;};

function gate(){
  var ok=false;try{ok=localStorage.getItem('ok18')==='1';}catch(e){}
  if(ok||((S.invite||/[?&]join=1/.test(location.search||''))&&!IS_APP))return;
  var g=document.createElement('div');g.className='gate';
  g.innerHTML='<div class="card"><div class="h2">أهلًا بيك في نصيب</div><p class="p">التطبيق ده للكبار فقط (١٨ سنة أو أكتر) وللتعارف بنية الجواز بس.</p><button class="btn" id="g-ok">أنا ١٨ سنة أو أكتر</button><button class="link" id="g-no">لأ</button></div>';
  document.body.appendChild(g);
  $('g-ok').onclick=function(){try{localStorage.setItem('ok18','1');}catch(e){}g.remove();};
  $('g-no').onclick=function(){if(IS_APP&&Android.toast)Android.toast('التطبيق للكبار فقط');window.location.href='about:blank';};
}
(function init(){
  var m=/[?&]i=([0-9a-f]{6,20})/i.exec(location.search||'');
  var jm=/[?&]join=1/.test(location.search||'');if(jm&&!m){S.joinOnly=true;S.tab='reg';}
  if(m){S.invite=m[1].toLowerCase();S.tab='reg';
    var k='inv_'+S.invite;var seen=false;try{seen=sessionStorage.getItem(k)==='1';sessionStorage.setItem(k,'1');}catch(e){}
    if(!seen)rpc('meet_invite_open',{p_code:S.invite}).catch(function(){});
  }
  var tok=null;
  var hm=/[#&]a=([A-Za-z0-9]{20,})/.exec(location.hash||'');
  if(hm){tok=hm[1];try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
  else{try{tok=localStorage.getItem('adm');}catch(e){}
    var mt=document.querySelector('meta[name=adm]');if(mt&&/^[A-Za-z0-9]{20,}$/.test(mt.content||''))tok=mt.content;}
  if(!tok)gate();render();setTok(tok||'');
  if(tok)enterAdmin(tok);
})();
})();
