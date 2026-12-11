// buyer-search: real web search + contact extraction for the DomainTool app.
// Free sources only, no API keys. CORS open so the static app can call it.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

const WORDS =
  ("energy jobs job group company companies trading trade solar power oil gas water tech technologies technology digital media data cloud finance capital invest investment holdings logistics shipping cargo transport mining gold farm agro construction build builder design studio marketing news sport game games app apps soft software web net host server security legal law consult consulting service services solutions systems global international africa egypt cairo dubai gulf arab world city home house land property properties car auto motors parts fashion beauty kids baby pets school academy learn book work career hr recruit biz business corp holding fund asset supply chain retail wholesale store shop sale sales deal offer price prices buy sell market marketplace electric electricity fuel waste green climate carbon health medical clinic hospital pharma dental fitness gym football club travel tour flight hotel resort rent rental lease realty engineer engineering architect factory industry industrial machine tools equipment metal steel cement plastic paper pack packaging print ads seo social content video photo music radio tv blog magazine press education uni university restaurant cafe bakery meat fish milk juice tea coffee drinks clothes shoes salon spa insurance bank banking loan credit payment pay money cash wallet fintech crypto dev site hosting network telecom mobile phone sim cable guard safe lock cyber smart express worldwide nigeria kenya ghana south uganda tanzania ethiopia morocco algeria tunisia libya sudan saudi emirates qatar kuwait bahrain oman jordan lebanon iraq yemen syria palestine turkey india pakistan bangladesh indonesia malaysia singapore philippines thailand vietnam china japan korea sri lanka britain british england germany france spain italy netherlands belgium sweden norway denmark poland portugal ireland switzerland austria greece russia ukraine america usa canada mexico brazil argentina colombia chile peru australia zealand").split(
    " ",
  );

const CC: Record<string, string> = {
  EG: "Egypt", SA: "Saudi Arabia", AE: "UAE", QA: "Qatar", KW: "Kuwait", BH: "Bahrain",
  OM: "Oman", JO: "Jordan", LB: "Lebanon", IQ: "Iraq", YE: "Yemen", SY: "Syria", PS: "Palestine",
  SD: "Sudan", LY: "Libya", TN: "Tunisia", DZ: "Algeria", MA: "Morocco", NG: "Nigeria",
  KE: "Kenya", GH: "Ghana", ET: "Ethiopia", ZA: "South Africa", TZ: "Tanzania", UG: "Uganda",
  TR: "Turkey", IN: "India", PK: "Pakistan", BD: "Bangladesh", ID: "Indonesia", MY: "Malaysia",
  SG: "Singapore", PH: "Philippines", TH: "Thailand", VN: "Vietnam", CN: "China", JP: "Japan",
  KR: "South Korea", LK: "Sri Lanka", GB: "United Kingdom", DE: "Germany", FR: "France",
  ES: "Spain", IT: "Italy", NL: "Netherlands", BE: "Belgium", SE: "Sweden", NO: "Norway",
  DK: "Denmark", PL: "Poland", PT: "Portugal", IE: "Ireland", CH: "Switzerland", AT: "Austria",
  GR: "Greece", RU: "Russia", UA: "Ukraine", US: "United States", CA: "Canada", MX: "Mexico",
  BR: "Brazil", AR: "Argentina", CO: "Colombia", CL: "Chile", PE: "Peru", AU: "Australia", NZ: "New Zealand",
};

// hosts that are never a buyer's own website
const SKIP_HOSTS = [
  "facebook.com", "linkedin.com", "instagram.com", "twitter.com", "x.com", "tiktok.com",
  "youtube.com", "pinterest.com", "wikipedia.org", "wikidata.org", "amazon.com",
  "yell.com", "yelp.com", "crunchbase.com", "glassdoor.com", "indeed.com", "medium.com",
  "reddit.com", "quora.com", "bloomberg.com", "reuters.com", "forbes.com", "duckduckgo.com",
  "mojeek.com", "marginalia.nu", "brave.com", "google.com", "bing.com", "yahoo.com",
  "gov.uk", "europa.eu", "who.int", "worldbank.org", "un.org", "apple.com", "microsoft.com",
];

