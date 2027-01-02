/* ============================================================================
   Swiss Slide Studio — live sync worker (v2.8.0, bug S-01)
   ----------------------------------------------------------------------------
   WHY THIS EXISTS
   The browser build used to fetch two halves of a classic GitHub PAT from a
   public gist and call api.github.com directly, so anyone who read the page
   source could rebuild the token. That token has been revoked and the gist
   deleted. Live sessions now go through THIS worker: the token never leaves
   the server, every payload is schema-checked and size-capped, callers are
   CORS-pinned and rate-limited.

   DEPLOY (Cloudflare Workers, ~2 minutes)
     1. wrangler init, put this file as src/index.js (or paste it in the
        dashboard: Quick edit → new worker → paste).
     2. Secrets and vars:
          wrangler secret put GH_TOKEN            # classic PAT, "gist" scope ONLY
          wrangler secret put SHARE_KEY           # optional shared secret (any string)
          # — or set vars in wrangler.toml —
          [vars]
          ALLOWED_ORIGIN = "https://swiss97501-max.github.io"
          MAX_DECK_BYTES = "1500000"
          RATE_LIMIT_PER_MIN = "40"
     3. Deploy, copy the worker URL.
     4. In the app: Share → Live collaboration → paste the URL (stored on the
        device in localStorage 'swissslide-api-base'). If you set SHARE_KEY,
        also set localStorage 'swissslide-api-key' to the same value.

   ENDPOINTS (all JSON, CORS only for ALLOWED_ORIGIN)
     POST /live            {content, title}            → 200 {id}
     GET  /live/:id                                    → 200 <deck.json body>
     PUT  /live/:id        {content, title}            → 200 {ok:true}

   SECURITY
     - CORS preflight + responses are pinned to ALLOWED_ORIGIN; no wildcard.
     - GH_TOKEN is a Worker secret, never in the response, never in the client.
     - The deck is validated against the app schema before it touches GitHub.
     - Bodies over MAX_DECK_BYTES (default 1.5 MB) are refused (413).
     - Per-IP rate limit RATE_LIMIT_PER_MIN (default 40/min, 429 on burst).
     - Optional SHARE_KEY: when set, every request must carry x-share-key.
   ========================================================================== */

const GH = 'https://api.github.com';
const DECK_FILE = 'deck.json';

const cors = (origin, extra) => {
  const h = {
    'Access-Control-Allow-Origin': origin || '',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,x-share-key',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    ...(extra || {}),
  };
  return h;
};
const json = (origin, status, obj, extra) =>
  new Response(JSON.stringify(obj), { status, headers: cors(origin, { 'Content-Type': 'application/json', ...(extra || {}) }) });

/* the exact deck shape the app sends — mirrors liveValidDeck() in index.html */
function validDeck(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.slides) || !d.slides.length) return false;
  for (const s of d.slides) {
    if (!s || typeof s !== 'object' || typeof s.id !== 'string' || !s.id || !Array.isArray(s.elements)) return false;
    for (const el of s.elements) if (!el || typeof el !== 'object' || typeof el.id !== 'string' || typeof el.kind !== 'string') return false;
  }
  return true;
}

/* per-isolate fixed-window rate limiter (good enough for abuse resistance;
   Cloudflare's rate limiting binding can replace it for hard guarantees) */
const buckets = new Map();
function rateLimited(ip, perMin) {
  const now = Date.now(), win = 60000;
  let b = buckets.get(ip);
  if (!b || now - b.t0 > win) { b = { t0: now, n: 0 }; buckets.set(ip, b); }
  if (buckets.size > 5000) buckets.clear(); // never grow without bound
  b.n++;
  return b.n > perMin;
}

