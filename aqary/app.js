const SB='https://ggfszanqfmipjusvmyta.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdnZnN6YW5xZm1pcGp1c3ZteXRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4MTU0MDgsImV4cCI6MjExMTM5MTQwOH0.KJvtgsiUBLtQkewJE3gTS2PD2iYo473RK6tjRLDPm2g';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO='<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F46E5"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(#lg)"/><path d="M30 90 60 28l30 62h-13L60 54 43 90z" fill="#fff"/><path d="M47 76h26" stroke="#DDD6FE" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="40" r="4" fill="#E3B15C"/>';

const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
apartment:I('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>'),
villa:I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'),
land:I('<path d="M3 17 9 7l5 6 3-4 4 8z"/><path d="M3 21h18"/>'),
shop:I('<path d="M4 9 5.5 4h13L20 9"/><path d="M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3"/><path d="M5 12v8h14v-8M10 20v-4h4v4"/>'),
office:I('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>'),
chalet:I('<path d="M3 20 12 5l9 15z"/><path d="M9 20v-5h6v5M2 20h20"/>'),
other:I('<circle cx="12" cy="12" r="8"/>'),
bed:I('<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>'),
bath:I('<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/>'),
area:I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
pin:I('<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
plus:I('<path d="M12 5v14M5 12h14"/>'),
back:I('<path d="M15 5l-7 7 7 7"/>'),
wa:I('<path d="M4 20l1.3-4.2A8 8 0 1 1 8.3 18.8z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>'),
globe:I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
user:I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>'),
handshake:I('<path d="M3 11l4-4 4 2 3-2 4 3 3 1M3 11l5 6a2 2 0 0 0 3 0l1-1M21 11l-6 7a2 2 0 0 1-3 0"/>')};
const sz=(k,n)=>IC[k].replace('<svg',`<svg width="${n}" height="${n}" style="vertical-align:-3px"`);
const GOV=[['cairo','القاهرة','Cairo'],['giza','الجيزة','Giza'],['alex','الإسكندرية','Alexandria'],['qalyubia','القليوبية','Qalyubia'],['sharqia','الشرقية','Sharqia'],['dakahlia','الدقهلية','Dakahlia'],['gharbia','الغربية','Gharbia'],['monufia','المنوفية','Monufia'],['beheira','البحيرة','Beheira'],['kafr','كفر الشيخ','Kafr El Sheikh'],['damietta','دمياط','Damietta'],['portsaid','بورسعيد','Port Said'],['ismailia','الإسماعيلية','Ismailia'],['suez','السويس','Suez'],['northsinai','شمال سيناء','North Sinai'],['southsinai','جنوب سيناء (شرم الشيخ)','South Sinai (Sharm)'],['redsea','البحر الأحمر (الغردقة)','Red Sea (Hurghada)'],['matrouh','مطروح (الساحل الشمالي)','Matrouh (North Coast)'],['fayoum','الفيوم','Fayoum'],['beni','بني سويف','Beni Suef'],['minya','المنيا','Minya'],['asyut','أسيوط','Asyut'],['sohag','سوهاج','Sohag'],['qena','قنا','Qena'],['luxor','الأقصر','Luxor'],['aswan','أسوان','Aswan'],['wadi','الوادي الجديد','New Valley'],['newcapital','العاصمة الإدارية','New Capital']];
const CTRY=[['SA','السعودية','Saudi Arabia','SAR'],['AE','الإمارات','UAE','AED'],['KW','الكويت','Kuwait','KWD'],['QA','قطر','Qatar','QAR'],['BH','البحرين','Bahrain','BHD'],['OM','عُمان','Oman','OMR'],['JO','الأردن','Jordan','JOD'],['LB','لبنان','Lebanon','USD'],['IQ','العراق','Iraq','USD'],['LY','ليبيا','Libya','USD'],['TN','تونس','Tunisia','TND'],['MA','المغرب','Morocco','MAD'],['DZ','الجزائر','Algeria','DZD'],['TR','تركيا','Turkey','USD'],['CY','قبرص','Cyprus','EUR'],['GR','اليونان','Greece','EUR'],['GB','بريطانيا','United Kingdom','GBP'],['DE','ألمانيا','Germany','EUR'],['FR','فرنسا','France','EUR'],['ES','إسبانيا','Spain','EUR'],['IT','إيطاليا','Italy','EUR'],['PT','البرتغال','Portugal','EUR'],['NL','هولندا','Netherlands','EUR'],['US','أمريكا','United States','USD'],['CA','كندا','Canada','CAD'],['MX','المكسيك','Mexico','USD'],['BR','البرازيل','Brazil','USD'],['AU','أستراليا','Australia','AUD'],['IN','الهند','India','INR'],['CN','الصين','China','USD'],['MY','ماليزيا','Malaysia','USD'],['TH','تايلاند','Thailand','USD'],['ID','إندونيسيا','Indonesia','USD'],['ZA','جنوب أفريقيا','South Africa','USD'],['MV','المالديف','Maldives','USD']];
const TYPES=[['apartment','شقة','Apartment'],['villa','فيلا','Villa'],['land','أرض','Land'],['shop','محل','Shop'],['office','مكتب','Office'],['chalet','شاليه','Chalet']];
const PURP=[['sale','بيع','For sale'],['rent','إيجار','For rent'],['wanted','مطلوب','Wanted']];
const TX={ar:{tag:'عقارات من كل العالم',h1:'اعثر على مكانك في العالم',hp:'عقارات في مصر وكل الدول، مباشرة من أصحابها.',eg:'مصر',egs:'كل المحافظات',wd:'العالم',wds:'كل الدول',gov:'المحافظة',country:'الدولة',type:'نوع العقار',all:'الكل',new:'الأحدث',lo:'الأقل سعراً',hi:'الأعلى سعراً',results:'العقارات',none:'مفيش إعلانات مطابقة للفلتر ده',none2:'جرّب تشيل فلتر أو تنشر إعلانك',post:'أضف إعلان',more:'عرض المزيد',loading:'جاري التحميل…',beds:'غرف',baths:'حمامات',m2:'م²',month:'/شهر',wa:'تواصل واتساب',deal:'اتفقنا',dealt:'سجّل الاتفاق',dealp:'اتفقتوا؟ سجّل التفاصيل هنا. النسب تقديرية للتوضيح، ومفيش أي تحصيل في النسخة التجريبية.',role:'أنت',buyer:'مشتري / مستأجر',seller:'بائع / مؤجّر',yname:'الاسم',ywa:'واتساب (بكود الدولة)',agp:'السعر المتفق عليه',note:'ملاحظة (اختياري)',comm:'العمولة التقديرية',send:'إرسال الطلب',sent:'وصل طلبك. ده تسجيل تجريبي — مفيش تحصيل ومفيش التزام دفع.',desc:'الوصف',by:'المعلن',demo:'إعلان تجريبي',login:'دخول',signup:'حساب جديد',pw:'كلمة السر',phone:'رقم الموبايل',authp:'سجّل حسابك عشان تنشر وتسجّل الاتفاقيات.',logout:'خروج',mine:'إعلاناتي',del:'مسح',title:'عنوان الإعلان',price:'السعر',cur:'العملة',areaf:'المساحة (م²)',areat:'المنطقة / الحي',images:'الصور (لحد 6)',pub:'انشر الإعلان',pubd:'تم النشر ✓',need:'كمّل البيانات الأساسية',err:'حصل خطأ، جرّب تاني',bad:'الرقم أو كلمة السر غلط',blocked:'الحساب ده موقوف',exists:'الرقم ده مسجّل قبل كده',shortpw:'كلمة السر 6 حروف على الأقل',cwa:'رقم واتساب للتواصل (اختياري)',sec:'منطقة الإدارة',hide:'إخفاء',show:'إظهار',feat:'تمييز',edit:'تعديل',save:'حفظ',users:'المستخدمين',deals:'الاتفاقات',lst:'الإعلانات',set:'الإعدادات',block:'حظر',unblock:'فك الحظر',lang:'English',ent:'دخول',sellerp:'عمولة البائع %',buyerp:'عمولة المشتري %',rentm:'عمولة الإيجار (شهور لكل طرف)',chpw:'غيّر كلمة السر',newpw:'كلمة سر جديدة',reason:'سبب الحظر',foot:'© Aqary World',views:'مشاهدة',nopen:'مفيش',purp:'الغرض',where:'المكان'},
en:{tag:'Property, worldwide',h1:'Find where you belong, anywhere',hp:'Listings in Egypt and around the world, straight from their owners.',eg:'Egypt',egs:'All governorates',wd:'World',wds:'Every country',gov:'Governorate',country:'Country',type:'Property type',all:'All',new:'Newest',lo:'Price: low to high',hi:'Price: high to low',results:'Properties',none:'No listings match this filter',none2:'Try removing a filter, or post yours',post:'Post a listing',more:'Load more',loading:'Loading…',beds:'beds',baths:'baths',m2:'m²',month:'/mo',wa:'WhatsApp',deal:'We agreed',dealt:'Register the deal',dealp:'Agreed? Register the details here. Rates are indicative; nothing is collected in this preview.',role:'You are the',buyer:'Buyer / Tenant',seller:'Seller / Landlord',yname:'Your name',ywa:'WhatsApp (with country code)',agp:'Agreed price',note:'Note (optional)',comm:'Indicative commission',send:'Send request',sent:'Request received. This is a preview — no payment is collected.',desc:'Description',by:'Listed by',demo:'Sample listing',login:'Sign in',signup:'Create account',pw:'Password',phone:'Mobile number',authp:'Create your account to post and register deals.',logout:'Sign out',mine:'My listings',del:'Delete',title:'Listing title',price:'Price',cur:'Currency',areaf:'Area (m²)',areat:'Area / district',images:'Photos (up to 6)',pub:'Publish listing',pubd:'Published ✓',need:'Please complete the key fields',err:'Something went wrong, try again',bad:'Wrong number or password',blocked:'This account is suspended',exists:'This number is already registered',shortpw:'Password must be 6+ characters',cwa:'WhatsApp contact number (optional)',sec:'Admin area',hide:'Hide',show:'Show',feat:'Feature',edit:'Edit',save:'Save',users:'Users',deals:'Deals',lst:'Listings',set:'Settings',block:'Block',unblock:'Unblock',lang:'عربي',ent:'Enter',sellerp:'Seller commission %',buyerp:'Buyer commission %',rentm:'Rent commission (months per side)',chpw:'Change password',newpw:'New password',reason:'Block reason',foot:'© Aqary World',views:'views',nopen:'None',purp:'Purpose',where:'Location'}};
let L=localStorage.aqL||'ar';const t=k=>TX[L][k]??k;
document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';
const lab=(arr,k)=>{const r=arr.find(x=>x[0]===k);return r?(L==='ar'?r[1]:r[2]):k};
const S={scope:localStorage.aqS||'eg',f:{gov:'',country:'',ptype:'',purpose:'sale',sort:'new'},page:0,items:[],end:false,busy:false,cfg:{commission_seller_pct:'2.5',commission_buyer_pct:'1.5',commission_rent_months:'0.5'}};
let U=null;try{U=JSON.parse(localStorage.aqU||'null')}catch(e){}
let ADM=sessionStorage.aqA||'';
const num=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g,'');
const fmt=(n,c)=>{const v=Number(n||0);return new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(v)+' '+(c==='EGP'?(L==='ar'?'ج.م':'EGP'):(c||''))};
const waNum=n=>{n=num(n).replace('+','');if(n.startsWith('00'))n=n.slice(2);else if(n.startsWith('0'))n='2'+n;return n};
const waLink=(n,txt)=>`https://wa.me/${waNum(n)}?text=${encodeURIComponent(txt||'')}`;
async function rest(path,opt={}){const r=await fetch(SB+path,{...opt,headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',...(opt.headers||{})}});const tx=await r.text();let j;try{j=JSON.parse(tx)}catch(e){j=tx}if(!r.ok)throw new Error((j&&j.message)||('http '+r.status));return j}
const rpc=(n,a)=>rest('/rest/v1/rpc/'+n,{method:'POST',body:JSON.stringify(a)});
function toast(m){const e=document.createElement('div');e.className='toast';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),2600)}
function errMsg(e){const m=String(e.message||e);if(m.includes('bad_login'))return t('bad');if(m.includes('blocked'))return t('blocked');if(m.includes('exists')||m.includes('duplicate'))return t('exists');if(m.includes('short_pw'))return t('shortpw');return t('err')}
function setLang(l){L=l;localStorage.aqL=l;document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';route()}
function header(back){return `<div class="top">${back?`<button class="back" onclick="history.back()">${IC.back}</button>`:''}<div class="brand" id="brand"><img src="logo.png" class="mk" alt=""><div><b>Aqary World</b><small>${L==='ar'?'عقاري وورلد':t('tag')}</small></div></div>${U?`<button class="pill" onclick="location.hash='#/me'">${sz('user',16)}</button>`:''}<button class="pill" onclick="setLang('${L==='ar'?'en':'ar'}')">${t('lang')}</button></div>`}
let taps=0,tt;document.addEventListener('click',e=>{if(e.target.closest('#brand')){taps++;clearTimeout(tt);tt=setTimeout(()=>taps=0,1600);if(taps>=5){taps=0;adminEntry()}}});
function ph(l){const c={apartment:'#2c7a8a,#7C3AED',villa:'#8B5CF6,#3B1B7A',land:'#5B8E7D,#1F4A3E',shop:'#C26BA8,#4A2150',office:'#4A7BD0,#1B2A6A',chalet:'#E09A6A,#7A3A5A',other:'#777,#333'}[l.ptype]||'#2c7a8a,#7C3AED';const [a,b]=c.split(',');const im=(l.images||[])[0];return `<div class="ph" style="background:linear-gradient(135deg,${a},${b})">${im?`<img loading="lazy" src="${esc(im)}" alt="">`:`<span style="color:#fff;opacity:.5">${sz(l.ptype,72)}</span>`}`}
function cardHTML(l){const loc=l.scope==='eg'?lab(GOV,l.governorate):lab(CTRY,l.country);const act=l.src_url?`openExt('${l.src_url}','${esc(l.src_name||'')}')`:`location.hash='#/l/${l.id}'`;return `<button class="card" onclick="${act}">${ph(l)}<span class="tag ${l.purpose}">${lab(PURP,l.purpose)}</span>${l.is_demo?`<span class="demo">${t('demo')}</span>`:''}<span class="tag2">${lab(TYPES,l.ptype)}</span><span class="favb" onclick="event.stopPropagation();togFav('${l.id}')">${isFav(l.id)?'♥':'♡'}</span><div class="ov"><div class="price">${fmt(l.price,l.currency)}${l.purpose==='rent'?` <small>${t('month')}</small>`:''}</div></div></div><div class="cb"><div class="ct">${esc(l.title)}</div><div class="loc">${sz('pin',14)} ${esc(loc)}${l.area?' · '+esc(l.area):''}</div><div class="csrc">${l.src_url?`${sz('globe',13)} <b>${esc(l.src_name||'')}</b> · ${t('ext')}`:`<b>Aqary World</b>`}</div><div class="meta">${l.area_m2?`<span>${IC.area}${l.area_m2} ${t('m2')}</span>`:''}${l.beds?`<span>${IC.bed}${l.beds}</span>`:''}${l.baths?`<span>${IC.bath}${l.baths}</span>`:''}</div></div></button>`}
async function loadCfg(){try{const r=await rest('/rest/v1/aq_settings?select=*');r.forEach(x=>S.cfg[x.key]=x.value)}catch(e){}}
async function fetchList(reset){if(S.busy)return;S.busy=true;if(reset){S.page=0;S.items=[];S.end=false}
 const f=S.f,P=['select=*','status=eq.active','scope=eq.'+S.scope,'purpose=eq.'+f.purpose];
 if(S.scope==='eg'&&f.gov)P.push('governorate=eq.'+f.gov);if(S.scope==='world'&&f.country)P.push('country=eq.'+f.country);if(f.ptype)P.push('ptype=eq.'+f.ptype);
 P.push('order='+({new:'featured.desc,created_at.desc',lo:'price.asc',hi:'price.desc'}[f.sort]));P.push('limit=12','offset='+S.page*12);
 try{const r=await rest('/rest/v1/aq_listings?'+P.join('&'));S.items=S.items.concat(r);S.page++;if(r.length<12)S.end=true}catch(e){toast(t('err'))}
 S.busy=false;const el=$('#list');if(el)el.innerHTML=listHTML()}
let REAL=null,REALN=12,REALQ='',REALORD='new',REALRM='',REALAR='';
async function loadReal(reload){const box=$('#real');if(!box)return;
 if(!REAL||reload){box.innerHTML='<div class="empty">'+t('loading')+'</div>';
  try{const SEL='select=id,title,type,area,gov,city,price,currency,period,space,rooms,baths,image,url,updated_at&order=updated_at.desc&limit=1000';
   let rows=[],off=0;
   for(let p=0;p<6;p++){const page=await rest('/rest/v1/aq_units?'+SEL+'&offset='+off);rows=rows.concat(page);if(page.length<1000)break;off+=1000}
   REAL={units:rows.map(u=>({id:u.id,t:u.title,ty:u.type,ar:u.area,gv:u.gov,ct:u.city,p:u.price,cu:u.currency,pp:u.period,sp:u.space,rm:u.rooms,ba:u.baths,im:u.image,u:u.url,up:u.updated_at})),count:rows.length}}
  catch(e){try{const r=await fetch('data/units.json'+(reload?'?v='+Date.now():''),{cache:reload?'reload':'default'});REAL=await r.json();REAL.offline=1;}catch(e2){REAL={units:[]}}}}
 renderReal()}
const normAr=x=>String(x||'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const unitN=(n,sg,pl)=>Number(n)===1?`${n} ${sg}`:`${n} ${pl}`;
function realFiltered(){const g=S.scope==='eg'?normAr((GOV.find(x=>x[0]===S.f.gov)||[])[1]):'';const ty=(TYPES.find(x=>x[0]===S.f.ptype)||[])[1];
 let a=(REAL&&REAL.units)||[];
 if(g)a=a.filter(u=>normAr(u.gv)===g||normAr(u.ct)===g||normAr(u.ar)===g);
 if(ty)a=a.filter(u=>normAr(u.ty).indexOf(normAr(ty))>=0);
 if(REALRM)a=a.filter(u=>REALRM==='3+'?Number(u.rm)>=3:Number(u.rm)===Number(REALRM));
 if(REALAR)a=a.filter(u=>{const v=Number(u.sp);if(!v)return false;if(REALAR==='s')return v<100;if(REALAR==='m')return v>=100&&v<200;return v>=200});
 const q=normAr(REALQ);
 if(q)a=a.filter(u=>normAr([u.t,u.ct,u.ar,u.gv,u.ty].join(' ')).indexOf(q)>=0);
 if(REALORD==='lo')a=a.slice().sort((x,y)=>(Number(x.p)||0)-(Number(y.p)||0));
 else if(REALORD==='hi')a=a.slice().sort((x,y)=>(Number(y.p)||0)-(Number(x.p)||0));
 else if(REALORD==='sp')a=a.slice().sort((x,y)=>(Number(y.sp)||0)-(Number(x.sp)||0));
 else a=a.slice().sort((x,y)=>String(y.up||'').localeCompare(String(x.up||'')));
 return a}
function realCard(u){const tag=u.pp==='monthly'?t('month'):'';return `<button class="card" onclick="openExt('${u.u}','أجّر')"><div class="ph">${u.im?`<img src="${esc(u.im)}" alt="" loading="lazy" onerror="this.style.display='none'">`:`<span style="color:#fff;opacity:.45">${sz('land',56)}</span>`}</div><span class="tag rent">${L==='ar'?'إيجار':'rent'}</span><div class="cb"><div class="rprice">${fmt(u.p,u.cu)}${tag?' <small>'+tag+'</small>':''}</div><div class="ct">${esc(u.t)}</div><div class="loc">${sz('pin',14)} ${esc(u.ar||'')}${u.sp?' · '+u.sp+' '+t('m2'):''}${u.rm?' · '+unitN(u.rm,L==='ar'?'غرفة':t('beds'),t('beds')):''}${u.ba?' · '+unitN(u.ba,L==='ar'?'حمام':t('baths'),t('baths')):''}</div><div class="csrc">${sz('globe',13)} <b>أجّر</b>${u.ty?' · '+esc(u.ty):''} · ${t('ext')}</div></div></button>`}
function renderReal(){const box=$('#real');if(!box)return;const all=realFiltered();
 let maxUp='';((REAL&&REAL.units)||[]).forEach(u=>{const v=String(u.up||'');if(v>maxUp)maxUp=v});
 let upTxt='';if(maxUp){try{upTxt=new Date(maxUp).toLocaleString(L==='ar'?'ar-EG':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){upTxt=maxUp.slice(0,16)}}
 if(!all.length&&!REALQ){box.innerHTML='';return}
 const rentOnly=S.f.purpose!=='rent'?`<p class="sub" style="margin:6px 0 0">${L==='ar'?'كل الإعلانات الحقيقية عندنا إيجار حاليًا. للبيع: انشر إعلانك بنفسك — إعلانات البيع بتيجي من المستخدمين.':'All our real listings are rentals for now. For sale: post your own — sale listings come from users.'}</p>`+'<button class="btn sm ghost" style="margin-top:6px" onclick="location.hash=\'#/post\'">'+(L==='ar'?'أضف إعلان للبيع':'Post a sale listing')+'</button>':'';
 box.innerHTML=`<div class="platwrap"><div class="plathead"><b>${L==='ar'?'إعلانات حقيقية':'Real listings'}</b><span>${L==='ar'?'حسب المصدر: أجّر':'Source: Ajar'} — <span id="realcount">${all.length}</span>${upTxt?' · '+t('lastup')+': '+esc(upTxt):''}${REAL&&REAL.offline?' · '+(L==='ar'?'نسخة محفوظة':'cached'):''}</span></div>${rentOnly}
 <input id="realq" placeholder="${L==='ar'?'دوّر في الإيجارات: مدينة أو منطقة':'Search rentals: city or area'}" value="${esc(REALQ)}" oninput="realSearch(this.value)">
 ${`<div class="chips">${[["new",L==='ar'?"الأحدث":"Newest"],["lo",L==='ar'?"الأرخص":"Cheapest"],["hi",L==='ar'?"الأغلى":"Priciest"],["sp",L==='ar'?"الأكبر مساحة":"Largest"]].map(x=>`<button class="chip ${REALORD===x[0]?'on':''}" onclick="realSort('${x[0]}')">${x[1]}</button>`).join('')}</div>`}
 ${`<div class="chips">${[["",L==='ar'?"أي عدد غرف":"Any beds"],["1",L==='ar'?"غرفة":"1"],["2",L==='ar'?"غرفتين":"2"],["3+",L==='ar'?"٣ غرف أو أكتر":"3+"]].map(x=>`<button class="chip ${REALRM===x[0]?'on':''}" onclick="realRm('${x[0]}')">${x[1]}</button>`).join('')}</div>`}
 ${`<div class="chips">${[["",L==='ar'?"أي مساحة":"Any area"],["s",L==='ar'?"أقل من ١٠٠ م²":"<100 m²"],["m",L==='ar'?"١٠٠–٢٠٠ م²":"100-200"],["l",L==='ar'?"٢٠٠+ م²":"200+"]].map(x=>`<button class="chip ${REALAR===x[0]?'on':''}" onclick="realAr('${x[0]}')">${x[1]}</button>`).join('')}</div>`}
 ${`<div class="chips"><button class="chip" onclick="realClear()">${L==='ar'?"امسح الفلاتر":"Clear filters"}</button></div>`}
 <div id="realcards"></div>
 <div class="realrow"><button class="btn ghost" onclick="loadReal(true)">${L==='ar'?'تحديث الآن':'Refresh'}</button><button class="btn ghost" id="realmore" onclick="REALN+=12;realCards()" style="display:none">${t('more')}</button></div></div>`;
 realCards()}
function realSearch(v){REALQ=v;REALN=12;realCards()}
function realSort(k){REALORD=k;REALN=12;renderReal()}
function realRm(k){REALRM=k;REALN=12;renderReal()}
function realAr(k){REALAR=k;REALN=12;renderReal()}
function realClear(){REALQ='';REALRM='';REALAR='';REALORD='new';REALN=12;renderReal()}
function realCards(){const all=realFiltered();const c=$('#realcards');if(!c)return;
 const rc=$('#realcount');if(rc)rc.textContent=all.length;
 const more=$('#realmore');if(more){const rem=all.length-REALN;more.style.display=rem>0?'':'none';more.textContent=L==='ar'?'عرض '+Math.min(12,rem)+' كمان':'Show '+Math.min(12,rem)+' more'}
 c.innerHTML=all.length?`<div class="cards">${all.slice(0,REALN).map(realCard).join('')}</div><div class="sub" style="text-align:center;margin-top:10px">${L==='ar'?'بتشوف '+Math.min(REALN,all.length)+' من '+all.length:'Showing '+Math.min(REALN,all.length)+' of '+all.length}</div>`:`<div class="empty"><b>${L==='ar'?'مفيش إيجار مطابق للبحث':'No rentals match'}</b><br>${L==='ar'?'جرّب كلمة تانية أو امسح البحث':'Try another word or clear the search'}</div>`}
function platHTML(){const cc=S.scope==='eg'?'eg':(S.f.country||'eg');const list=PORTS[cc]||[];if(!list.length)return '';
 const links=portalLinks({country:S.scope==='eg'?'EG':cc,gov:S.scope==='eg'?S.f.gov:null,ptype:S.f.ptype,purpose:S.f.purpose});
 return `<div class="platwrap"><div class="plathead"><b>${L==='ar'?'من المنصات':'From the platforms'}</b><span>${L==='ar'?'المعروض عندهم — دوس تفتح المنصة':'Listed on them — tap to open'}</span></div><div class="plats">${links.map(x=>`<button class="pcard" onclick="openExt('${x.u}','${esc(x.n)}')"><b>${esc(x.n)}</b><span>${L==='ar'?'افتح المعروض':'Open listings'}</span></button>`).join('')}</div></div>`}
function listHTML(){if(!S.items.length)return `<div class="empty">${sz('land',56)}<p><b>${t('none')}</b><br>${t('none2')}</p></div>`;return `<div class="cards">${S.items.map(cardHTML).join('')}</div>${S.end?'':`<div style="margin-top:16px"><button class="btn ghost" onclick="fetchList()">${t('more')}</button></div>`}`}
function opts(arr,sel,all){return (all?`<option value="">${t('all')}</option>`:'')+arr.map(x=>`<option value="${x[0]}" ${x[0]===sel?'selected':''}>${L==='ar'?x[1]:x[2]}</option>`).join('')}
function chips(){return `<div class="chips"><button class="chip ${!S.f.ptype?'on':''}" onclick="setF('ptype','')">${t('all')}</button>${TYPES.map(x=>`<button class="chip ${S.f.ptype===x[0]?'on':''}" onclick="setF('ptype','${x[0]}')">${IC[x[0]]}${L==='ar'?x[1]:x[2]}</button>`).join('')}</div>`}
function setF(k,v){S.f[k]=v;if(k==='ptype'||k==='purpose'){const c=$('#chips');if(c)c.innerHTML=chips();const p=$('#purp');if(p)p.innerHTML=purpHTML()}const pw=document.querySelector('.platwrap');if(pw)pw.outerHTML=platHTML();if(document.querySelector('#real')){REALN=12;renderReal()}fetchList(true)}
function setScope(s){S.scope=s;localStorage.aqS=s;route()}
function purpHTML(){return PURP.map(x=>`<button class="${S.f.purpose===x[0]?'on':''}" onclick="setF('purpose','${x[0]}')">${L==='ar'?x[1]:x[2]}</button>`).join('')}
const SKY='<svg class="sky" viewBox="0 0 400 120" preserveAspectRatio="none"><path fill="#fff" d="M0 120V80h20V50h18v30h14V30h22v50h16V60h20v20h10V40h24v40h14V64h18v16h20V20h26v60h14V58h20v22h18V44h22v36h14V70h22v50z"/></svg>';
function home(){const eg=S.scope==='eg';$('#app').innerHTML=header()+`<main><div class="hero"><div class="eyebrow">AQARY WORLD</div><h1>${t('h1')}</h1><p>${t('hp')}</p>${SKY}</div>
<div class="glass"><div class="dest"><button class="eg ${eg?'on':''}" onclick="setScope('eg')">${t('eg')}<small>${t('egs')}</small>${IC.land}</button><button class="wd ${!eg?'on':''}" onclick="setScope('world')">${t('wd')}<small>${t('wds')}</small>${IC.globe}</button></div>
<label>${eg?t('gov'):t('country')}</label><select onchange="setF('${eg?'gov':'country'}',this.value)">${eg?opts(GOV,S.f.gov,1):opts(CTRY,S.f.country,1)}</select>
<label>${t('type')}</label><div id="chips">${chips()}</div>
<div class="seg" id="purp" style="margin-top:12px">${purpHTML()}</div><button class="btn allsites" onclick="portalsSheet()">${t('allsites')}</button></div>
<div class="qnav">${QNAV.map(x=>`<a href="${x[0]}"><b>${x[1]}</b><span>${L==='ar'?x[2]:x[3]}</span></a>`).join('')}</div>${platHTML()}<div id="real"></div><div class="bar"><h3 class="stitle">${t('results')}</h3><select onchange="setF('sort',this.value)"><option value="new" ${S.f.sort==='new'?'selected':''}>${t('new')}</option><option value="lo" ${S.f.sort==='lo'?'selected':''}>${t('lo')}</option><option value="hi" ${S.f.sort==='hi'?'selected':''}>${t('hi')}</option></select></div>
<div id="list"><div class="empty">${t('loading')}</div></div><div class="foot">${t('foot')}</div></main><button class="fab" onclick="location.hash='#/post'">${IC.plus}${t('post')}</button>`;fetchList(true);loadReal()}
async function detail(id){$('#app').innerHTML=header(1)+`<main><div class="empty">${t('loading')}</div></main>`;let l;try{const r=await rest('/rest/v1/aq_listings?select=*&id=eq.'+id);l=r[0]}catch(e){}
 if(!l){$('#app').innerHTML=header(1)+`<main><div class="empty">${t('none')}</div></main>`;return}
 rpc('aq_inc_views',{i:id}).catch(()=>{});const loc=l.scope==='eg'?lab(GOV,l.governorate):lab(CTRY,l.country);const imgs=(l.images&&l.images.length?l.images:[null]);
 window._dl={id:l.id,price:l.price,currency:l.currency,purpose:l.purpose,title:l.title};
 $('#app').innerHTML=header(1)+`<main><div class="gal">${imgs.map(u=>ph({ptype:l.ptype,images:u?[u]:[]})+'</div>').join('')}</div>
 <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><span class="st" style="background:var(--gold);color:#15112E">${lab(PURP,l.purpose)}</span><span class="st" style="background:#E8EEF0;color:var(--pri)">${lab(TYPES,l.ptype)}</span>${l.is_demo?`<span class="st demo">${t('demo')}</span>`:''}</div>
 <h2 class="t" style="margin-top:8px">${esc(l.title)}</h2><div class="loc">${sz('pin',14)} ${esc(loc)}${l.area?' · '+esc(l.area):''}</div>
 <div class="price dp">${fmt(l.price,l.currency)}${l.purpose==='rent'?` <small>${t('month')}</small>`:''}</div>
 <div class="specs">${l.area_m2?`<div><b>${l.area_m2}</b><span>${t('m2')}</span></div>`:''}${l.beds?`<div><b>${l.beds}</b><span>${t('beds')}</span></div>`:''}${l.baths?`<div><b>${l.baths}</b><span>${t('baths')}</span></div>`:''}</div>
 ${l.description?`<div class="panel"><b>${t('desc')}</b><p style="white-space:pre-wrap;margin:6px 0 0">${esc(l.description)}</p></div>`:''}
 <div class="panel" style="display:flex;justify-content:space-between;align-items:center"><span>${t('by')}</span><b>${esc(l.owner_name||'Aqary World')}</b></div>
 <div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" style="flex:1" onclick="togFav('${l.id}',1)">${isFav(l.id)?'♥ '+t('fav_del'):'♡ '+t('fav_add')}</button><button class="btn ghost" style="flex:1" onclick="portalsSheet({gov:l.governorate,country:l.country,ptype:l.ptype,purpose:l.purpose})">${t('allsites')}</button></div><div style="display:grid;gap:10px;margin-top:14px"><a class="btn wa" href="${waLink(l.whatsapp,(L==='ar'?'مهتم بالإعلان: ':'Interested in: ')+l.title+' (Aqary World)')}" target="_blank">${sz('wa',22)}${t('wa')}</a><button class="btn gold" onclick="dealSheet(_dl)">${sz('handshake',22)}${t('deal')}</button></div></main>`}
function sheet(h){closeSheet();const d=document.createElement('div');d.className='sheet';d.id='sheet';d.onclick=e=>{if(e.target===d)closeSheet()};d.innerHTML=`<div>${h}</div>`;document.body.appendChild(d)}
function closeSheet(){const s=$('#sheet');if(s)s.remove()}
function authSheet(cb){window._cb=cb;_mode='login';sheet(`<div class="authbox"><img src="logo.png" class="lg" alt=""><h3>Aqary World</h3><p style="color:var(--mut);margin:4px 0 8px">${t('authp')}</p></div><div class="seg"><button id="tl" class="on" onclick="authMode('login')">${t('login')}</button><button id="ts" onclick="authMode('signup')">${t('signup')}</button></div><div id="nmw" style="display:none"><label>${t('yname')}</label><input id="an" autocomplete="name"></div><label>${t('phone')}</label><input id="ap" type="tel" inputmode="tel" dir="ltr" placeholder="01XXXXXXXXX" autocomplete="tel"><label>${t('pw')}</label><input id="aw" type="password" autocomplete="current-password"><div style="margin-top:16px"><button class="btn" id="ab" onclick="doAuth()">${t('login')}</button></div>`)}
var _mode='login';function authMode(m){_mode=m;$('#tl').className=m==='login'?'on':'';$('#ts').className=m==='signup'?'on':'';$('#nmw').style.display=m==='signup'?'block':'none';$('#ab').textContent=t(m)}
async function doAuth(){const p=num($('#ap').value),w=$('#aw').value,n=$('#an').value.trim();if(p.length<8||!w||(_mode==='signup'&&n.length<2))return toast(t('need'));$('#ab').disabled=true;
 try{const u=await rpc(_mode==='signup'?'aq_signup':'aq_login',_mode==='signup'?{n,ph:p,pw:w}:{ph:p,pw:w});U={id:u.id,name:u.name,phone:u.phone,pw:w};localStorage.aqU=JSON.stringify(U);closeSheet();const cb=window._cb;window._cb=null;if(cb)cb();else route()}catch(e){toast(errMsg(e));$('#ab').disabled=false}}
function logout(){U=null;localStorage.removeItem('aqU');location.hash='#/'}
function dealSheet(l){if(!U)return authSheet(()=>dealSheet(l));sheet(`<h3>${t('dealt')}</h3><div class="trial">${t('trialnote')}</div><p style="color:var(--mut);margin:2px 0 6px">${t('dealp')}</p><label>${t('role')}</label><div class="seg"><button id="rb" class="on" onclick="dRole('buyer')">${t('buyer')}</button><button id="rs" onclick="dRole('seller')">${t('seller')}</button></div><label>${t('yname')}</label><input id="dn" value="${esc(U.name)}"><label>${t('ywa')}</label><input id="dw" dir="ltr" value="${esc(U.phone)}"><label>${t('agp')} (${esc(l.currency)})</label><input id="dp" type="number" inputmode="decimal" value="${l.price}" oninput="dCalc()"><label>${t('note')}</label><textarea id="dt" style="min-height:60px"></textarea><div class="note"><b>${t('comm')}:</b> <span id="dc"></span></div><div style="margin-top:14px"><button class="btn gold" id="db" onclick="dSend()">${t('send')}</button></div>`);window._deal=l;window._role='buyer';dCalc()}
function dRole(r){_role=r;$('#rb').className=r==='buyer'?'on':'';$('#rs').className=r==='seller'?'on':'';dCalc()}
function dCalc(){const l=_deal,p=Number($('#dp').value||0),c=S.cfg,pc=_role==='seller'?c.commission_seller_pct:c.commission_buyer_pct;const v=l.purpose==='rent'?p*Number(c.commission_rent_months):p*Number(pc)/100;$('#dc').textContent=fmt(v,l.currency)+(l.purpose==='rent'?'':` (${pc}%)`)}
async function dSend(){const l=_deal;$('#db').disabled=true;try{await rpc('aq_deal',{ph:U.phone,pw:U.pw,lid:l.id,rl:_role,nm:$('#dn').value.trim(),wa:num($('#dw').value),price:Number($('#dp').value)||null,note:$('#dt').value.trim()||null});closeSheet();toast(t('sent'))}catch(e){toast(errMsg(e));$('#db').disabled=false}}
let PH=[];
function formHTML(l){l=l||{scope:S.scope,country:'',governorate:'',ptype:'apartment',purpose:'sale',currency:'EGP'};PH=(l.images||[]).slice();return `<label>${t('where')}</label><select id="fs" onchange="fScope()"><option value="eg" ${l.scope==='eg'?'selected':''}>${t('eg')}</option><option value="world" ${l.scope==='world'?'selected':''}>${t('wd')}</option></select><div class="row"><div><label>${t('type')}</label><select id="ft">${opts(TYPES,l.ptype)}</select></div><div><label>${t('purp')}</label><select id="fp">${opts(PURP,l.purpose)}</select></div></div><div id="floc"></div><label>${t('areat')}</label><input id="fa" value="${esc(l.area||'')}"><label>${t('title')}</label><input id="fti" maxlength="120" value="${esc(l.title||'')}"><div class="row"><div><label>${t('price')}</label><input id="fpr" type="number" inputmode="decimal" value="${l.price??''}"></div><div><label>${t('cur')}</label><input id="fcu" dir="ltr" value="${esc(l.currency||'EGP')}"></div></div><div class="row"><div><label>${t('areaf')}</label><input id="fm" type="number" value="${l.area_m2??''}"></div><div><label>${t('beds')}</label><input id="fb" type="number" value="${l.beds??''}"></div><div><label>${t('baths')}</label><input id="fh" type="number" value="${l.baths??''}"></div></div><label>${t('desc')}</label><textarea id="fd" maxlength="3000">${esc(l.description||'')}</textarea><label>${t('images')}</label><div class="photos" id="fphotos"></div><label>${t('cwa')}</label><input id="fw" dir="ltr" value="${esc(l.whatsapp||'')}">`}
function fScope(){const s=$('#fs').value;$('#floc').innerHTML=s==='eg'?`<label>${t('gov')}</label><select id="fl">${opts(GOV,window._eg||'')}</select>`:`<label>${t('country')}</label><select id="fl" onchange="fCur()">${opts(CTRY,window._wc||'')}</select>`;if(s==='eg'&&$('#fcu'))$('#fcu').value='EGP'}
function fCur(){const c=CTRY.find(x=>x[0]===$('#fl').value);if(c)$('#fcu').value=c[3]}
function photosUI(){$('#fphotos').innerHTML=PH.map((u,i)=>`<div class="th"><img src="${esc(u)}"><button onclick="PH.splice(${i},1);photosUI()">×</button></div>`).join('')+(PH.length<6?`<label class="add" style="margin:0"><input type="file" accept="image/*" multiple style="display:none" onchange="addPhotos(this)">${sz('plus',26)}</label>`:'')}
async function shrink(f){const u=URL.createObjectURL(f);const im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});const k=Math.min(1,1280/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);return new Promise(r=>c.toBlob(r,'image/jpeg',.8))}
async function addPhotos(inp){const fs=[...inp.files].slice(0,6-PH.length);toast(t('loading'));for(const f of fs){try{const b=await shrink(f);const n=Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.jpg';const r=await fetch(SB+'/storage/v1/object/aq-images/'+n,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'image/jpeg'},body:b});if(!r.ok)throw 0;PH.push(SB+'/storage/v1/object/public/aq-images/'+n)}catch(e){toast(t('err'))}}photosUI()}
function readForm(){const g=i=>$('#'+i).value.trim();const s=g('fs');const d={scope:s,ptype:g('ft'),purpose:g('fp'),area:g('fa')||null,title:g('fti'),price:g('fpr'),currency:(g('fcu')||'EGP').toUpperCase(),area_m2:g('fm')||null,beds:g('fb')||null,baths:g('fh')||null,description:g('fd')||null,images:PH,whatsapp:num(g('fw'))};if(s==='eg'){d.governorate=g('fl');d.country='EG'}else{d.country=g('fl');d.governorate=null}
 if(!d.title||d.price===''||!(s==='eg'?d.governorate:d.country))return null;d.price=Number(d.price);return d}
function postPage(){$('#app').innerHTML=header(1)+`<main><h2 class="t">${t('post')}</h2><div class="panel">${formHTML()}<div style="margin-top:16px"><button class="btn gold" id="fsend" onclick="doPost()">${t('pub')}</button></div></div></main>`;fScope();photosUI();if(!U)authSheet(()=>route())}
async function doPost(){if(!U)return authSheet(()=>doPost());const d=readForm();if(!d)return toast(t('need'));$('#fsend').disabled=true;try{const id=await rpc('aq_post',{ph:U.phone,pw:U.pw,d});toast(t('pubd'));location.hash='#/l/'+id}catch(e){toast(errMsg(e));$('#fsend').disabled=false}}
async function mePage(){if(!U){location.hash='#/';return}$('#app').innerHTML=header(1)+`<main><h2 class="t">${esc(U.name)}</h2><div class="loc" dir="ltr" style="text-align:start">${esc(U.phone)}</div><div class="bar"><h3 class="stitle">${t('mine')}</h3><button class="btn sm ghost" onclick="logout()">${t('logout')}</button></div><div id="mine"><div class="empty">${t('loading')}</div></div></main>`;
 try{const r=await rpc('aq_my_listings',{ph:U.phone,pw:U.pw});$('#mine').innerHTML=r.length?r.map(l=>`<div style="margin-bottom:14px">${cardHTML(l)}<button class="btn sm red" style="margin-top:6px" onclick="delMine('${l.id}')">${t('del')}</button></div>`).join(''):`<div class="empty"><b>${t('none')}</b></div>`}catch(e){toast(errMsg(e));if(String(e.message).includes('bad_login')||String(e.message).includes('blocked'))logout()}}
async function delMine(id){if(!confirm('?'))return;try{await rpc('aq_delete_mine',{ph:U.phone,pw:U.pw,i:id});mePage()}catch(e){toast(t('err'))}}
function adminEntry(){sheet(`<h3>${t('sec')}</h3><label>${t('pw')}</label><input id="adp" type="password"><div style="margin-top:14px"><button class="btn" onclick="adminLogin()">${t('ent')}</button></div>`)}
async function adminLogin(){const p=$('#adp').value;try{if(await rpc('aq_admin_login',{p})){ADM=p;sessionStorage.aqA=p;closeSheet();location.hash='#/admin'}else toast(t('bad'))}catch(e){toast(t('err'))}}
let AT='lst';
async function adminPage(){if(!ADM){location.hash='#/';return}$('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec')}</h2><div class="tabs">${[['lst','lst'],['deals','deals'],['users','users'],['set','set']].map(x=>`<button class="chip ${AT===x[0]?'on':''}" onclick="AT='${x[0]}';adminPage()">${t(x[1])}</button>`).join('')}</div><div id="adm"><div class="empty">${t('loading')}</div></div></main>`;
 try{if(AT==='lst'){const r=await rpc('aq_admin_listings',{p:ADM});window._al=r;$('#adm').innerHTML=`<button class="btn gold" onclick="adminEdit()">${t('post')}</button><div class="stats"><div><b>${r.length}</b><span>${t('lst')}</span></div><div><b>${r.filter(x=>x.status==='active').length}</b><span>${t('show')}</span></div><div><b>${r.reduce((a,x)=>a+x.views,0)}</b><span>${t('views')}</span></div></div>`+r.map(l=>`<div class="arow"><b>${esc(l.title)}</b> <span class="st ${l.status==='active'?'':'hidden'}">${l.status}</span>${l.is_demo?' <span class="st demo">demo</span>':''}${l.featured?' ★':''}<div class="loc">${fmt(l.price,l.currency)} · ${lab(TYPES,l.ptype)} · ${lab(PURP,l.purpose)} · ${esc(l.owner_name||'')}</div><div class="acts"><button class="btn sm ghost" onclick="aAct('aq_admin_set_status',{i:'${l.id}',s:'${l.status==='active'?'hidden':'active'}'})">${l.status==='active'?t('hide'):t('show')}</button><button class="btn sm ghost" onclick="aAct('aq_admin_feature',{i:'${l.id}',f:${!l.featured}})">${t('feat')}</button><button class="btn sm ghost" onclick="adminEdit('${l.id}')">${t('edit')}</button><button class="btn sm red" onclick="if(confirm('?'))aAct('aq_admin_delete',{i:'${l.id}'})">${t('del')}</button></div></div>`).join('')}
 else if(AT==='deals'){const r=await rpc('aq_admin_deals',{p:ADM});$('#adm').innerHTML=r.length?r.map(d=>`<div class="arow"><b>${esc(d.listing_title||'')}</b> <span class="st ${d.status==='new'?'':'demo'}">${d.status}</span><div class="loc">${d.role==='seller'?t('seller'):t('buyer')} · ${esc(d.name)} · <a href="${waLink(d.whatsapp,'Aqary World')}" target="_blank">${esc(d.whatsapp)}</a></div><div>${fmt(d.agreed_price,d.currency)} → <b>${fmt(d.commission,d.currency)}</b></div>${d.note?`<div class="loc">${esc(d.note)}</div>`:''}<div class="acts">${['new','contacted','paid','cancelled'].map(s=>`<button class="btn sm ${d.status===s?'':'ghost'}" onclick="aAct('aq_admin_deal_status',{i:'${d.id}',s:'${s}'})">${s}</button>`).join('')}</div></div>`).join(''):`<div class="empty">${t('nopen')}</div>`}
 else if(AT==='users'){const r=await rpc('aq_admin_users',{p:ADM});$('#adm').innerHTML=r.length?r.map(u=>`<div class="arow"><b>${esc(u.name)}</b> ${u.blocked?`<span class="st hidden">${t('block')}</span>`:''}<div class="loc" dir="ltr" style="text-align:start">${esc(u.phone)} · ${t('lst')} ${u.listings} · ${t('deals')} ${u.deals}</div><div class="acts">${u.blocked?`<button class="btn sm" onclick="aAct('aq_admin_block',{i:'${u.id}',b:false,why:null})">${t('unblock')}</button>`:`<button class="btn sm red" onclick="blockUser('${u.id}')">${t('block')}</button>`}<a class="btn sm ghost" target="_blank" href="${waLink(u.phone,'')}">WhatsApp</a></div></div>`).join(''):`<div class="empty">${t('nopen')}</div>`}
 else{const c=S.cfg;$('#adm').innerHTML=`<div class="panel"><label>${t('sellerp')}</label><input id="c1" type="number" step="0.1" value="${c.commission_seller_pct}"><label>${t('buyerp')}</label><input id="c2" type="number" step="0.1" value="${c.commission_buyer_pct}"><label>${t('rentm')}</label><input id="c3" type="number" step="0.1" value="${c.commission_rent_months}"><div class="trial">${t('trialnote')}</div><div style="margin-top:12px"><button class="btn" onclick="saveSet()">${t('save')}</button></div></div><div class="panel"><label>${t('newpw')}</label><input id="np" type="password"><div style="margin-top:12px"><button class="btn ghost" onclick="chPw()">${t('chpw')}</button></div></div><div style="margin-top:14px"><button class="btn ghost" onclick="ADM='';sessionStorage.removeItem('aqA');location.hash='#/'">${t('logout')}</button></div>`}}catch(e){toast(t('err'))}}
async function aAct(fn,a){try{await rpc(fn,{p:ADM,...a});adminPage()}catch(e){toast(t('err'))}}
function blockUser(id){const w=prompt(t('reason'))||'';aAct('aq_admin_block',{i:id,b:true,why:w})}
async function saveSet(){try{for(const [k,i] of [['commission_seller_pct','c1'],['commission_buyer_pct','c2'],['commission_rent_months','c3']]){await rpc('aq_admin_set_setting',{p:ADM,k,v:String($('#'+i).value)});S.cfg[k]=String($('#'+i).value)}toast(t('save')+' ✓')}catch(e){toast(t('err'))}}
async function chPw(){const n=$('#np').value;if(n.length<6)return toast(t('shortpw'));try{await rpc('aq_admin_change_pw',{p:ADM,n});ADM=n;sessionStorage.aqA=n;toast(t('save')+' ✓')}catch(e){toast(t('err'))}}
function adminEdit(id){const l=id?(window._al||[]).find(x=>x.id===id):null;window._eg=l?l.governorate:'';window._wc=l?l.country:'';sheet(`<h3>${l?t('edit'):t('post')}</h3>${formHTML(l)}<div style="margin-top:14px"><button class="btn gold" onclick="adminSave('${id||''}')">${t('save')}</button></div>`);fScope();photosUI()}
async function adminSave(id){const d=readForm();if(!d)return toast(t('need'));if(!d.whatsapp)d.whatsapp=S.cfg.whatsapp_support||'0';if(!id){d.owner_name='Aqary World';d.status='active'}try{await rpc('aq_admin_save',{p:ADM,i:id||null,d});closeSheet();adminPage()}catch(e){toast(t('err'))}}
function route(){closeSheet();const h=location.hash.slice(1)||'/';window.scrollTo(0,0);if(h.startsWith('/l/'))detail(h.slice(3));else if(h==='/post')postPage();else if(h==='/me')mePage();else if(h==='/admin')adminPage();else if(h==='/market')marketPage();else if(h==='/agencies')agencyPage();else if(h==='/calc')calcPage();else if(h==='/fav')favPage();else if(h==='/projects')projPage();else home()}
window.addEventListener('hashchange',route);
loadCfg().then(()=>{route();setTimeout(()=>$('#splash').classList.add('off'),1300)});

/* ================= Aqary World v1.2 — sections, market data, portals ================= */
Object.assign(TX.ar,{sec_market:'أسعار السوق',sec_market_p:'متوسط أسعار البيع الفعلية من سجلات رسمية. البيانات من مصدر خارجي ومش إعلانات عندنا.',sec_ag:'مكاتب وشركات العقارات',sec_ag_p:'دليل مكاتب حقيقي من خرائط OpenStreetMap. من مصدر خارجي.',sec_pr:'مشاريع جديدة',sec_calc:'حاسبة التقسيم',sec_fav:'المفضلة',allsites:'دوّر في كل المواقع',allsites_p:'اختار موقع والبحث يفتح جاهز — النتائج بتظهر على الموقع نفسه.',ext:'من مصدر خارجي',samples:'صفقة',perm2:'سعر المتر',lastup:'آخر تحديث',src:'المصدر',call:'اتصال',site:'الموقع',map:'الخريطة',nomore:'مفيش بيانات للمنطقة دي لسه — جرّب محافظة أو نوع تاني',down:'المقدم %',years:'عدد السنين',rate:'الفايدة السنوية %',monthly:'القسط الشهري',total:'إجمالي المدفوع',ints:'إجمالي الفايدة',fav_add:'حفظ',avgprice:'متوسط سعر البيع',trialnote:'شاشة تجريبية — مفيش تحصيل ولا دفع. الأرقام تقديرية للتوضيح فقط.',fav_del:'محفوظ',fav_empty:'مفيش حاجات محفوظة',fav_hint:'اضغط القلب على أي إعلان تحبه',proj_empty:'مفيش مشاريع مطابقة لسه',proj_hint:'المشاريع بتيجي من مصادر خارجية ومتحدثة تلقائياً',proj_more:'السعر والمطوّر على موقع المصدر',price_from:'يبدأ من',handover:'التسليم',developer:'المطوّر',allgov:'كل المحافظات',opensite:'افتح البحث',ref:'رقم مرجعي'});
Object.assign(TX.en,{sec_market:'Market prices',sec_market_p:'Real average sale prices from official records. External data, not our listings.',sec_ag:'Agencies & offices',sec_ag_p:'Real office directory from OpenStreetMap. External data.',sec_pr:'New projects',sec_calc:'Payment calculator',sec_fav:'Saved',allsites:'Search every site',allsites_p:'Pick a site and the search opens ready. Results show on that site.',ext:'external source',samples:'sales',perm2:'price/m²',lastup:'Last update',src:'Source',call:'Call',site:'Website',map:'Map',nomore:'No data for this area yet — try another governorate or type',down:'Down payment %',years:'Years',rate:'Annual rate %',monthly:'Monthly payment',total:'Total paid',ints:'Total interest',fav_add:'Save',avgprice:'Average sale price',trialnote:'Preview only — no payment is collected. Figures are indicative.',fav_del:'Saved',fav_empty:'Nothing saved yet',fav_hint:'Tap the heart on any listing',proj_empty:'No projects match yet',proj_hint:'Projects come from external sources and refresh automatically',proj_more:'Price and developer on the source site',price_from:'From',handover:'Handover',developer:'Developer',allgov:'All governorates',opensite:'Open search',ref:'Ref'});

const QNAV=[['#/market','◧','أسعار السوق','Market'],['#/agencies','◉','مكاتب وشركات','Agencies'],['#/projects','◈','مشاريع جديدة','Projects'],['#/calc','∑','حاسبة التقسيم','Calculator'],['#/fav','♥','المفضلة','Saved']];

const PORTS={
 eg:[['OLX','https://www.olx.com.eg/en/items/q-'],['Dubizzle','https://www.dubizzle.com.eg/en/search/?q='],['Facebook Marketplace','https://www.facebook.com/marketplace/search/?query='],['Facebook groups & posts','https://www.facebook.com/search/groups/?q='],['Makan','https://makanegy.com/en/'],['Aqarmap','https://aqarmap.com.eg/en/search?q='],['Property Finder','https://www.propertyfinder.eg/en/search?q='],['Bayut','https://www.bayut.eg/en/search/?q='],['Nawy','https://www.nawy.com/search?q=']],
 ae:[['Dubizzle','https://www.dubizzle.com/en/search/?q='],['Property Finder','https://www.propertyfinder.ae/en/search?q='],['Bayut','https://www.bayut.com/search/?q=']],
 sa:[['Haraj','https://haraj.com.sa/search?q='],['Aqar','https://www.aqar.fm/'],['Property Finder','https://www.propertyfinder.sa/en/search?q=']],
 kw:[['OpenSooq','https://www.opensooq.com/en/kw/real-estate'],['Bayut','https://www.bayut.com/']],
 qa:[['Property Finder','https://www.propertyfinder.qa/en/search?q='],['Mzad Qatar','https://mzadqatar.com/']],
 bh:[['Property Finder','https://www.propertyfinder.bh/en/search?q='],['OpenSooq','https://www.opensooq.com/en/bh/real-estate']],
 om:[['OpenSooq','https://www.opensooq.com/en/om/real-estate'],['OLX Oman','https://www.olx.com.om/']],
 jo:[['OpenSooq','https://www.opensooq.com/en/jo/real-estate'],['Bayut','https://www.bayut.com/']],
 lb:[['OLX Lebanon','https://www.olx.com.lb/'],['Property Finder','https://www.propertyfinder.com.lb/']],
 ma:[['Mubawab','https://www.mubawab.ma/en/'],['Avito','https://www.avito.ma/fr/maroc/immobilier']],
 tn:[['Mubawab','https://www.mubawab.tn/en/'],['Tayara','https://www.tayara.tn/ads/c/Immobilier']],
 dz:[['Mubawab','https://www.mubawab.dz/en/'],['Ouedkniss','https://www.ouedkniss.com/immobilier']],
 tr:[['Sahibinden','https://www.sahibinden.com/satilik'],['Hepsiemlak','https://www.hepsiemlak.com/satilik']],
 gb:[['Rightmove','https://www.rightmove.co.uk/property-for-sale/search.html?searchLocation='],['Zoopla','https://www.zoopla.co.uk/for-sale/'],['OnTheMarket','https://www.onthemarket.com/for-sale/']],
 de:[['ImmoScout24','https://www.immobilienscout24.de/Suche/de/wohnung-kaufen'],['Immowelt','https://www.immowelt.de/suche/kaufen']],
 fr:[['SeLoger','https://www.seloger.com/annonces/achat/'],['Bien ici','https://www.bienici.com/recherche/achat/france']],
 es:[['Idealista','https://www.idealista.com/venta-viviendas/'],['Fotocasa','https://www.fotocasa.es/es/comprar/viviendas/todas-las-zonas/l']],
 it:[['Immobiliare.it','https://www.immobiliare.it/vendita-case/'],['Idealista','https://www.idealista.it/vendita-case/']],
 pt:[['Idealista','https://www.idealista.pt/comprar-casas/'],['Imovirtual','https://www.imovirtual.com/pt/resultados/comprar']],
 nl:[['Funda','https://www.funda.nl/koop/'],['Pararius','https://www.pararius.com/apartments/netherlands']],
 us:[['Zillow','https://www.zillow.com/homes/for_sale/'],['Realtor.com','https://www.realtor.com/realestateforsale'],['Redfin','https://www.redfin.com/']],
 ca:[['Realtor.ca','https://www.realtor.ca/map'],['Zillow','https://www.zillow.com/homes/for_sale/']],
 au:[['realestate.com.au','https://www.realestate.com.au/buy/'],['Domain','https://www.domain.com.au/sale/']],
 in:[['99acres','https://www.99acres.com/property-in-india-ffid'],['MagicBricks','https://www.magicbricks.com/property-for-sale/residential-real-estate']],
 gr:[['Spitogatos','https://www.spitogatos.gr/en/'],['XE','https://www.xe.gr/en/']],
 cy:[['Bazaraki','https://www.bazaraki.com/real-estate/'],['Spitogatos','https://www.spitogatos.gr/en/']]
};
const ctryName=cc=>{const c=CTRY.find(x=>x[0]===cc);return c?(L==='ar'?c[1]:c[2]):''};
function portalTerm(o){const pt=TYPES.find(x=>x[0]===o.ptype);const pu=PURP.find(x=>x[0]===(o.purpose||'sale'));
 const parts=[pt?pt[2]:'property',pu?(pu[0]==='rent'?'for rent':pu[0]==='wanted'?'wanted':'for sale'):'for sale'];
 if(o.gov){const g=GOV.find(x=>x[0]===o.gov);if(g)parts.push(g[2]);}
 else if(o.country&&o.country!=='EG'){parts.push(ctryName(o.country));}
 return parts.join(' ')}
function portalTermAr(o){const pt=TYPES.find(x=>x[0]===o.ptype);const pu=PURP.find(x=>x[0]===(o.purpose||'sale'));
 const parts=[pt?pt[1]:'عقار',pu?pu[1]:'بيع'];
 if(o.gov){const g=GOV.find(x=>x[0]===o.gov);if(g)parts.push(g[1]);}
 return parts.join(' ')}
function openExt(u,n){try{if(window.AQ&&window.AQ.openSite){window.AQ.openSite(u,n||'');return;}}catch(e){}window.open(u,'_blank')}
function aqarPath(o){const pt=TYPES.find(x=>x[0]===o.ptype);const t=pt?pt[0]:'apartment';const pu=(o.purpose||'sale')==='rent'?'for-rent':'for-sale';
 let g='cairo';if(o.gov){const x=GOV.find(y=>y[0]===o.gov);if(x)g=x[2].toLowerCase().replace(/[^a-z]/g,'')}
 return 'https://aqarmap.com.eg/en/'+pu+'/'+t+'/'+g+'/'}
function portalLinks(o){
 const cc=o.country&&o.country!=='EG'?o.country:'eg';
 const list=PORTS[cc]||[];
 const term=encodeURIComponent(portalTerm(o));
 if(!list.length){const q=encodeURIComponent((portalTerm(o))+' '+(L==='ar'?'عقارات':'real estate'));
   return [{n:'Google',u:'https://www.google.com/search?q='+q}];}
 const termAr=encodeURIComponent(portalTermAr(o));
 return list.map(x=>{if(x[0]==='Aqarmap'&&cc==='eg')return {n:x[0],u:aqarPath(o)};return {n:x[0],u:x[1]+(x[1].endsWith('/')?'':(/^Facebook/.test(x[0])&&L==='ar'?termAr:term))}});
}
function portalsSheet(o){o=o||{};const scope=o.country?'world':S.scope;
 const opt={gov:o.gov||(S.scope==='eg'?S.f.gov:null),country:o.country||(S.scope==='world'?S.f.country:null),ptype:o.ptype||S.f.ptype,purpose:o.purpose||S.f.purpose};
 const links=portalLinks(opt);
 sheet(`<h3>${t('allsites')}</h3><p class="sub">${t('allsites_p')}</p><div class="plist">${links.map(x=>`<a class="prow" href="${x.u}" target="_blank" rel="noopener"><b>${esc(x.n)}</b><span>${t('opensite')} ›</span></a>`).join('')}</div><div class="extnote">${t('ext')}</div>`);
}
const FAV=()=>{try{return JSON.parse(localStorage.aqF||'[]')}catch(e){return []}};
const isFav=id=>FAV().indexOf(id)>=0;
function togFav(id,redraw){const a=FAV();const i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);localStorage.aqF=JSON.stringify(a);
 if(redraw)detail(id);else{const e=window.event;if(e&&e.target)e.target.textContent=isFav(id)?'♥':'♡';toast(isFav(id)?t('fav_add')+' ✓':t('fav_del'))}}
const SRCN={uk:'HM Land Registry',dubai:'Dubai Land Department',sa:'Saudi Open Data'};
const MON_AR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MON_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtMonth=d=>{if(!d)return'';const p=String(d).slice(0,7).split('-');const i=Number(p[1])-1;return (L==='ar'?MON_AR:MON_EN)[i]+' '+p[0]};
const SRCW={uk:'GB',dubai:'AE',sa:'SA'};
let MKC='',MKP='all';
async function marketPage(){
 $('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec_market')}</h2><p class="sub">${t('sec_market_p')}</p><div id="mk"><div class="empty">${t('loading')}</div></div></main>`;
 let srcs=[];try{srcs=await rest('/rest/v1/aq_sources?select=*')}catch(e){}
 const live=srcs.filter(x=>Number(x.rows)>0&&['uk','dubai','sa','abudhabi'].indexOf(x.key)>=0).sort((a,b)=>Number(b.rows)-Number(a.rows));
 if(!MKC&&live.length)MKC=live[0].key;
 let rows=[];try{rows=await rest('/rest/v1/aq_market?select=*&order=area.asc&limit=120&ptype=eq.'+MKP+(MKC?'&source=eq.'+MKC:''))}catch(e){}
 const cur=live.find(x=>x.key===MKC)||{};
 const chips=live.map(x=>`<button class="chip ${MKC===x.key?'on':''}" onclick="MKC='${x.key}';marketPage()">${SRCN[x.key]||x.key}</button>`).join('');
 const PCH=[['all',L==='ar'?'كل الأنواع':'All types'],['flat',L==='ar'?'شقق':'Flats'],['terraced',L==='ar'?'بيوت متلاصقة':'Terraced'],['house',L==='ar'?'فيلات مستقلة':'Detached']];
 const pchips=MKC==='uk'?`<div class="chips">${PCH.map(x=>`<button class="chip ${MKP===x[0]?'on':''}" onclick="MKP='${x[0]}';marketPage()">${x[1]}</button>`).join('')}</div>`:'';
 const body=rows.length?rows.map(r=>{const sub=r.samples?`${r.samples} ${t('samples')}`:'';const ch=r.chg_pct!=null?`<span dir="ltr">${Number(r.chg_pct)>0?'▲':'▼'} ${Math.abs(Number(r.chg_pct))}%</span>`:'';const mo=r.last_txn?fmtMonth(r.last_txn):'';const meta=[esc(r.city||''),mo,sub,ch].filter(Boolean).join(' · ');return `<div class="mrow"><div class="mra"><b>${esc(r.area)}</b><span>${meta}</span></div><div class="mrb"><b>${fmt(r.med_price,r.currency)}</b><span>${r.med_m2?fmt(r.med_m2,r.currency)+'/'+t('m2'):''}</span></div></div>`}).join(''):`<div class="empty">${t('nomore')}</div>`;
 const foot=cur.name?`<div class="srcbox"><b>${t('src')}:</b> <a href="${cur.url}" target="_blank" rel="noopener">${esc(cur.name)}</a><br><span>${esc(cur.licence||'')} · ${Number(cur.rows).toLocaleString('en-US')} · ${t('lastup')}: ${esc((cur.last_run||'').slice(0,10))}</span><div class="extnote">${t('ext')}</div></div>`:'';
 const MKLAB={uk:['السوق البريطاني','the UK market'],dubai:['سوق دبي','the Dubai market'],sa:['السوق السعودي','the Saudi market']};
 const srcNote=rows.length&&MKC?`<p class="sub" style="margin:2px 0 6px">${L==='ar'?`الأرقام دي من ${(MKLAB[MKC]||[MKC])[0]} (${SRCN[MKC]||''}) — مفيش بيانات سوق مصري عندنا لسه.`:`These figures come from ${(MKLAB[MKC]||[MKC,''])[1]} (${SRCN[MKC]||''}) — we don't have Egyptian market data yet.`}</p>`:'';
 if(rows.length){const mo=rows[0].last_txn?fmtMonth(rows[0].last_txn):'';$('#mk').innerHTML=`<div class="chips">${chips}</div>${pchips}${srcNote}<div class="mlabel">${t('avgprice')}${mo?' · '+mo:''}</div>${body}${foot}`;return}
 // fallback: averages from our own listings
 let ls=[];try{ls=await rest('/rest/v1/aq_listings?select=governorate,country,ptype,price,currency,purpose&status=eq.active&purpose=eq.sale&limit=500')}catch(e){}
 const g={};ls.forEach(l=>{const k=(l.governorate||l.country||'')+'|'+(l.ptype||'other');if(!g[k])g[k]={n:0,sum:0,cur:l.currency};g[k].n++;g[k].sum+=Number(l.price||0)});
 const own=Object.entries(g).map(([k,v])=>({k,area:k.split('|')[0],pt:k.split('|')[1],n:v.n,avg:Math.round(v.sum/v.n),cur:v.cur})).filter(o=>o.n>=3).sort((a,b)=>b.n-a.n);
 $('#mk').innerHTML=`<div class="empty" style="padding:18px 0 8px"><b>${L==='ar'?'الأسعار الرسمية بتحمّل':'Official prices are loading'}</b><br>${L==='ar'?'بنقرأ سجلات البيع الرسمية دلوقتي. أول ما تنزل هتلاقي متوسط سعر المتر لكل منطقة هنا.':'We are reading the official sales records now. Area averages appear here as soon as they land.'}</div>`+
  (own.length?own.map(o=>`<div class="mrow"><div class="mra"><b>${esc(lab(GOV,o.area)||o.area||'—')}</b><span>${esc(o.pt)}</span></div><div class="mrb"><b>${fmt(o.avg,o.cur)}</b><span>${o.n} ${t('samples')}</span></div></div>`).join(''):`<div class="empty">${t('nomore')}</div>`)+
  (srcs.length?`<div class="srcbox">${srcs.map(x=>`<div><b>${esc(x.name)}</b> — ${esc(x.status)}${x.note?' · '+esc(String(x.note).slice(0,80)):''}</div>`).join('')}<div class="extnote">${t('ext')}</div></div>`:'');
}
const AGG=[['cairo','القاهرة','Cairo'],['giza','الجيزة','Giza'],['alexandria','الإسكندرية','Alexandria'],['qalyubia','القليوبية','Qalyubia'],['sharqia','الشرقية','Sharqia'],['dakahlia','الدقهلية','Dakahlia'],['gharbia','الغربية','Gharbia'],['monufia','المنوفية','Monufia'],['beheira','البحيرة','Beheira'],['kafrelsheikh','كفر الشيخ','Kafr El Sheikh'],['damietta','دمياط','Damietta'],['portsaid','بورسعيد','Port Said'],['suez','السويس','Suez'],['ismailia','الإسماعيلية','Ismailia'],['faiyum','الفيوم','Fayoum'],['benisuef','بني سويف','Beni Suef'],['minya','المنيا','Minya'],['asyut','أسيوط','Asyut'],['sohag','سوهاج','Sohag'],['qena','قنا','Qena'],['luxor','الأقصر','Luxor'],['aswan','أسوان','Aswan'],['redsea','البحر الأحمر','Red Sea'],['matrouh','مطروح','Matrouh'],['newvalley','الوادي الجديد','New Valley'],['northsinai','شمال سيناء','North Sinai'],['southsinai','جنوب سيناء','South Sinai']];
let AGC='',AGQ='',AGROWS=[];
async function agencyPage(){
 $('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec_ag')}</h2><p class="sub">${t('sec_ag_p')}</p><input id="agq" placeholder="${L==='ar'?'دوّر باسم المكتب':'Search by name'}" value="${esc(AGQ)}" oninput="AGQ=this.value;agList()"><div class="chips" id="agc"></div><div id="agl"><div class="empty">${t('loading')}</div></div></main>`;
 try{AGROWS=await rest('/rest/v1/aq_agencies?select=*&order=name&limit=200')}catch(e){AGROWS=[]}
 const counts={};AGROWS.forEach(a=>{const g=a.gov||'';counts[g]=(counts[g]||0)+1});
 const labOf=g=>{const r=GOV.find(x=>x[0]===g);return r?(L==='ar'?r[1]:r[2]):g};
 $('#agc').innerHTML=`<button class="chip ${!AGC?'on':''}" onclick="AGC='';agencyPage()">${t('allgov')} (${AGROWS.length})</button>`+Object.keys(counts).filter(Boolean).sort((a,b)=>counts[b]-counts[a]).map(g=>`<button class="chip ${AGC===g?'on':''}" onclick="AGC='${g}';agencyPage()">${esc(labOf(g))} (${counts[g]})</button>`).join('');
 agList();
}
function agList(){
 const q=normAr((AGQ||'').trim());
 const rows=AGROWS.filter(a=>(!AGC||a.gov===AGC)&&(!q||normAr((a.name||'')+' '+(a.address||'')).indexOf(q)>=0));
 const el=$('#agl');if(!el)return;
 const note=rows.length?('<p class="sub" style="margin:0 0 10px">'+(L==='ar'?rows.length+' مكتب في الدليل — البيانات من خرائط OpenStreetMap، والتغطية في مصر لسه صغيرة وبتزيد':rows.length+' offices listed — data from OpenStreetMap; Egypt coverage is still thin and growing')+'</p>'):'';
 el.innerHTML=rows.length?note+rows.map(a=>`<div class="agrow"><b>${esc(a.name)}</b>${a.address?`<span class="loc">${esc(a.address)}</span>`:''}<div class="agacts">${a.phone?`<a class="btn sm ghost" href="tel:${esc(a.phone)}">${t('call')} ${esc(a.phone)}</a>`:''}${a.website?`<a class="btn sm ghost" href="${esc(a.website)}" target="_blank" rel="noopener">${t('site')}</a>`:''}${a.osm?`<a class="btn sm ghost" href="https://www.openstreetmap.org/${esc(a.osm)}" target="_blank" rel="noopener">${t('map')}</a>`:''}</div></div>`).join(''):`<div class="empty">${t('nomore')}</div>`;
}
let PJQ='',PJROWS=[];
function projDev(s){s=String(s||'').replace(/\s+/g,' ').trim().replace(/\s+(يقع|تقع|في|بمنطقة)$/,'');return s.length>48?s.slice(0,47)+'…':s}
function projList(){
 const q=PJQ.trim().toLowerCase();
 const list=q?PJROWS.filter(p=>[p.name,p.developer,p.city].filter(Boolean).join(' ').toLowerCase().includes(q)):PJROWS;
 const cnt=L==='ar'?`${list.length} من ${PJROWS.length}`:`${list.length} of ${PJROWS.length}`;
 $('#pj').innerHTML=list.length?`<div class="plathead"><b>${L==='ar'?'مشاريع معروضة':'Listed projects'}</b><span>${cnt} · ${L==='ar'?'حسب المصدر: فيستورا':'Source: Vistora'}</span></div>`+list.map(p=>{
   const d=projDev(p.developer);
   const meta=[esc(p.city||''),p.price_from?t('price_from')+' '+fmt(p.price_from,p.currency):'',p.handover?(t('handover')+': '+esc(p.handover)):''].filter(Boolean).join(' · ')||t('proj_more');
   return `<div class="prow">${p.image?`<img class="pimg" src="${esc(p.image)}" alt="" loading="lazy" onerror="this.remove()">`:''}<div class="prtxt"><b>${esc(p.name)}</b><span>${meta}</span>${d?`<span>${t('developer')}: ${esc(d)}</span>`:''}<span class="csrc">${sz('globe',12)} <b>${esc(p.source||'Vistora')}</b> · ${t('ext')}</span></div>${p.url?`<button class="btn sm ghost prbtn" onclick="openExt('${esc(p.url)}','Vistora')">${L==='ar'?'افتح':'Open'}</button>`:''}</div>`}).join(''):`<div class="empty"><b>${t('proj_empty')}</b><br>${t('proj_hint')}</div>`;
}
async function projPage(){
 $('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec_pr')}</h2><p class="sub">${L==='ar'?'مشاريع من مطوّرين، متحدثة تلقائيًا من المصادر الخارجية.':'Projects from developers, refreshed automatically from external sources.'}</p><input id="pjq" placeholder="${L==='ar'?'دوّر باسم المشروع أو المطوّر':'Search project or developer'}" value="${esc(PJQ)}" oninput="PJQ=this.value;projList()"><div id="pj"><div class="empty">${t('loading')}</div></div></main>`;
 try{PJROWS=await rest('/rest/v1/aq_projects?select=id,name,developer,city,price_from,currency,handover,url,source,image&order=created_at.desc&limit=1000')}catch(e){PJROWS=[]}
 projList();
}
function calcPage(){
 const price=S.cfg.commission_seller_pct?2650000:2650000;
 $('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec_calc')}</h2><div class="panel"><label>${t('agp')}</label><input id="cp" type="number" value="2650000" oninput="doCalc()"><div class="row"><div><label>${t('down')}</label><input id="cd" type="number" value="20" oninput="doCalc()"></div><div><label>${t('years')}</label><input id="cy" type="number" value="7" oninput="doCalc()"></div></div><label>${t('rate')}</label><input id="cr" type="number" value="0" step="0.5" oninput="doCalc()"><div class="calcbox" id="co"></div></div></main>`;
 doCalc();
}
function doCalc(){
 const p=Number($('#cp').value||0),d=Number($('#cd').value||0),y=Number($('#cy').value||0),r=Number($('#cr').value||0);
 const loan=Math.max(0,p*(1-d/100));const n=Math.max(1,Math.round(y*12));const m=r/100/12;
 const pay=m>0?loan*m/(1-Math.pow(1+m,-n)):loan/n;
 const total=pay*n,ints=total-loan;
 $('#co').innerHTML=`<div><span>${t('monthly')}</span><b>${fmt(Math.round(pay),'EGP')}</b></div><div><span>${t('total')}</span><b>${fmt(Math.round(total+ p*d/100),'EGP')}</b></div><div><span>${t('ints')}</span><b>${fmt(Math.round(ints),'EGP')}</b></div>`;
}
async function favPage(){
 $('#app').innerHTML=header(1)+`<main><h2 class="t">${t('sec_fav')}</h2><div id="fv"><div class="empty">${t('loading')}</div></div></main>`;
 const ids=FAV();if(!ids.length){$('#fv').innerHTML=`<div class="empty"><b>${t('fav_empty')}</b><br>${t('fav_hint')}</div>`;return}
 let rows=[];try{rows=await rest('/rest/v1/aq_listings?select=*&id=in.('+ids.join(',')+')')}catch(e){}
 $('#fv').innerHTML=rows.length?`<div class="cards">${rows.map(cardHTML).join('')}</div>`:`<div class="empty">${t('fav_empty')}</div>`;
                                                                                                                                                                                                                            }