const DIAL: Record<string, string> = {
  NG: "234", EG: "20", SA: "966", AE: "971", QA: "974", KW: "965", BH: "973", OM: "968",
  JO: "962", LB: "961", IQ: "964", YE: "967", SY: "963", PS: "970", SD: "249", LY: "218",
  TN: "216", DZ: "213", MA: "212", KE: "254", GH: "233", ET: "251", ZA: "27", TZ: "255",
  UG: "256", TR: "90", IN: "91", PK: "92", BD: "880", ID: "62", MY: "60", SG: "65",
  PH: "63", TH: "66", VN: "84", CN: "86", JP: "81", KR: "82", LK: "94", GB: "44",
  DE: "49", FR: "33", ES: "34", IT: "39", NL: "31", BE: "32", SE: "46", NO: "47",
  DK: "45", PL: "48", PT: "351", IE: "353", CH: "41", AT: "43", GR: "30", RU: "7",
  UA: "380", US: "1", CA: "1", MX: "52", BR: "55", AR: "54", CO: "57", CL: "56",
  PE: "51", AU: "61", NZ: "64",
};

const cache = new Map<string, { at: number; data: unknown }>();
const TTL = 6 * 60 * 60 * 1000;
// SearchApi key (free tier, 100 searches). Kept server-side only.
const SEARCHAPI_KEY = Deno.env.get("SEARCHAPI_KEY") || "";

function j(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "content-type": "application/json; charset=utf-8" },
  });
}

function hostOf(u: string) {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch (_e) {
    return "";
  }
}

function regDom(h: string) {
  const p = h.split(".").filter(Boolean);
  if (p.length <= 2) return p.join(".");
  const sld = /^(co|com|org|net|ac|gov|edu|or|ne|go)$/;
  if (p.length >= 3 && sld.test(p[p.length - 2])) return p.slice(-3).join(".");
  return p.slice(-2).join(".");
}

function splitWords(label: string) {
  const w: Record<string, number> = {};
  WORDS.forEach((x) => (w[x] = 1));
  const out: string[] = [];
  let buf = "", i = 0;
  const low = label.toLowerCase();
  while (i < low.length) {
    let found = "";
    for (let L = Math.min(14, low.length - i); L >= 3; L--) {
      const p = low.substr(i, L);
      if (w[p]) { found = p; break; }
    }
    if (found) { if (buf) { out.push(buf); buf = ""; } out.push(found); i += found.length; }
    else { buf += low.charAt(i); i++; }
  }
  if (buf) out.push(buf);
  const res: string[] = [];
  out.forEach((t) => { if (t.length >= 4 && res.indexOf(t) < 0) res.push(t); });
  return res;
}

async function timed(url: string, ms: number, init?: RequestInit) {
  const c = new AbortController();
  const to = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(url, {
      ...(init || {}),
      redirect: "follow",
      signal: c.signal,
      headers: {
        "user-agent": UA,
        "accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "accept-language": "en-US,en;q=0.9",
        ...((init && init.headers) || {}),
      },
    });
  } finally {
    clearTimeout(to);
  }
}

function absUrls(html: string, base: string): string[] {
  const out: string[] = [];
  const re = /href="(https?:\/\/[^"#\s]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (out.indexOf(m[1]) < 0) out.push(m[1]);
    if (out.length > 400) break;
  }
  void base;
  return out;
}

type Engine = { name: string; url: (q: string) => string; pick: (html: string) => string[] };