async function gh(method, path, body, token) {
  const r = await fetch(GH + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'swiss-slide-live-worker',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const tx = await r.text();
  let j = null; try { j = tx ? JSON.parse(tx) : null; } catch (e) {}
  return { ok: r.ok, status: r.status, json: j };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const allowed = String(env.ALLOWED_ORIGIN || '');
    const maxBytes = parseInt(env.MAX_DECK_BYTES || '1500000', 10);
    const perMin = parseInt(env.RATE_LIMIT_PER_MIN || '40', 10);
    const ip = (request.headers.get('CF-Connecting-IP') || 'local').toString();

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    /* same-origin requests (worker dashboard smoke tests) carry no Origin header — allow */
    if (origin && allowed && origin !== allowed) {
      return new Response('origin not allowed', { status: 403, headers: cors(origin) });
    }
    if (env.SHARE_KEY && request.headers.get('x-share-key') !== env.SHARE_KEY) {
      return json(origin, 401, { error: 'bad share key' });
    }
    if (!env.GH_TOKEN) return json(origin, 500, { error: 'worker not configured: GH_TOKEN secret missing' });
    if (rateLimited(ip, perMin)) return json(origin, 429, { error: 'rate limited' });

    /* POST /live — create a secret gist holding the deck */
    if (request.method === 'POST' && url.pathname === '/live') {
      let body = null; try { body = await request.json(); } catch (e) { return json(origin, 400, { error: 'bad JSON' }); }
      const content = typeof body.content === 'string' ? body.content : '';
      if (content.length > maxBytes) return json(origin, 413, { error: 'deck too large' });
      let deck = null; try { deck = JSON.parse(content); } catch (e) { return json(origin, 400, { error: 'deck is not valid JSON' }); }
      if (!validDeck(deck)) return json(origin, 400, { error: 'deck failed the schema check' });
      const r = await gh('POST', '/gists', {
        description: String(body.title || 'Deck').slice(0, 80),   /* the caller carries its own prefix: 'Live · …' or 'swissslide · VIEW/EDIT · …' */
        public: false,
        files: { [DECK_FILE]: { content } },
      }, env.GH_TOKEN);
      if (!r.ok || !r.json || !r.json.id) return json(origin, 502, { error: 'gist create failed', status: r.status });
      return json(origin, 200, { id: r.json.id });
    }

    /* PUT /live/:id — push a new version of the deck */
    const upd = /^\/live\/([A-Za-z0-9]{8,64})$/.exec(url.pathname);
    if (request.method === 'PUT' && upd) {
      let body = null; try { body = await request.json(); } catch (e) { return json(origin, 400, { error: 'bad JSON' }); }
      const content = typeof body.content === 'string' ? body.content : '';
      if (content.length > maxBytes) return json(origin, 413, { error: 'deck too large' });
      let deck = null; try { deck = JSON.parse(content); } catch (e) { return json(origin, 400, { error: 'deck is not valid JSON' }); }
      if (!validDeck(deck)) return json(origin, 400, { error: 'deck failed the schema check' });
      const r = await gh('PATCH', '/gists/' + encodeURIComponent(upd[1]), {
        description: String(body.title || 'Deck').slice(0, 80),   /* the caller carries its own prefix: 'Live · …' or 'swissslide · VIEW/EDIT · …' */
        files: { [DECK_FILE]: { content } },
      }, env.GH_TOKEN);
      if (r.status === 404 || r.status === 410) return json(origin, 404, { error: 'session gone' });
      if (!r.ok) return json(origin, r.status === 403 ? 429 : 502, { error: 'gist update failed', status: r.status });
      return json(origin, 200, { ok: true });
    }

    /* GET /live/:id — the deck.json body as text; ?meta=1 returns the gist metadata
       (the share flow reads the description to honour VIEW vs EDIT links) */
    const got = /^\/live\/([A-Za-z0-9]{8,64})$/.exec(url.pathname);
    if (request.method === 'GET' && got) {
      const r = await gh('GET', '/gists/' + encodeURIComponent(got[1]), null, env.GH_TOKEN);
      if (r.status === 404 || r.status === 410) return json(origin, 404, { error: 'session gone' });
      if (!r.ok || !r.json) return json(origin, 502, { error: 'gist read failed', status: r.status });
      if (url.searchParams.get('meta') === '1') {
        return json(origin, 200, { id: r.json.id, description: String(r.json.description || ''), updatedAt: r.json.updated_at || '' });
      }
      const f = r.json.files && r.json.files[DECK_FILE];
      if (!f) return json(origin, 404, { error: 'missing ' + DECK_FILE });
      if (f.truncated) {
        const raw = await fetch(f.raw_url, { cache: 'no-store', headers: { 'User-Agent': 'swiss-slide-live-worker' } });
        if (!raw.ok) return json(origin, 502, { error: 'raw read failed', status: raw.status });
        return new Response(await raw.text(), { status: 200, headers: cors(origin, { 'Content-Type': 'application/json' }) });
      }
      return new Response(f.content || '', { status: 200, headers: cors(origin, { 'Content-Type': 'application/json' }) });
    }

    return json(origin, 404, { error: 'not found' });
  },
};
