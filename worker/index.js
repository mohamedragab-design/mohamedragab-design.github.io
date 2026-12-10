const SB = 'https://ggfszanqfmipjusvmyta.supabase.co/rest/v1/rpc/nf_feed';
const KEY = 'sb_publishable_e9vphZwluitGN0wxdQkEGQ_d9tN4Ikg';
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET,POST,OPTIONS'
};

function withCors(res) {
  const h = new Headers(res.headers);
  for (const k in CORS) h.set(k, CORS[k]);
  return new Response(res.body, { status: res.status, headers: h });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (url.pathname === '/health') {
      return withCors(new Response(JSON.stringify({ ok: true, t: new Date().toISOString() }), {
        headers: { 'content-type': 'application/json; charset=utf-8' }
      }));
    }
    const cache = caches.default;
    const cacheKey = new Request('https://nf-feed.internal/feed-v1', { method: 'GET' });
    const hit = await cache.match(cacheKey);
    if (hit) return withCors(hit);
    const up = await fetch(SB, {
      method: 'POST',
      headers: { 'content-type': 'application/json', apikey: KEY, authorization: 'Bearer ' + KEY },
      body: '{}'
    });
    if (!up.ok) {
      return withCors(new Response(JSON.stringify({ error: 'upstream', status: up.status }), {
        status: 502, headers: { 'content-type': 'application/json; charset=utf-8' }
      }));
    }
    const res = new Response(up.body, {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600, stale-while-revalidate=86400' }
    });
    ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return withCors(res);
  }
};
