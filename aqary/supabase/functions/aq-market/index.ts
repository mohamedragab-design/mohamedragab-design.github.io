const SB = Deno.env.get('SUPABASE_URL')!;
const KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const T0 = Date.now();
const left = (ms: number) => ms - (Date.now() - T0);
const UA = 'AqaryWorld-DataBot/1.0 (+https://mohamedragab-design.github.io/aqary/)';

let UPERR = '';
async function up(table: string, rows: any[], conflict: string) {
  let done = 0;
  for (let i = 0; i < rows.length; i += 400) {
    const chunk = rows.slice(i, i + 400);
    const r = await fetch(`${SB}/rest/v1/${table}?on_conflict=${conflict}`, {
      method: 'POST',
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(chunk),
    });
    if (!r.ok) { const t = (await r.text()).slice(0, 200); UPERR = t; console.log('up err', table, t); }
    else done += chunk.length;
  }
  return done;
}

async function src(key: string, name: string, url: string, licence: string, rows: number, status: string, note: string) {
  await up('aq_sources', [{ key, name, url, licence, rows, status, note, last_run: new Date().toISOString() }], 'key');
}

function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

async function streamCsv(url: string, onRow: (r: string[]) => void, maxBytes = 400e6) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok || !res.body) throw new Error('http ' + res.status);
  const reader = res.body.getReader();
  const dec = new TextDecoder('utf-8');
  let buf = '', total = 0, head = true;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).replace(/\r$/, '');
      buf = buf.slice(idx + 1);
      if (head) { head = false; continue; }
      if (line) onRow(parseLine(line));
    }
    if (left(140000) < 20000) break;
  }
}

const med = (xs: number[]) => { if (!xs.length) return null; xs = xs.slice().sort((a, b) => a - b); const m = Math.floor(xs.length / 2); return xs.length % 2 ? xs[m] : Math.round((xs[m - 1] + xs[m]) / 2); };

async function jobUk() {
  const BASE = 'https://publicdata.landregistry.gov.uk/market-trend-data/house-price-index-data/';
  let MONTH = '';
  const now = new Date();
  for (let i = 0; i < 5 && !MONTH; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const tag = d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
    try {
      const h = await fetch(BASE + `Average-prices-${tag}.csv`, { method: 'HEAD', headers: { 'User-Agent': UA } });
      if (h.ok) MONTH = tag;
    } catch (_) { /* try next month */ }
  }
  if (!MONTH) MONTH = '2026-09';
  const PT: Record<string, string> = { Detached: 'house', Semi_Detached: 'house2', Terraced: 'terraced', Flat: 'flat' };
  const out: any[] = [];
  let rows = 0, err = '', latest = '';
  try {
    const r1 = await fetch(BASE + `Average-prices-${MONTH}.csv`, { headers: { 'User-Agent': UA } });
    if (!r1.ok) throw new Error('http ' + r1.status);
    const t1 = await r1.text();
    const L1 = t1.split('\n').map(parseLine);
    const h1 = L1[0];
    const iDate = h1.indexOf('Date'), iName = h1.indexOf('Region_Name'), iPrice = h1.indexOf('Average_Price'), iChg = h1.indexOf('Annual_Change');
    for (const r of L1.slice(1)) { if (r[iDate] > latest) latest = r[iDate]; }
    for (const r of L1.slice(1)) {
      if (r[iDate] !== latest || !r[iPrice]) continue;
      out.push({ source: 'uk', country: 'GB', area: r[iName], ptype: 'all', samples: null, med_price: Math.round(Number(r[iPrice])), currency: 'GBP', last_txn: latest, chg_pct: r[iChg] ? Number(r[iChg]) : null });
      rows++;
    }
    const r2 = await fetch(BASE + `Average-prices-Property-Type-${MONTH}.csv`, { headers: { 'User-Agent': UA } });
    if (r2.ok) {
      const L2 = (await r2.text()).split('\n').map(parseLine);
      const h2 = L2[0];
      for (const r of L2.slice(1)) {
        if (r[0] !== latest) continue;
        for (const k of Object.keys(PT)) {
          const ip = h2.indexOf(k + '_Average_Price');
          if (ip < 0 || !r[ip]) continue;
          const ic = h2.indexOf(k + '_Annual_Change');
          out.push({ source: 'uk', country: 'GB', area: r[1], ptype: PT[k], samples: null, med_price: Math.round(Number(r[ip])), currency: 'GBP', last_txn: latest, chg_pct: ic > 0 && r[ic] ? Number(r[ic]) : null });
          rows++;
        }
      }
    }
  } catch (e) { err = String(e).slice(0, 200); }
  const wrote = await up('aq_market', out, 'source,area,ptype');
  out.length && (UPERR = UPERR);
  await src('uk', 'HM Land Registry — UK House Price Index', 'https://www.gov.uk/government/statistical-data-sets/uk-house-price-index-data-downloads', 'Open Government Licence v3', rows, rows ? 'ok' : 'failed', err || ('month ' + latest + ', rows ' + wrote));
  return { rows, wrote, err, latest, uperr: UPERR };
}