const ENGINES: Engine[] = [
  {
    name: "duckduckgo",
    url: (q) => "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(q),
    pick: (html) => {
      if (/anomaly|unusual traffic|are you a robot/i.test(html)) return [];
      if (html.indexOf("result__a") < 0) return [];
      const out: string[] = [];
      const re = /uddg=([^&"]+)/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(html))) {
        try {
          const u = decodeURIComponent(m[1]);
          if (u.startsWith("http") && out.indexOf(u) < 0) out.push(u);
        } catch (_e) { /* skip */ }
      }
      return out;
    },
  },
  {
    name: "ddg-lite",
    url: (q) => "https://lite.duckduckgo.com/lite/?q=" + encodeURIComponent(q),
    pick: (html) => {
      const out: string[] = [];
      const re = /uddg=([^&"]+)/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(html))) {
        try {
          const u = decodeURIComponent(m[1]);
          if (u.startsWith("http") && out.indexOf(u) < 0) out.push(u);
        } catch (_e) { /* skip */ }
      }
      return out;
    },
  },
  {
    name: "marginalia",
    url: (q) => "https://search.marginalia.nu/search?query=" + encodeURIComponent(q),
    pick: (html) => absUrls(html, "https://search.marginalia.nu"),
  },
  {
    name: "mojeek",
    url: (q) => "https://www.mojeek.com/search?q=" + encodeURIComponent(q),
    pick: (html) => absUrls(html, "https://www.mojeek.com"),
  },
  {
    name: "brave",
    url: (q) => "https://search.brave.com/search?q=" + encodeURIComponent(q),
    pick: (html) => absUrls(html, "https://search.brave.com"),
  },
];

async function webSearch(q: string, deadline: number): Promise<{ hits: string[]; engines: string[] }> {
  const hits: string[] = [];
  const engines: string[] = [];
  for (const e of ENGINES) {
    if (Date.now() > deadline) break;
    try {
      const r = await timed(e.url(q), 8000);
      if (!r.ok) continue;
      const html = (await r.text()).slice(0, 500000);
      const got = e.pick(html);
      if (!got.length) continue;
      engines.push(e.name);
      got.forEach((u) => { if (hits.indexOf(u) < 0) hits.push(u); });
      if (hits.length >= 25) break;
    } catch (_e) { /* next engine */ }
  }
  return { hits, engines };
}

function junkPhone(d: string) {
  if (d.length < 9 || d.length > 15) return true;
  if (/^(\d)\1+$/.test(d)) return true;
  if (d === "2147483647" || d === "255255255") return true;
  if (/^(19|20)\d{6,}$/.test(d)) return true; // years + dates like 20241127
  return false;
}

function extract(html: string, host: string) {
  const emails: string[] = [];
  const er = /[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/gi;
  let m: RegExpExecArray | null;
  while ((m = er.exec(html))) {
    const e = m[0].toLowerCase();
    if (/\.(png|jpg|jpeg|gif|webp|svg|css|js)$/.test(e)) continue;
    if (e.indexOf("@2x") > -1 || e.indexOf("sentry") > -1 || e.indexOf("example.") > -1) continue;
    if (e.indexOf("wixpress") > -1 || e.indexOf("domain.com") > -1) continue;
    const d = e.split("@")[1] || "";
    const fits = d === host || host.endsWith("." + d) || d.endsWith("." + host) ||
      d.split(".")[0] === host.split(".")[0];
    if (!fits) continue;
    if (emails.indexOf(e) < 0) emails.push(e);
    if (emails.length >= 4) break;
  }
  const tel: string[] = [];
  const tr = /href="tel:([^"]+)"/g;
  while ((m = tr.exec(html))) {
    const digits = m[1].replace(/[^\d+]/g, "");
    const d = digits.replace(/\D/g, "");
    if (junkPhone(d)) continue;
    if (tel.indexOf(digits) < 0) tel.push(digits);
    if (tel.length >= 4) break;
  }
  const wa: string[] = [];
  const pushWa = (raw: string) => {
    const d = String(raw || "").replace(/[^\d]/g, "").replace(/^00/, "");
    if (junkPhone(d)) return;
    if (!bizMobile(d)) return;
    if (wa.indexOf(d) < 0 && wa.length < 3) wa.push(d);
  };
  // أي شكل من أشكال لينكات واتساب المنشورة
  const wr = /(?:wa\.me\/(?:%2B|\+)?|(?:api|web|www)?\.?whatsapp\.com\/send\/?\?(?:[^"'<>\s]*?&)?phone=|whatsapp:\/\/send\?phone=)(\d{8,16})/gi;
  while ((m = wr.exec(html))) pushWa(m[1]);
  // أرقام مكتوبة في خصائص واتساب/تليفون مخصصة
  const ar2 = /data-(?:wa|whatsapp|phone|tel)[a-z-]*\s*=\s*["']([+\d\s\-()]{8,20})["']/gi;
  while ((m = ar2.exec(html))) pushWa(m[1]);
  // JSON-LD telephone
  const jr = /"telephone"\s*:\s*"([+\d\s\-()]{8,20})"/gi;
  const ldPhones: string[] = [];
  while ((m = jr.exec(html))) {
    const d = m[1].replace(/[^\d]/g, "");
    if (!junkPhone(d)) ldPhones.push(d);
  }
  // numbers written in international format only (+ then 9-14 digits)
  const ir = /(?:^|[^\d+])\+(\d{1,3}[\s\-.]?\d{5,12})(?!\d)/g;
  while ((m = ir.exec(html))) {
    const raw = m[1].replace(/[\s\-.]/g, "");
    const d = raw.replace(/\D/g, "");
    if (junkPhone(d)) continue;
    const val = "+" + d;
    if (tel.indexOf(val) < 0 && wa.indexOf(d) < 0) tel.push(val);
    if (tel.length >= 4) break;
  }
  const social: Record<string, string> = {};
  const sr = /https?:\/\/(?:www\.)?(linkedin\.com\/company\/[A-Za-z0-9\-_%.]+|facebook\.com\/[A-Za-z0-9\-_.%]+|instagram\.com\/[A-Za-z0-9\-_.%]+|(?:twitter|x)\.com\/[A-Za-z0-9\-_.%]+|tiktok\.com\/@[A-Za-z0-9\-_.%]+|youtube\.com\/(?:@|c\/|channel\/)[A-Za-z0-9\-_.%]+)/gi;
  while ((m = sr.exec(html))) {
    const url = m[0];
    const k = /linkedin/i.test(url) ? "linkedin" : /facebook/i.test(url) ? "facebook" : /instagram/i.test(url) ? "instagram" : /(twitter|x)\.com/i.test(url) ? "x" : /tiktok/i.test(url) ? "tiktok" : "youtube";
    if (!social[k]) social[k] = url;
  }
  // أرقام موبايل دولية مش منشور لها لينك واتساب: نعرضها كـ"جرّب واتساب"
  const waGuess: string[] = [];
  const mobileLike = (raw: string) => {
    let d = String(raw || "").replace(/[^\d]/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (junkPhone(d)) return "";
    if (d.length > 15) return "";
    // أرقام مجانية/أرضية أمريكية مش واتساب
    if (/^1(800|833|844|855|866|877|888)/.test(d)) return "";
    if (/^0/.test(d)) return ""; // أرقام محلية من غير كود دولة
    const nat = d.replace(/^(20|966|971|974|965|973|968|962|961|964|967|963|970|249|218|216|213|212|254|233|251|27|255|256|90|91|92|880|62|60|65|63|66|84|86|81|82|94|44|49|33|34|39|31|32|46|47|45|48|351|353|41|43|30|7|380|1|52|55|54|57|56|51|61|64)/, "");
    // أرقام موبايل الخليج ومصر بتبدأ بـ 5، وأرقام موبايل كتير بتبدأ 6/7/9
    if (!/^[5-9]/.test(nat)) return "";
    if (nat.length < 8 || nat.length > 11) return "";
    return d;
  };
  const addGuess = (raw: string) => {
    const d = mobileLike(raw);
    if (!d) return;
    if (wa.indexOf(d) < 0 && waGuess.indexOf(d) < 0 && waGuess.length < 3) waGuess.push(d);
  };
  tel.forEach(addGuess);
  ldPhones.forEach(addGuess);
  const tm = /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']{2,80})["']/i.exec(html) ||
    /<title[^>]*>([\s\S]{2,160}?)<\/title>/i.exec(html);
  const title = tm ? tm[1].replace(/\s+/g, " ").trim() : "";
  return { emails, tel, wa, waGuess, social, title };
}

async function siteChannels(url: string, host: string, deadline: number) {
  const out = { emails: [] as string[], tel: [] as string[], wa: [] as string[], waGuess: [] as string[], social: {} as Record<string, string>, title: "", ok: false };
  const base = url.replace(/\/$/, "");
  const paths = ["", "/contact", "/contact-us", "/about", "/ar/contact", "/en/contact"];
  let firstHtml = "";
  for (const p of paths) {
    if (Date.now() > deadline) break;
    try {
      const r = await timed(url.replace(/\/$/, "") + p, 5000);
      if (!r.ok) continue;
      const ct = r.headers.get("content-type") || "";
      if (ct.indexOf("html") < 0 && ct.indexOf("text") < 0) continue;
      const html = (await r.text()).slice(0, 400000);
      out.ok = true;
      if (!firstHtml) firstHtml = html;
      const e = extract(html, host);
      if (!out.title && e.title) out.title = e.title;
      e.waGuess.forEach((x) => { if (out.waGuess.length < 3 && out.waGuess.indexOf(x) < 0) out.waGuess.push(x); });
      e.emails.forEach((x) => { if (out.emails.length < 4 && out.emails.indexOf(x) < 0) out.emails.push(x); });
      e.tel.forEach((x) => { if (out.tel.length < 4 && out.tel.indexOf(x) < 0) out.tel.push(x); });
      e.wa.forEach((x) => { if (out.wa.length < 3 && out.wa.indexOf(x) < 0) out.wa.push(x); });
      Object.keys(e.social).forEach((k) => { if (!out.social[k]) out.social[k] = e.social[k]; });
      if (out.emails.length && (out.tel.length || out.wa.length || Object.keys(out.social).length)) break;
    } catch (_e) { /* next path */ }
  }
  // لو لسه مفيش واتساب: نجرّب لينكات "اتصل بنا" الحقيقية اللي في الصفحة الرئيسية
  if (!out.wa.length && firstHtml && Date.now() < deadline) {
    const links = absUrls(firstHtml, base).filter((u) =>
      /(contact|kontakt|contacto|اتصل|تواصل|about|من-نحن)/i.test(u) &&
      hostOf(u) === host && u !== base && u !== base + "/"
    ).slice(0, 3);
    for (const u of links) {
      if (Date.now() > deadline) break;
      try {
        const r2 = await timed(u, 6000);
        if (!r2.ok) continue;
        const h2 = (await r2.text()).slice(0, 400000);
        const e2 = extract(h2, host);
        e2.wa.forEach((x) => { if (out.wa.length < 3 && out.wa.indexOf(x) < 0) out.wa.push(x); });
        e2.waGuess.forEach((x) => { if (out.waGuess.length < 3 && out.waGuess.indexOf(x) < 0) out.waGuess.push(x); });
        e2.tel.forEach((x) => { if (out.tel.length < 4 && out.tel.indexOf(x) < 0) out.tel.push(x); });
        if (!out.title && e2.title) out.title = e2.title;
        if (out.wa.length) break;
      } catch (_e) { /* next link */ }
    }
  }
  return out;
}

// أرقام مجانية/سنترالات/قصيرة: مش رقم بزنس على واتساب
function bizMobile(raw: string) {
  let d = String(raw || "").replace(/[^\d]/g, "");
  if (!d) return false;
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.length < 9 || d.length > 15) return false;
  if (/^0/.test(d)) return false;
  // 800/180/920/9000 وأرقام مجانية أمريكية
  const nat = d.replace(/^(20|966|971|974|965|973|968|962|961|964|967|963|970|249|218|216|213|212|254|233|251|27|255|256|90|91|92|880|62|60|65|63|66|84|86|81|82|94|44|49|33|34|39|31|32|46|47|45|48|351|353|41|43|30|7|380|1|52|55|54|57|56|51|61|64)/, "");
  if (/^(800|180|920|9000|8000|800|8\d{7})/.test(nat)) return false;
  if (/^(800|180|920)\d{4,}$/.test(nat)) return false;
  return true;
}

// جهات مش مشترين محتملين: حكومة/بنوك/طيران/اتصالات/جامعات/مستشفيات
const ENTITY_BAD = /\b(government|gov|ministry|authority|municipality|police|armed forces|army|navy|embassy|consulate|bank|banking|airline|airways|airport|telecom|telecommunication|telecommunications|university|college|institute|school|academy|hospital|clinic|chamber of commerce|stock exchange|central bank|electricity|water company|post office)\b|هيئة|وزارة|بنك|مصرف|طيران|مطار|اتصالات|جامعة|كلية|مستشفى|شرطة|بلدية|مجلس|كهرباء|مياه|بريد/i;

function isBuyerEntity(name: string, host: string) {
  const t = String(name || "") + " " + String(host || "");
  return !ENTITY_BAD.test(t);
}

// فك ترميز HTML entities في الأسماء
function decodeEnt(x: string) {
  return String(x || "")
    .replace(/&#(\d+);/g, (_m, d) => String.fromCharCode(+d))
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// اسم شركة حقيقي: عنوان الموقع، وإلا اسم Clearbit لو مش كلمة عامة، وإلا الدومين
function realName(title: string, cbName: string, host: string) {
  title = decodeEnt(title); cbName = decodeEnt(cbName);
  const clean = (x: string) => String(x || "").replace(/\s+/g, " ").trim();
  const strip = (x: string) =>
    clean(x)
      .replace(/\s*[|\-–—:•»]\s*(home|homepage|official site|official website|welcome|الرئيسية|الصفحة الرئيسية)\s*$/i, "")
      .split(/\s*[|•»]\s*/)[0]
      .replace(/\s*[-–—]\s*[^-–—]{0,40}$/, "")
      .trim();
  const generic = (x: string) => {
    const w = x.toLowerCase().replace(/[^a-z\u0600-\u06FF ]/g, "").trim();
    if (!w || w.length < 3) return true;
    if (WORDS.indexOf(w) > -1) return true;
    if (["home", "welcome", "index", "official", "site", "website", "untitled"].indexOf(w) > -1) return true;
    return false;
  };
  const t = strip(title);
  if (t && !generic(t) && t.length <= 70) return t;
  const c = clean(cbName);
  if (c && !generic(c)) return c.replace(/\b\w/g, (m) => m.toUpperCase());
  if (t && t.length <= 70) return t;
  const h = host.split(".")[0].replace(/[-_]/g, " ");
  return h.replace(/\b\w/g, (m) => m.toUpperCase());
}

async function clearbit(q: string): Promise<{ url: string; name: string }[]> {
  try {
    const r = await timed("https://autocomplete.clearbit.com/v1/companies/suggest?query=" + encodeURIComponent(q), 5000);
    if (!r.ok) return [];
    const arr = await r.json();
    return (arr || []).filter((x: any) => x && x.domain).map((x: any) => ({ url: "https://" + String(x.domain), name: String(x.name || "") }));
  } catch (_e) {
    return [];
  }
}

async function searchapi(q: string): Promise<string[]> {
  if (!SEARCHAPI_KEY || SEARCHAPI_KEY.indexOf("__") === 0) return [];
  try {
    const u = "https://www.searchapi.io/api/v1/search?engine=google&num=20&api_key=" + encodeURIComponent(SEARCHAPI_KEY) + "&q=" + encodeURIComponent(q);
    const r = await timed(u, 9000, { headers: { accept: "application/json" } });
    if (!r.ok) return [];
    const j = await r.json();
    const list = (j && j.organic_results) || [];
    return list.map((x: any) => String(x.link || "")).filter((x: string) => x.startsWith("http"));
  } catch (_e) {
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const t0 = Date.now();
  let body: any = {};
  try { body = await req.json(); } catch (_e) { body = {}; }
  const raw = String(body.domain || body.q || "").trim().toLowerCase();
  const cc = String(body.cc || "").toUpperCase();
  const market = String(body.market || CC[cc] || "").trim();
  const limit = Math.min(Number(body.limit || 20) || 20, 30);
  const bare = raw.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  const label = (bare.split(".")[0] || "").replace(/[^a-z0-9]/g, "");
  if (!label) return j({ ok: false, error: "no domain" }, 400);

  const key = label + "|" + cc + "|" + market + "|" + limit;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return j({ ...(hit.data as object), cached: true, ms: Date.now() - t0 });

  const terms: string[] = [label];
  splitWords(label).forEach((p) => { if (p !== label && terms.indexOf(p) < 0) terms.push(p); });
  const core = terms.filter((t) => t !== label).slice(0, 4);
  const phrase = core.join(" ");
  const queries: string[] = [];
  if (market) queries.push(`${phrase} company ${market} contact email`);
  queries.push(`${phrase} company contact email`);
  if (cc) queries.push(`site:*.${cc.toLowerCase()} ${phrase} contact`);
  if (core[0]) queries.push(`"${core.join(" ")}" companies ${market || ""}`.trim());
  const useQueries = queries.slice(0, 4);

  const found: string[] = [];
  const named: { url: string; name: string }[] = [];
  const sources: any[] = [];
  const searchDeadline = t0 + 14000;

  // 1) real web search (DuckDuckGo html / lite, then others). Best effort: shared IPs get challenged.
  for (const q of useQueries.slice(0, 2)) {
    if (Date.now() > searchDeadline) break;
    const r = await webSearch(q, searchDeadline);
    let added = 0;
    r.hits.forEach((u) => { if (found.indexOf(u) < 0) { found.push(u); added++; } });
    sources.push({ name: r.engines.join("+") || "web:none", q, returned: r.hits.length, new: added });
    if (r.engines.length) break;
  }

  // 2) Wikipedia article titles for the phrase -> Clearbit gives each company's domain
  if (Date.now() < searchDeadline) {
    try {
      const wq = phrase + " company";
      const wr = await timed("https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(wq) + "&srlimit=8&format=json&origin=*", 6000);
      if (wr.ok) {
        const wj = await wr.json();
        const titles: string[] = ((wj && wj.query && wj.query.search) || []).map((x: any) => String(x.title || ""));
        let added = 0;
        for (const t of titles.slice(0, 8)) {
          const hits2 = await clearbit(t);
          hits2.forEach((h) => { if (found.indexOf(h.url) < 0) { found.push(h.url); named.push({ url: h.url, name: h.name }); added++; } });
        }
        sources.push({ name: "wikipedia+clearbit", q: wq, returned: titles.length, new: added });
      }
    } catch (_e) { /* ignore */ }
  }

  // 3) Clearbit company-name autocomplete straight off the words (+ market variants)
  {
    let added = 0;
    const variants: string[] = [];
    [phrase, ...terms.slice(0, 4)].forEach((t) => { if (t) variants.push(t); });
    terms.slice(0, 3).forEach((t) => {
      if (market) variants.push(t + " " + market);
      variants.push(t + " company");
    });
    for (const t of variants) {
      if (Date.now() > searchDeadline + 6000) break;
      const hits2 = await clearbit(t);
      hits2.forEach((h) => { if (found.indexOf(h.url) < 0) { found.push(h.url); named.push({ url: h.url, name: h.name }); added++; } });
    }
    sources.push({ name: "clearbit", q: phrase || label, returned: found.length, new: added });
  }

  // 4) Wikipedia titles per word -> Clearbit domains (cheap, dependable)
  if (Date.now() < searchDeadline + 6000) {
    let added = 0, titlesAll = 0;
    for (const t of terms.slice(1, 4)) {
      if (!t) continue;
      try {
        const wr2 = await timed("https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
          encodeURIComponent(t + " company " + market) + "&srlimit=10&format=json&origin=*", 6000);
        if (!wr2.ok) continue;
        const wj2 = await wr2.json();
        const titles2: string[] = ((wj2 && wj2.query && wj2.query.search) || []).map((x: any) => String(x.title || ""));
        titlesAll += titles2.length;
        for (const tt of titles2.slice(0, 10)) {
          const hits3 = await clearbit(tt);
          hits3.forEach((h) => { if (found.indexOf(h.url) < 0) { found.push(h.url); named.push({ url: h.url, name: h.name }); added++; } });
        }
      } catch (_e) { /* next term */ }
    }
    sources.push({ name: "wikipedia:terms", q: terms.slice(1, 4).join(" / "), returned: titlesAll, new: added });
  }

  // SearchApi (paid-free allowance): only when the free sources came back thin
  if (cc || found.length < 40) {
    const q = queries[0];
    const got = await searchapi(q);
    let added = 0;
    got.forEach((u) => { if (found.indexOf(u) < 0) { found.push(u); added++; } });
    sources.push({ name: "searchapi", q, returned: got.length, new: added });
  }

  const seen = new Set<string>();
  const seenName = new Set<string>();
  const normName = (x: string) => String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const cands: { url: string; host: string; score: number }[] = [];
  found.forEach((u) => {
    const h = hostOf(u);
    if (!h) return;
    const rd = regDom(h);
    if (!rd || rd.indexOf(".") < 0) return;
    if (SKIP_HOSTS.some((s) => rd === s || rd.endsWith("." + s))) return;
    if (seen.has(rd)) return;
    seen.add(rd);
    const nm = (named.find((n) => hostOf(n.url) === h) || { name: "" }).name.toLowerCase();
    const nmKey = normName(nm || h);
    if (nm && seenName.has(nmKey)) return;
    if (nm) seenName.add(nmKey);
    let score = 0;
    terms.forEach((t) => { if (h.indexOf(t) > -1 || nm.indexOf(t) > -1) score += 2; });
    if (h.indexOf(label) > -1 || nm.indexOf(label) > -1) score += 4;
    if (cc && h.endsWith("." + cc.toLowerCase())) score += 6;
    if (score <= 0) return; // unrelated page: drop it
    cands.push({ url: "https://" + rd, host: rd, score, name: nm });
  });
  cands.sort((a, b) => b.score - a.score);

  const buyers: any[] = [];
  const queue = cands.slice(0, 70);
  let checked = 0;
  const fetchDeadline = Date.now() + 30000;
  async function worker() {
    while (queue.length && buyers.length < limit && Date.now() < fetchDeadline) {
      const c = queue.shift()!;
      checked++;
      const ch = await siteChannels(c.url, c.host, fetchDeadline);
      const total = ch.emails.length + ch.tel.length + ch.wa.length + ch.waGuess.length + Object.keys(ch.social).length;
      const nm = realName(ch.title, (c as any).name, c.host);
      if (total > 0 && isBuyerEntity(nm, c.host)) {
        buyers.push({
          name: nm,
          host: c.host,
          url: c.url,
          emails: ch.emails,
          tel: ch.tel,
          wa: ch.wa,
          wa_guess: ch.waGuess,
          social: ch.social,
          channels: total,
          score: c.score,
          market_hit: !!(cc && (
            c.host.endsWith("." + cc.toLowerCase()) ||
            (DIAL[cc] && (ch.tel || []).some((t) => t.replace(/[^\d]/g, "").indexOf(DIAL[cc]) === 0)) ||
            (market && (ch.emails || []).some((e) => e.toLowerCase().indexOf(market.toLowerCase().replace(/[^a-z]/g, "")) > -1))
          )),
        });
      }
    }
  }
  const ws = [];
  for (let i = 0; i < 10; i++) ws.push(worker());
  await Promise.all(ws);
  buyers.sort((a, b) => (b.market_hit ? 1 : 0) - (a.market_hit ? 1 : 0) || b.score - a.score || b.channels - a.channels);

  const out = {
    ok: true,
    domain: bare,
    market: market || "all",
    terms,
    queries: useQueries,
    sources,
    candidates: cands.length,
    checked,
    buyers,
    in_market: buyers.filter((b) => b.market_hit).length,
    ms: Date.now() - t0,
  };
  cache.set(key, { at: Date.now(), data: out });
  return j(out);
});
