/* لوحة تحكم موقع محمد رجب — pf-admin client */
(function () {
  'use strict';
  var API = 'https://ggfszanqfmipjusvmyta.supabase.co/functions/v1/admin-api';
  var SITE = 'pf';
  var DATA = null, SHA = '', PW = '';
  var LANGS = ['ar', 'en', 'es'];
  var LANGNAME = { ar: 'عربي', en: 'English', es: 'Español' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) {
    var ks = p.split('.'), last = ks.pop(), t = o;
    ks.forEach(function (k) { if (t[k] == null || typeof t[k] !== 'object') t[k] = {}; t = t[k]; });
    t[last] = v;
  }
  var toastT = null;
  function toast(msg, kind) {
    var t = $('toast'); t.textContent = msg; t.className = 'toast ' + (kind || '');
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast hidden'; }, 3200);
  }
  function busy(on, msg) {
    $('overlay').classList.toggle('hidden', !on);
    if (msg) $('overlay-msg').textContent = msg;
  }
  function dirty(n) {
    if (n === undefined) n = 1;
    var pill = $('dirty-pill');
    if (n > 0) { pill.textContent = 'تعديلات: ' + n; pill.className = 'pill dirty'; }
    else { pill.textContent = 'محفوظ'; pill.className = 'pill'; }
    $('save-btn').disabled = n === 0;
    $('savebar').classList.toggle('hidden', n === 0);
  }
  function markDirty() { dirty(1); }

  function api(body) {
    body.site = SITE;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { j.__status = r.status; return j; }); });
  }

  /* ---------- gate ---------- */
  function initGate() {
    api({ action: 'status' }).then(function (j) {
      if (j.setup) { $('login-form').classList.remove('hidden'); $('setup-form').classList.add('hidden'); }
      else {
        $('gate-msg').textContent = 'أول مرة: اكتب كود التهيئة واختار باسورد';
        $('login-form').classList.add('hidden'); $('setup-form').classList.remove('hidden');
      }
    }).catch(function () { $('gate-err').textContent = 'مش قادر أوصل للسيرفر. جرّب تاني.'; });

    $('login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = $('pw').value; if (!pw) return;
      $('gate-err').textContent = ''; busy(true, 'بيدخل…');
      api({ action: 'load', password: pw }).then(function (j) {
        busy(false);
        if (j.error === 'auth') { $('gate-err').textContent = 'الباسورد غلط'; return; }
        if (j.error) { $('gate-err').textContent = 'مشكلة: ' + j.error; return; }
        PW = pw; DATA = j.content; SHA = j.sha;
        try { localStorage.setItem('mr-pw', pw); } catch (e) {}
        start();
      }).catch(function () { busy(false); $('gate-err').textContent = 'مشكلة في الاتصال'; });
    });

    $('setup-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('boot').value.trim(), p1 = $('pw1').value, p2 = $('pw2').value;
      $('gate-err').textContent = '';
      if (p1.length < 6) { $('gate-err').textContent = 'الباسورد 6 حروف على الأقل'; return; }
      if (p1 !== p2) { $('gate-err').textContent = 'الباسوردين مش زي بعض'; return; }
      busy(true, 'بيفعّل…');
      api({ action: 'setup', bootstrap: b, password: p1 }).then(function (j) {
        busy(false);
        if (j.error) { $('gate-err').textContent = j.error === 'bad bootstrap' ? 'كود التهيئة غلط' : 'مشكلة: ' + j.error; return; }
        PW = p1; $('gate-msg').textContent = 'تم التفعيل، ادخل بالباسورد';
        $('setup-form').classList.add('hidden'); $('login-form').classList.remove('hidden');
        $('pw').value = p1;
      }).catch(function () { busy(false); $('gate-err').textContent = 'مشكلة في الاتصال'; });
    });
  }

  /* ---------- shell ---------- */
  var TABS = [
    { id: 'texts', name: 'نصوص' },
    { id: 'banner', name: 'البانر' },
    { id: 'projects', name: 'المشاريع' },
    { id: 'videos', name: 'الفيديوهات' },
    { id: 'reviews', name: 'الآراء' },
    { id: 'links', name: 'الروابط' },
    { id: 'identity', name: 'الهوية' },
    { id: 'seo', name: 'السيو' },
    { id: 'behance', name: 'بيهانس' },
    { id: 'notify', name: 'إشعارات' }
  ];
  var current = 'texts';

  function start() {
    $('gate').classList.add('hidden');
    $('app').classList.remove('hidden');
    var tabs = $('tabs');
    tabs.innerHTML = '';
    TABS.forEach(function (t) {
      var b = el('button', 'tab' + (t.id === current ? ' on' : ''), t.name);
      b.onclick = function () {
        current = t.id;
        Array.prototype.forEach.call(tabs.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        render();
      };
      tabs.appendChild(b);
    });
    dirty(0);
    $('save-btn').onclick = save; $('save-btn2').onclick = save;
    render();
  }

  function field(labelTxt, path, opts) {
    opts = opts || {};
    var wrap = el('div', 'row');
    if (labelTxt) wrap.appendChild(el('label', null, labelTxt));
    var input, cur = getPath(DATA, path);
    if (Array.isArray(cur)) cur = cur.join('\n');
    cur = cur == null ? '' : String(cur);
    if (opts.area) { input = el('textarea'); input.value = cur; }
    else { input = el('input'); input.type = 'text'; input.value = cur; }
    input.dataset.p = path;
    input.addEventListener('input', function () {
      var v = input.value;
      if (opts.arr) v = v.split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s.length; });
      setPath(DATA, path, v); markDirty();
    });
    wrap.appendChild(input);
    if (opts.hint) wrap.appendChild(el('div', 'hint', opts.hint));
    return wrap;
  }

  function render() {
    var v = $('view'); v.innerHTML = '';
    var fn = { texts: viewTexts, banner: viewBanner, projects: viewProjects, videos: viewVideos,
      reviews: viewReviews, links: viewLinks, identity: viewIdentity, seo: viewSeo, behance: viewBehance, notify: viewNotify }[current];
    fn(v);
  }

  function langPicker(onPick) {
    var bar = el('div', 'chip-list');
    LANGS.forEach(function (l, i) {
      var b = el('button', 'tab' + (i === 0 ? ' on' : ''), LANGNAME[l]);
      b.onclick = function () {
        Array.prototype.forEach.call(bar.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on'); onPick(l);
      };
      bar.appendChild(b);
    });
    return bar;
  }

  function viewTexts(v) {
    var box = el('div');
    box.appendChild(el('p', 'hint', 'كل نص في الموقع تقدر تعدله هنا. التعديل يظهر بعد الحفظ.'));
    var holder = el('div');
    var bar = langPicker(function (l) { paint(l); });
    box.appendChild(bar); box.appendChild(holder);
    function paint(l) {
      holder.innerHTML = '';
      var dict = (DATA.ui && DATA.ui[l]) || {};
      var keys = Object.keys(dict);
      if (!keys.length) { holder.appendChild(el('div', 'empty', 'مفيش نصوص للغة دي')); return; }
      var card = el('div', 'card');
      card.appendChild(el('div', 'card-head')).appendChild(el('h3', null, 'نصوص ' + LANGNAME[l]));
      keys.forEach(function (k) {
        var val = dict[k];
        var arr = Array.isArray(val);
        card.appendChild(field(k, 'ui.' + l + '.' + k, {
          area: arr || String(val).length > 60,
          arr: arr,
          hint: arr ? 'كل عنصر في سطر' : null
        }));
      });
      holder.appendChild(card);
    }
    paint('ar');
    v.appendChild(box);
  }

  function viewBanner(v) {
    var holder = el('div');
    v.appendChild(langPicker(function (l) { paint(l); }));
    v.appendChild(holder);
    function paint(l) {
      holder.innerHTML = '';
      var card = el('div', 'card');
      var head = el('div', 'card-head');
      head.appendChild(el('h3', null, 'البانر — ' + LANGNAME[l]));
      card.appendChild(head);
      ['kicker', 'title', 'sub', 'cta', 'fb'].forEach(function (k) {
        card.appendChild(field(k, 'banner.' + l + '.' + k, { area: k === 'sub' || k === 'title' }));
      });
      card.appendChild(field('الشيبس (كل واحدة في سطر)', 'banner.' + l + '.chips', { area: true, arr: true }));
      holder.appendChild(card);
    }
    paint('ar');
  }

  function thumb(src, onPick, onDel) {
    var d = el('div', 'thumb');
    if (src) { var i = el('img'); i.src = src; i.alt = ''; d.appendChild(i); }
    if (onDel) { var x = el('button', 'x', '×'); x.onclick = onDel; d.appendChild(x); }
    if (onPick) { var p = el('button', 'pick', src ? 'تغيير' : 'رفع'); p.onclick = onPick; d.appendChild(p); }
    return d;
  }

  function pickImage(cb) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () { if (inp.files && inp.files[0]) cb(inp.files[0]); };
    inp.click();
  }

  function shrink(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, scale = Math.min(1, maxW / w);
        var cw = Math.round(w * scale), ch = Math.round(h * scale);
        var c = document.createElement('canvas'); c.width = cw; c.height = ch;
        c.getContext('2d').drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        var out = c.toDataURL('image/jpeg', quality || 0.82);
        resolve(out.split(',')[1]);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('مش قادر أقرا الصورة')); };
      img.src = url;
    });
  }

  function uploadImage(file, prefix, cb) {
    busy(true, 'بيصغّر الصورة…');
    shrink(file, 1600, 0.82).then(function (b64) {
      busy(true, 'بيرفع…');
      var name = (prefix || 'img') + '-' + Date.now().toString(36) + '.jpg';
      return api({ action: 'upload', password: PW, path: 'assets/' + name, b64: b64 })
        .then(function (j) {
          busy(false);
          if (j.error) { toast('الرفع فشل: ' + j.error, 'bad'); return; }
          cb('assets/' + name);
        });
    }).catch(function (e) { busy(false); toast(e.message || 'مشكلة في الصورة', 'bad'); });
  }

  function viewProjects(v) {
    var list = (DATA.projects || []);
    var head = el('div', 'card-head');
    head.appendChild(el('h3', null, 'المشاريع (' + list.length + ')'));
    var add = el('button', 'btn primary sm', '+ مشروع');
    add.onclick = function () {
      DATA.projects = DATA.projects || [];
      DATA.projects.unshift({ id: 'p' + Date.now().toString(36), en: 'مشروع جديد', ar: 'مشروع جديد',
        sector: { en: '', ar: '' }, desc: { en: '', ar: '' }, tags: [], accent: '#d6b25e',
        bg: '#111722', ink: '#ffffff', behance: '', images: [], num: String(DATA.projects.length + 1) });
      markDirty(); render();
    };
    head.appendChild(add);
    v.appendChild(head);

    list.forEach(function (p, i) {
      var card = el('div', 'card');
      var ch = el('div', 'card-head');
      ch.appendChild(el('h3', null, (p.ar || p.en || 'مشروع') + ''));
      var del = el('button', 'btn danger sm', 'حذف');
      del.onclick = function () {
        if (!confirm('تحذف المشروع "' + (p.ar || p.en) + '"؟')) return;
        DATA.projects.splice(i, 1); markDirty(); render();
      };
      ch.appendChild(del);
      card.appendChild(ch);

      card.appendChild(field('الاسم بالعربي', 'projects.' + i + '.ar'));
      card.appendChild(field('الاسم بالإنجليزي', 'projects.' + i + '.en'));
      card.appendChild(field('المجال بالعربي', 'projects.' + i + '.sector.ar'));
      card.appendChild(field('المجال بالإنجليزي', 'projects.' + i + '.sector.en'));
      card.appendChild(field('الوصف بالعربي', 'projects.' + i + '.desc.ar', { area: true }));
      card.appendChild(field('الوصف بالإنجليزي', 'projects.' + i + '.desc.en', { area: true }));
      card.appendChild(field('لينك بيهانس', 'projects.' + i + '.behance'));

      var tw = el('div', 'thumbs');
      (p.images || []).forEach(function (src, k) {
        tw.appendChild(thumb(src, function () {
          pickImage(function (f) {
            uploadImage(f, 'proj', function (path) { DATA.projects[i].images[k] = path; markDirty(); render(); });
          });
        }, function () { DATA.projects[i].images.splice(k, 1); markDirty(); render(); }));
      });
      tw.appendChild(thumb('', function () {
        pickImage(function (f) {
          uploadImage(f, 'proj', function (path) {
            DATA.projects[i].images = DATA.projects[i].images || []; DATA.projects[i].images.push(path);
            markDirty(); render();
          });
        });
      }, null));
      card.appendChild(el('label', null, 'الصور'));
      card.appendChild(tw);
      v.appendChild(card);
    });
  }

  function viewVideos(v) {
    var list = DATA.videos || [];
    var card = el('div', 'card');
    var ch = el('div', 'card-head');
    ch.appendChild(el('h3', null, 'الفيديوهات (' + list.length + ')'));
    var add = el('button', 'btn primary sm', '+ فيديو');
    add.onclick = function () {
      var link = prompt('الصق لينك فيديو درايف أو يوتيوب أو الـID:');
      if (!link) return;
      var id = link.trim();
      var m = id.match(/[-\w]{25,}/); if (m) id = m[0];
      DATA.videos = DATA.videos || [];
      DATA.videos.unshift({ id: id, title: 'فيديو جديد', thumb: '' });
      markDirty(); render();
    };
    ch.appendChild(add);
    card.appendChild(ch);
    v.appendChild(card);

    list.forEach(function (vid, i) {
      var row = el('div', 'list-item');
      var t = el('div', 'thumb'); t.style.width = '64px'; t.style.height = '48px';
      if (vid.thumb) { var im = el('img'); im.src = vid.thumb; t.appendChild(im); }
      row.appendChild(t);
      var g = el('div', 'grow');
      var inp = el('input'); inp.type = 'text'; inp.value = vid.title || '';
      inp.oninput = function () { DATA.videos[i].title = inp.value; markDirty(); };
      g.appendChild(inp);
      g.appendChild(el('span', null, vid.id));
      row.appendChild(g);
      var up = el('button', 'btn sm', 'صورة');
      up.onclick = function () {
        pickImage(function (f) {
          uploadImage(f, 'vid', function (path) { DATA.videos[i].thumb = path; markDirty(); render(); });
        });
      };
      row.appendChild(up);
      var del = el('button', 'btn danger sm', '×');
      del.onclick = function () { DATA.videos.splice(i, 1); markDirty(); render(); };
      row.appendChild(del);
      v.appendChild(row);
    });
  }

  function viewReviews(v) {
    var list = DATA.reviews || [];
    var card = el('div', 'card');
    var ch = el('div', 'card-head');
    ch.appendChild(el('h3', null, 'آراء العملاء (' + list.length + ')'));
    var add = el('button', 'btn primary sm', '+ رأي');
    add.onclick = function () { DATA.reviews = DATA.reviews || []; DATA.reviews.unshift({ name: 'اسم العميل', text: '' }); markDirty(); render(); };
    ch.appendChild(add); card.appendChild(ch);
    card.appendChild(el('p', 'hint', 'الآراء بتظهر زي ما هي على الموقع، فاكتبها بنفس كلام العميل.'));
    v.appendChild(card);
    list.forEach(function (r, i) {
      var c = el('div', 'card');
      var h = el('div', 'card-head');
      h.appendChild(el('h3', null, 'رأي ' + (i + 1)));
      var del = el('button', 'btn danger sm', 'حذف');
      del.onclick = function () { DATA.reviews.splice(i, 1); markDirty(); render(); };
      h.appendChild(del); c.appendChild(h);
      c.appendChild(field('الاسم', 'reviews.' + i + '.name'));
      c.appendChild(field('النص', 'reviews.' + i + '.text', { area: true }));
      v.appendChild(c);
    });
  }

  function viewLinks(v) {
    var card = el('div', 'card');
    card.appendChild(el('h3', null, 'روابط الموقع'));
    card.appendChild(el('p', 'hint', 'واتساب هو اللي بيتبعت عليه زر «كلمنا»، وفيسبوك هو زر الصفحة في البانر.'));
    card.appendChild(field('واتساب', 'links.whatsapp', { hint: 'مثال: https://wa.me/201154871814' }));
    card.appendChild(field('فيسبوك', 'links.facebook'));
    card.appendChild(field('بيهانس', 'links.behance'));
    card.appendChild(field('إنستجرام', 'links.instagram'));
    card.appendChild(field('درايف (فولدر الفيديوهات)', 'links.drive'));
    card.appendChild(field('بوست الريفيهات', 'links.reviews'));
    v.appendChild(card);
  }

  function viewIdentity(v) {
    var card = el('div', 'card');
    card.appendChild(el('h3', null, 'هوية الموقع'));
    card.appendChild(field('الاسم بالإنجليزي', 'site.name'));
    card.appendChild(field('الاسم بالعربي', 'site.nameAr'));
    card.appendChild(field('المسمى بالعربي', 'site.role.ar'));
    card.appendChild(field('المسمى بالإنجليزي', 'site.role.en'));
    card.appendChild(field('الجملة التعريفية بالعربي', 'site.tagline.ar', { area: true }));
    card.appendChild(field('الجملة التعريفية بالإنجليزي', 'site.tagline.en', { area: true }));
    card.appendChild(field('نبذة عنك (عربي)', 'site.about.ar', { area: true }));
    v.appendChild(card);
    var seo = el('div', 'card');
    seo.appendChild(el('h3', null, 'السيو'));
    seo.appendChild(el('p', 'hint', 'عنوان الصفحة والوصف والكلمات المفتاحية وبيانات جوجل في ملف index.html. جاي في التحديث الجاي للوحة.'));
    v.appendChild(seo);
  }


  function viewBehance(v) {
    var card = el('div', 'card');
    card.appendChild(el('h3', null, 'مزامنة بيهانس'));
    card.appendChild(el('p', 'hint', 'الموقع بيسحب مشاريعك من بيهانس أوتوماتيك كل ساعة، وأي مشروع جديد بيظهر لوحده في قسم «كل المشاريع». مش محتاج تعمل حاجة.'));
    var n = (DATA.archive || []).length;
    card.appendChild(el('p', null, 'المشاريع المسحوبة من بيهانس دلوقتي: ' + n));
    var a = el('a', 'btn sm', 'شوف آخر عمليات المزامنة');
    a.href = 'https://github.com/mohamedragab-design/mohamedragab-design.github.io/actions/workflows/behance-sync.yml';
    a.target = '_blank'; a.rel = 'noopener';
    a.style.display = 'inline-block'; a.style.marginTop = '8px';
    card.appendChild(a);
    v.appendChild(card);
    var card2 = el('div', 'card');
    card2.appendChild(el('h3', null, 'إضافة مشروع بيهانس بيدك'));
    card2.appendChild(el('p', 'hint', 'لو عايز تزوّد مشروع قبل المزامنة الجاية: افتح تاب «المشاريع» وضيف مشروع جديد، أو استنى المزامنة الساعة الجاية.'));
    v.appendChild(card2);
  }

  function viewNotify(v) {
    var card = el('div', 'card');
    card.appendChild(el('h3', null, 'إشعارات للزوار'));
    card.appendChild(el('p', 'hint', 'الإشعار بيوصل للزوار اللي فعّلوا الإشعارات من الموقع نفسه (زرار «فعّل الإشعارات»). لو محدش فعّل، العدد هيبقى صفر.'));
    var rowT = el('div', 'row');
    rowT.appendChild(el('label', null, 'العنوان'));
    var t = el('input'); t.placeholder = 'مثال: شغل جديد على الموقع'; rowT.appendChild(t);
    card.appendChild(rowT);
    var rowB = el('div', 'row');
    rowB.appendChild(el('label', null, 'النص'));
    var b = el('textarea'); b.placeholder = 'اكتب الإشعار في سطر أو اتنين'; rowB.appendChild(b);
    card.appendChild(rowB);
    var rowU = el('div', 'row');
    rowU.appendChild(el('label', null, 'اللينك اللي يفتح'));
    var u = el('input'); u.value = 'https://mohamedragab-design.github.io/'; rowU.appendChild(u);
    card.appendChild(rowU);
    var send = el('button', 'btn primary', 'ابعت الإشعار');
    send.onclick = function () {
      if (!t.value.trim() || !b.value.trim()) { toast('اكتب العنوان والنص', 'bad'); return; }
      busy(true, 'بيبعت…');
      api({ action: 'broadcast', password: PW, title: t.value.trim(), body: b.value.trim(), url: u.value.trim() }).then(function (j) {
        busy(false);
        if (j.ok) { toast('اتبعت: ' + (j.result || 'تمام'), 'ok'); return; }
        if (j.error === 'push not configured') { toast('خدمة الإشعارات مش متظبطة على السيرفر', 'bad'); return; }
        toast('الفشل: ' + (j.error || 'مشكلة'), 'bad');
      }).catch(function () { busy(false); toast('مشكلة اتصال', 'bad'); });
    };
    card.appendChild(send);
    v.appendChild(card);
    var c2 = el('div', 'card');
    c2.appendChild(el('h3', null, 'إزاي الزائر يفعّل الإشعارات'));
    c2.appendChild(el('p', 'hint', 'لازم يدخل الموقع من المتصفح ويضغط «فعّل الإشعارات» ويوافق. على الآيفون لازم يضيف الموقع للشاشة الرئيسية الأول.'));
    v.appendChild(c2);
  }


  /* ---------- SEO (index.html) ---------- */
  var SEO = { html: '', sha: '', loaded: false };
  function metaRe(attr, val) { return new RegExp('<meta[^>]*' + attr + '=["\']' + val + '["\'][^>]*>', 'i'); }
  function getMeta(html, attr, val) {
    var m = html.match(metaRe(attr, val)); if (!m) return '';
    var c = m[0].match(/content=["']([\s\S]*?)["']/i); return c ? c[1] : '';
  }
  function setMeta(html, attr, val, content) {
    var tag = '<meta ' + attr + '="' + val + '" content="' + String(content).replace(/"/g, '&quot;') + '">';
    var re = metaRe(attr, val);
    if (re.test(html)) return html.replace(re, tag);
    return html.replace(/<\/head>/i, '  ' + tag + '\n</head>');
  }
  function viewSeo(v) {
    var card = el('div', 'card');
    card.appendChild(el('h3', null, 'السيو — عنوان الصفحة ووصفها'));
    card.appendChild(el('p', 'hint', 'دي الحاجات اللي جوجل بيقراها. التعديل بيتحفظ في ملف index.html لوحده.'));
    v.appendChild(card);
    if (!SEO.loaded) {
      var load = el('button', 'btn primary sm', 'حمّل بيانات السيو');
      load.onclick = function () {
        busy(true, 'بيحمّل index.html…');
        api({ action: 'load', password: PW, file: 'index.html' }).then(function (j) {
          busy(false);
          if (j.error) { toast('مش قادر أحمّل: ' + j.error, 'bad'); return; }
          SEO.html = j.content; SEO.sha = j.sha; SEO.loaded = true; render();
        }).catch(function () { busy(false); toast('مشكلة اتصال', 'bad'); });
      };
      card.appendChild(load);
      return;
    }
    var titleM = SEO.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    var cur = {
      title: titleM ? titleM[1] : '',
      desc: getMeta(SEO.html, 'name', 'description'),
      keys: getMeta(SEO.html, 'name', 'keywords'),
      ogt: getMeta(SEO.html, 'property', 'og:title'),
      ogd: getMeta(SEO.html, 'property', 'og:description')
    };
    var fields = [
      ['title', 'عنوان الصفحة (title)', 1],
      ['desc', 'الوصف (description)', 1],
      ['keys', 'الكلمات المفتاحية (keywords)', 1],
      ['ogt', 'عنوان المشاركة على السوشيال (og:title)', 0],
      ['ogd', 'وصف المشاركة (og:description)', 1]
    ];
    var inputs = {};
    fields.forEach(function (f) {
      var row = el('div', 'row');
      row.appendChild(el('label', null, f[1]));
      var inp = f[2] ? el('textarea') : el('input');
      inp.value = cur[f[0]] || '';
      inputs[f[0]] = inp;
      row.appendChild(inp);
      card.appendChild(row);
    });
    var saveBtn = el('button', 'btn primary', 'حفظ السيو');
    saveBtn.onclick = function () {
      var html = SEO.html;
      html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, '<title>' + inputs.title.value.replace(/</g, '&lt;') + '</title>');
      html = setMeta(html, 'name', 'description', inputs.desc.value);
      html = setMeta(html, 'name', 'keywords', inputs.keys.value);
      if (inputs.ogt.value) html = setMeta(html, 'property', 'og:title', inputs.ogt.value);
      if (inputs.ogd.value) html = setMeta(html, 'property', 'og:description', inputs.ogd.value);
      busy(true, 'بيحفظ السيو…');
      api({ action: 'save', password: PW, file: 'index.html', content: html, sha: SEO.sha }).then(function (j) {
        busy(false);
        if (j.ok) { SEO.html = html; SEO.sha = j.sha; toast('السيو اتحفظ، الموقع هيتحدّث في خلال دقيقة', 'ok'); return; }
        if (String(j.error || '').indexOf('409') >= 0) { toast('الملف اتغيّر من مكان تاني — اضغط «تحديث» وكرر', 'bad'); return; }
        toast('الحفظ فشل: ' + (j.error || 'مشكلة'), 'bad');
      }).catch(function () { busy(false); toast('مشكلة اتصال', 'bad'); });
    };
    card.appendChild(saveBtn);
  }

  /* ---------- save ---------- */
  function save() {
    busy(true, 'بيحفظ على GitHub…');
    api({ action: 'save', password: PW, content: DATA, sha: SHA }).then(function (j) {
      busy(false);
      if (j.ok) { SHA = j.sha; dirty(0); toast('اتحفظ، الموقع هيتحدّث في خلال دقيقة', 'ok'); return; }
      if (j.error === 'auth') { toast('الباسورد انتهى، سجّل دخول تاني', 'bad'); return; }
      if (String(j.error || '').indexOf('409') >= 0) { toast('فيه تعديل تاني اتحفظ قبلك. اعمل تحديث للصفحة قبل ما تحفظ تاني', 'bad'); return; }
      toast('الحفظ فشل: ' + (j.error || 'مشكلة'), 'bad');
    }).catch(function () { busy(false); toast('مشكلة في الاتصال', 'bad'); });
  }

  if (/[?&]demo=1/.test(location.search)) {
    DATA = { ui: { ar: { work: 'أعمال مختارة', hire: 'اطلبني' }, en: { work: 'Selected work' }, es: { work: 'Trabajos' } },
      banner: { ar: { kicker: 'الخدمات', title: 'عنوان تجريبي', sub: 'وصف', cta: 'كلمنا', fb: 'فيسبوك', chips: ['أ', 'ب'] },
        en: { kicker: 'Services', title: 'Demo', sub: 'Desc', cta: 'Talk', fb: 'FB', chips: ['a'] },
        es: { kicker: 'Servicios', title: 'Demo', sub: 'Desc', cta: 'Hola', fb: 'FB', chips: ['a'] } },
      projects: [{ id: 'demo', en: 'Demo project', ar: 'مشروع تجريبي', sector: { en: 'Branding', ar: 'هوية' }, desc: { en: '', ar: '' }, behance: '', images: [] }],
      videos: [{ id: 'demoId123', title: 'فيديو تجريبي', thumb: '' }],
      reviews: [{ name: 'عميل', text: 'شغل ممتاز' }],
      links: { whatsapp: 'https://wa.me/201154871814', facebook: '', behance: '', instagram: '', drive: '', reviews: '' },
      site: { name: 'Mohamed Ragab', nameAr: 'محمد رجب', role: { ar: '', en: '' }, tagline: { ar: '', en: '' }, about: { ar: '' } } };
    SHA = 'demo'; PW = 'demo';
    start();
    return;
  }
  initGate();
})();