const GOVS: [string, string][] = [['Cairo', 'cairo'], ['Giza', 'giza'], ['Alexandria', 'alexandria'], ['Qalyubia', 'qalyubia'], ['Port Said', 'portsaid'], ['Suez', 'suez'], ['Dakahlia', 'dakahlia'], ['Sharqia', 'sharqia'], ['Gharbia', 'gharbia'], ['Monufia', 'monufia'], ['Beheira', 'beheira'], ['Kafr el-Sheikh', 'kafrelsheikh'], ['Damietta', 'damietta'], ['Faiyum', 'faiyum'], ['Beni Suef', 'benisuef'], ['Minya', 'minya'], ['Asyut', 'asyut'], ['Sohag', 'sohag'], ['Qena', 'qena'], ['Luxor', 'luxor'], ['Aswan', 'aswan'], ['Red Sea', 'redsea'], ['Matrouh', 'matrouh'], ['Ismailia', 'ismailia'], ['North Sinai', 'northsinai'], ['South Sinai', 'southsinai'], ['New Valley', 'newvalley']];

async function jobOsm() {
  const out: any[] = [];
  let errSample = '';
  let done = 0;
  for (const [name, slug] of GOVS) {
    if (left(140000) < 25000) break;
    const q = `[out:json][timeout:20];area["name:en"="${name} Governorate"]["boundary"="administrative"]->.a;(node["office"="estate_agent"](area.a);way["office"="estate_agent"](area.a););out center tags;`;
    try {
      let j: any = null;
      for (const mir of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.osm.ch/api/interpreter']) {
        try {
          const r = await fetch(mir, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
            body: 'data=' + encodeURIComponent(q),
            signal: AbortSignal.timeout(22000),
          });
          const txt = await r.text();
          if (!txt.trim().startsWith('{')) { if (!errSample) errSample = txt.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').slice(0, 160); continue; }
          const jj = JSON.parse(txt);
          if ((jj.elements || []).length > 0) { j = jj; break; }
          if (!errSample) errSample = 'empty from ' + mir.split('/')[2];
        } catch (e) { if (!errSample) errSample = String(e).slice(0, 120); }
      }
      if (!j) { console.log('osm no data', slug); continue; }
      for (const el of (j.elements || [])) {
        const t = el.tags || {};
        const nm = t.name || t['name:en'] || t.operator;
        if (!nm) continue;
        const addr = [t['addr:street'], t['addr:housenumber'], t['addr:district'], t['addr:city']].filter(Boolean).join(' ');
        out.push({
          name: nm, gov: slug, address: addr || t['addr:full'] || null,
          phone: t.phone || t['contact:phone'] || null, website: t.website || t['contact:website'] || null,
          lat: el.lat || el.center?.lat || null, lon: el.lon || el.center?.lon || null,
          osm: `${el.type}/${el.id}`, source: 'osm',
        });
      }
      done++;
    } catch (e) { console.log('osm err', slug, String(e).slice(0, 120)); }
  }
  const wrote = await up('aq_agencies', out, 'osm');
  await src('osm', 'OpenStreetMap — real estate offices', 'https://www.openstreetmap.org', 'ODbL 1.0', out.length, out.length ? 'ok' : 'failed', `governorates ${done}/${GOVS.length}, rows ${wrote} ${errSample}`);
  return { rows: out.length, wrote, govs: done };
}

async function jobDubai() {
  const PAGE = 'https://www.dubaipulse.gov.ae/data/dld-transactions/dld_transactions-open';
  let note = '', rows = 0, wrote = 0, status = 'failed';
  try {
    const r = await fetch(PAGE, { headers: { 'User-Agent': UA } });
    const html = await r.text();
    const links = [...html.matchAll(/https?:\/\/[^"'\s]+?\.csv/gi)].map((m) => m[0]);
    const res = [...html.matchAll(/\/dataset\/[^"'\s]+\/resource\/[^"'\s]+\/download[^"'\s]*/gi)].map((m) => 'https://www.dubaipulse.gov.ae' + m[0]);
    const cands = [...new Set([...links, ...res])].slice(0, 3);
    if (!cands.length) note = 'no direct csv link on dataset page (download needs Dubai Pulse account)';
    for (const u of cands) {
      try {
        const h = await fetch(u, { method: 'HEAD', headers: { 'User-Agent': UA } });
        if (!h.ok) { note = 'csv link http ' + h.status; continue; }
        const cl = Number(h.headers.get('content-length') || 0);
        if (cl > 300e6) { note = `csv too large for scheduled sync (${Math.round(cl / 1e6)} MB)`; continue; }
        note = 'csv reachable but not parsed';
      } catch (e) { note = String(e).slice(0, 160); }
    }
  } catch (e) { note = String(e).slice(0, 160); }
  await src('dubai', 'Dubai Land Department — Open Data', PAGE, 'Dubai Pulse', rows, status, note);
  return { rows, wrote, note };
}

async function jobSa() {
  let note = '', rows = 0, wrote = 0, status = 'failed';
  const H = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15', Accept: 'application/json' };
  try {
    const r = await fetch('https://open.data.gov.sa/data/api/organizations?version=-1&organization=' + encodeURIComponent('وزارة العدل'), { headers: H, signal: AbortSignal.timeout(20000) });
    note = 'organizations http ' + r.status;
    const j = await r.json().catch(() => null);
    if (j) note += ' keys=' + Object.keys(j).slice(0, 5).join(',');
  } catch (e) { note = String(e).slice(0, 160); }
  await src('sa', 'Saudi Open Data — real estate transactions', 'https://open.data.gov.sa', 'Saudi Open Data Licence', rows, status, note);
  return { rows, note };
}


async function jobAjar() {
  const BASE = 'https://www.ajar-eg.com/api/public/units?limit=50';
  let url = BASE, pages = 0, rows: any[] = [], note = '', meta: any = {};
  while (url && pages < 25) {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
    if (!r.ok) { note = 'http ' + r.status; break; }
    const d = await r.json();
    meta = d.meta || {};
    for (const u of (d.data || [])) {
      const a = u.address || {};
      rows.push({ id: u.id, title: u.title, type: u.type, area: u.area, gov: a.governorate, city: a.city,
        district: a.district, price: u.price, currency: u.currency, period: u.pricePeriod, space: u.space,
        rooms: u.rooms, baths: u.bathrooms, furnished: u.furnished, status: u.status, image: u.image,
        url: u.url, source: 'ajar', updated_at: u.updatedAt });
    }
    pages++;
    url = meta.hasMore ? meta.next : '';
  }
  const wrote = rows.length ? await up('aq_units', rows, 'id') : 0;
  await src('ajar', 'أجّر (ajar-eg.com)', 'https://www.ajar-eg.com/data',
    'Public read API — attribution + unit link required', rows.length, wrote ? 'ok' : 'failed',
    note || `pages ${pages}, units ${rows.length}`);
  return { rows: rows.length, wrote, pages, note };
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const job = u.searchParams.get('job') || 'all';
  const out: any = {};
  try {
    if (job === 'uk' || job === 'all') out.uk = await jobUk();
    if (job === 'osm' || job === 'all') out.osm = await jobOsm();
    if (job === 'dubai' || job === 'all') out.dubai = await jobDubai();
    if (job === 'sa' || job === 'all') out.sa = await jobSa();
    if (job === 'ajar' || job === 'all') out.ajar = await jobAjar();
  } catch (e) { out.error = String(e).slice(0, 300); }
  out.ms = Date.now() - T0;
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
});
