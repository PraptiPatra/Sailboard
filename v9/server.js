/* Sailboard v9 server. No dependencies; Node 18+.
 *
 * - Serves the v9 front end (index.html, assets/, samples/) and nothing else.
 * - Keeps the Gemini key on the server. The browser never sees it.
 * - Access code login (SAILBOARD_ACCESS_CODE) so a public URL can't be used to spend the quota.
 * - /api/chat      copilot, streamed
 * - /api/extract   turn a PDF or image into text
 * - /api/analyze   build a client profile, refresh one section, or read a transcript (JSON out)
 *
 * Config comes from environment variables, or from v9/.env when running locally:
 *   GEMINI_API_KEY (required for AI), SAILBOARD_ACCESS_CODE, SESSION_SECRET, GEMINI_MODEL, PORT,
 *   ALLOWED_ORIGINS (other sites whose pages may call this API, e.g. the GitHub Pages copy)
 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

/* ---------- config ---------- */
(function loadEnv(file) {
  try { fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach(function (l) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && process.env[m[1]] == null) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }); } catch (e) {}
})(path.join(__dirname, '.env'));
const KEY = process.env.GEMINI_API_KEY || '';
const CODE = process.env.SAILBOARD_ACCESS_CODE || '';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const PORT = +process.env.PORT || 8787;
/* Pages served from another site (GitHub Pages) call the API cross-origin and sign in with a bearer token. */
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://praptipatra.github.io').split(',').map(function (o) { return o.trim().replace(/\/$/, ''); }).filter(Boolean);
const GEM = 'https://generativelanguage.googleapis.com/v1beta/';
/* Tried in order on every call; a busy (503), retired (404) or slow model falls through to the next. */
const MODELS = (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : []).concat(['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest']).filter(function (m, i, a) { return a.indexOf(m) === i; });
let MODEL = MODELS[0];
const ROOT = __dirname, PUBLIC = ['index.html', 'assets', 'samples'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

/* ---------- sessions: signed cookie, no server storage ---------- */
function sign(v) { return crypto.createHmac('sha256', SECRET).update(v).digest('base64url'); }
function makeSession(email) { const p = Buffer.from(JSON.stringify({ e: email, t: Date.now() })).toString('base64url'); return p + '.' + sign(p); }
function readSession(req) {
  const bearer = (req.headers.authorization || '').match(/^Bearer\s+([\w.-]+)$/);
  const m = bearer || (req.headers.cookie || '').match(/(?:^|;\s*)sb_session=([^;]+)/); if (!m) return null;
  const [p, s] = m[1].split('.'); if (!p || !s) return null;
  const a = Buffer.from(sign(p)), b = Buffer.from(s); if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return Date.now() - o.t < 30 * 864e5 ? o : null; } catch (e) { return null; }
}
function sameCode(x) { const a = crypto.createHash('sha256').update(String(x || '')).digest(), b = crypto.createHash('sha256').update(CODE).digest(); return crypto.timingSafeEqual(a, b); }

/* ---------- rate limits (per session, in memory) ---------- */
const hits = new Map();
function limited(id) {
  const now = Date.now(), h = hits.get(id) || { m: [], d: 0, day: new Date().toDateString() };
  if (h.day !== new Date().toDateString()) { h.d = 0; h.day = new Date().toDateString(); }
  h.m = h.m.filter(function (t) { return now - t < 60000; });
  if (h.m.length >= 15) return 'Too many AI requests this minute. Wait a moment.';
  if (h.d >= 400) return 'Daily AI limit for this login reached.';
  h.m.push(now); h.d++; hits.set(id, h); return null;
}
const loginTries = new Map();

/* ---------- Gemini ---------- */
function gemini(model, body, opts) {
  const ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, (opts && opts.timeout) || 120000);
  return fetch(GEM + 'models/' + encodeURIComponent(model) + ':' + ((opts && opts.stream) ? 'streamGenerateContent?alt=sse' : 'generateContent'), {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body), signal: ctl.signal
  }).then(function (r) {
    if (opts && opts.stream) clearTimeout(timer); /* streams may run long once they start */
    else if (r.ok) return r.text().then(function (t) { clearTimeout(timer); return new Response(t, { status: r.status }); });
    else clearTimeout(timer);
    return r;
  }, function (e) { clearTimeout(timer); throw e; });
}
/* Try the last model that worked first, then the rest of the list. */
async function callGemini(body, opts) {
  const order = [MODEL].concat(MODELS.filter(function (m) { return m !== MODEL; }));
  let last;
  for (const m of order) {
    try {
      const r = await gemini(m, body, opts);
      if (r.ok || r.status === 429 || r.status === 400 || r.status === 403) { if (r.ok) MODEL = m; return { r: r, model: m }; }
      last = { r: r, model: m }; console.log('Model', m, 'returned', r.status, '- trying the next one');
    } catch (e) { console.log('Model', m, e.name === 'AbortError' ? 'timed out' : e.message, '- trying the next one'); last = last || { err: e }; }
  }
  if (last && last.r) return last;
  throw httpErr(504, 'Gemini is busy or not answering right now. Try again in a minute.');
}
function errText(status, j) {
  const m = (j && j.error && j.error.message) || ('HTTP ' + status);
  if (status === 429) return 'The free Gemini quota is used up for now. Try again in a minute.';
  if (status === 403 || /api key/i.test(m)) return 'The server\'s Gemini key was not accepted.';
  if (status === 503) return 'Gemini is busy right now. Try again in a minute.';
  return 'Gemini error: ' + m.slice(0, 200);
}
function textOf(j) { const c = (j.candidates || [])[0]; return ((c && c.content && c.content.parts) || []).filter(function (p) { return p.text && !p.thought; }).map(function (p) { return p.text; }).join(''); }
async function generateJSON(system, parts, maxTokens) {
  const g = await callGemini({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: parts }], generationConfig: { temperature: 0.2, maxOutputTokens: maxTokens || 16384, responseMimeType: 'application/json' } }, { timeout: 150000 });
  const j = await g.r.json().catch(function () { return {}; });
  if (!g.r.ok) throw httpErr(g.r.status === 429 ? 429 : 502, errText(g.r.status, j));
  const t = textOf(j); let out;
  try { out = JSON.parse(t); } catch (e) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a >= 0 && b > a) { try { out = JSON.parse(t.slice(a, b + 1)); } catch (e2) {} } }
  if (!out || typeof out !== 'object') throw httpErr(502, 'The model did not return valid JSON. Try again.');
  out._model = g.model; return out;
}

/* ---------- prompts (the "analysis" lives on the server) ---------- */
const DIMS = 'team (Team & founder-market fit), market (Market), product (Product & technology), traction (Traction), competition (Competition), model (Business model), moat (Moat & defensibility), financials (Financials & unit economics)';
const TEAMS = 'founders, finance, tech, sales, growth, banker';
const COMMON = 'You are the analysis engine of Sailboard, a workspace for investment bankers preparing a mandate (usually a fundraise). Use the uploaded documents as the primary source. Never invent numbers, names or facts: if something is not in the documents, leave it out and list it as a gap. Every claim you make should be traceable to a document id from the list you are given. Write in plain, specific English a non-specialist can follow. Return only JSON.';
const SUMMARY_RULES = 'summary: ONE paragraph company summary, no figures at all. Cover, in order, as one connected paragraph: (1) what they do and for whom, one clear sentence a non-specialist would understand; (2) how they do it and who they depend on: the operating model plus any critical dependency; (3) how they make money; (4) how they differ from the obvious alternatives. discrepancy: if two sources conflict on something in the paragraph, one sentence saying which and what you went with; else "".';
const PROFILE_SCHEMA = '{"summary":string,"discrepancy":string,"sector":string,' +
  '"deal":[{"k":"Raise|Instrument|Use of funds|Timeline|Valuation expectation|Existing investors & cap table|Founder ambition","v":string,"status":"Confirmed|To confirm|Missing","doc":docId|null}],' +
  '"dimensions":[{"id":one of the 8 ids,"score":1-10,"summary":string,"facts":[{"t":what the client\'s materials say,"doc":docId,"loc":"e.g. Deck p.3 or Transcript 12:04"}],"tail":[{"t":tailwind in plain words,"so":"so what"}],"head":[{"t":headwind,"mit":mitigant}]}],' +
  '"greenFlags":[{"t":string,"doc":docId}],"redFlags":[{"t":string,"doc":docId}],' +
  '"questions":[{"type":"Data request|Information gap|Diligence|Push-back|Clarifying","team":one of [' + TEAMS + '],"dim":dimension id,"text":the question to send,"about":why it matters,"dp":true if the answer is a number}],' +
  '"figures":[{"name":string,"unit":string,"values":[{"period":"e.g. Oct 26, FY25, Q2 FY27","value":number}],"source":docId,"highlight":{"tone":"strong|improve|stress","why":string}|null}],' +
  '"gaps":[{"title":short,"detail":why we need it,"group":"data|info","team":one of [' + TEAMS + '],"priority":"Must-have|Will ask|Nice to have"}],' +
  '"competitors":[{"name":string,"kind":string,"geo":string,"overlap":string,"threat":"Low|Medium|High"}]}';
function docsBlock(docs) {
  let budget = 180000;
  return (docs || []).map(function (d) { const t = String(d.text || '').slice(0, Math.max(0, Math.min(40000, budget))); budget -= t.length; return '<doc id="' + d.id + '" title="' + String(d.title).replace(/"/g, "'") + '" type="' + d.type + '">\n' + (t || '(no text could be read)') + '\n</doc>'; }).join('\n\n');
}
function clientBlock(c) { return 'Client: ' + c.name + '\nWebsite: ' + (c.website || '-') + '\nMandate: ' + (c.goal || '-') + '\nOnboarding answers: ' + JSON.stringify(c.answers || {}) + '\nFounder: ' + (c.founder || '-') + '\nBanker notes: ' + (c.notes || '-') + '\nCompetitors given by the banker: ' + ((c.comps || []).map(function (x) { return x.name; }).join(', ') || '-'); }

async function analyze(b) {
  const docs = docsBlock(b.docs);
  if (b.task === 'profile') {
    const only = b.only ? ('Only fill these keys, return the others as empty: ' + b.only.join(', ') + '. ') : '';
    return generateJSON(COMMON, [{ text: clientBlock(b.client || {}) + '\n\nDocuments:\n' + docs + '\n\nBuild the client profile. ' + only + 'Return JSON exactly in this shape: ' + PROFILE_SCHEMA + '\nRules: ' + SUMMARY_RULES + ' dimensions: all 8 ids (' + DIMS + '), each with 1-3 tails, 1-3 heads and the client facts you found; score is your honest draft and low when evidence is thin. questions: 8-16, most important first. figures: every operating or financial number series you find (bookings, revenue, GMV, users, margins, take rate, burn...), values as plain numbers in the stated unit, at most 12 periods each, oldest first; mark 2-4 highlights. gaps: what is missing, data = numbers, info = everything else. deal: all 7 rows.' }]);
  }
  if (b.task === 'transcript') {
    return generateJSON(COMMON, [{ text: clientBlock(b.client || {}) + '\n\nOpen items we are waiting on:\n' + (b.open || []).map(function (o) { return '- id=' + o.id + ': ' + o.title + ' — ' + (o.detail || ''); }).join('\n') +
      '\n\nNumbers we already have, with where they came from:\n' + (b.known || []).map(function (k) { return '- ' + k.metric + ' = ' + k.value + ' (' + k.source + (k.doc ? ', doc ' + k.doc : '') + (k.quote ? ', says: "' + k.quote + '"' : '') + ')'; }).join('\n') +
      '\n\nNew call transcript (doc id ' + b.transcript.id + ', "' + b.transcript.title + '"):\n' + String(b.transcript.text || '').slice(0, 120000) +
      '\n\nRead the transcript. Return JSON: {"summary":"2-3 sentences on what the call settled","answers":[{"id":open item id,"value":"the answer in a few words","quote":"the exact transcript line"}],"conflicts":[{"metric":string,"newValue":string,"quote":"exact transcript line","previousValue":string,"previousSource":"where the earlier number came from","previousDoc":docId or null,"team":one of [' + TEAMS + '],"question":"a clarifying question to send the client"}],"newFacts":[{"t":string,"quote":string}]}. Only answer an open item if the transcript really answers it. A conflict is a number in the transcript that disagrees with a number we already have for the same thing; be strict.' }], 8192);
  }
  if (b.task === 'chatcheck') return { ok: true };
  throw httpErr(400, 'Unknown task');
}

/* ---------- http helpers ---------- */
function httpErr(code, msg) { const e = new Error(msg); e.code = code; return e; }
function send(res, code, obj, headers) { const s = JSON.stringify(obj); res.writeHead(code, Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers || {})); res.end(s); }
function body(req, max) {
  return new Promise(function (ok, fail) {
    let n = 0; const chunks = [];
    req.on('data', function (c) { n += c.length; if (n > max) { fail(httpErr(413, 'Upload too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', function () { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { fail(httpErr(400, 'Bad JSON')); } });
    req.on('error', fail);
  });
}
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/' || p === '') p = '/index.html';
  const rel = path.normalize(p).replace(/^[\\/]+/, '');
  if (rel.split(/[\\/]/).some(function (s) { return s.startsWith('.'); }) || !PUBLIC.some(function (pub) { return rel === pub || rel.startsWith(pub + path.sep) || rel.startsWith(pub + '/'); })) { res.writeHead(404); return res.end('Not found'); }
  const f = path.join(ROOT, rel);
  if (!f.startsWith(ROOT + path.sep)) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(f, function (err, data) {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': rel === 'index.html' ? 'no-cache' : 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}

/* ---------- routes ---------- */
const server = http.createServer(async function (req, res) {
  const url = new URL(req.url, 'http://x'), route = url.pathname;
  if (!route.startsWith('/api/')) return req.method === 'GET' ? serveStatic(req, res) : send(res, 405, { error: 'Method not allowed' });
  const origin = req.headers.origin;
  if (origin && ORIGINS.indexOf(origin) >= 0) {
    res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Expose-Headers', 'X-Model'); res.setHeader('Access-Control-Max-Age', '600');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  try {
    if (route === '/api/health') return send(res, 200, { ai: !!KEY, model: MODEL, models: MODELS, needsCode: !!CODE, signedIn: !!readSession(req) });
    if (req.method !== 'POST') return send(res, 405, { error: 'Use POST' });
    if (route === '/api/login') {
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress, t = loginTries.get(ip) || [];
      const recent = t.filter(function (x) { return Date.now() - x < 600000; }); if (recent.length >= 10) return send(res, 429, { error: 'Too many attempts. Try again in 10 minutes.' });
      const b = await body(req, 10000), email = String(b.email || '').trim().slice(0, 200);
      if (!/^[^@\s]+@[^@\s]+$/.test(email)) return send(res, 400, { error: 'Enter a work email.' });
      if (CODE && !sameCode(b.code)) { recent.push(Date.now()); loginTries.set(ip, recent); return send(res, 401, { error: 'That access code is not right.' }); }
      const secure = (req.headers['x-forwarded-proto'] || '').indexOf('https') === 0, tok = makeSession(email);
      return send(res, 200, { ok: true, token: tok }, { 'Set-Cookie': 'sb_session=' + tok + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000' + (secure ? '; Secure' : '') });
    }
    if (route === '/api/logout') return send(res, 200, { ok: true }, { 'Set-Cookie': 'sb_session=; Path=/; Max-Age=0' });
    const sess = readSession(req); if (!sess) return send(res, 401, { error: 'Please sign in again.' });
    if (!KEY) return send(res, 503, { error: 'AI is not configured on this server (no GEMINI_API_KEY).' });
    const lim = limited(sess.e); if (lim) return send(res, 429, { error: lim });

    if (route === '/api/chat') {
      const b = await body(req, 600000);
      const contents = (b.messages || []).slice(-14).map(function (m) { return { role: m.role === 'user' ? 'user' : 'model', parts: [{ text: String(m.text || '').slice(0, 8000) }] }; });
      if (!contents.length || contents[contents.length - 1].role !== 'user') return send(res, 400, { error: 'No question' });
      const system = 'You are the Sailboard copilot, helping an investment banker on the ' + String(b.client || 'client').slice(0, 100) + ' mandate. Answer ONLY from the workspace below; if something is not in it, say so and suggest which actionable or question would get it. Never invent numbers. When you use a number or claim, name the document or section it came from. Be concise: lead with the answer, then the why; short paragraphs or bullets in plain markdown.\n\n=== WORKSPACE ===\n' + String(b.context || '').slice(0, 300000);
      const g = await callGemini({ systemInstruction: { parts: [{ text: system }] }, contents: contents, generationConfig: { temperature: 0.3, maxOutputTokens: 4096 } }, { stream: true, timeout: 45000 });
      if (!g.r.ok) { const j = await g.r.json().catch(function () { return {}; }); return send(res, g.r.status === 429 ? 429 : 502, { error: errText(g.r.status, j) }); }
      const r = g.r; res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Model': g.model });
      const reader = r.body.getReader();
      req.on('close', function () { try { reader.cancel(); } catch (e) {} });
      for (;;) { const x = await reader.read(); if (x.done) break; res.write(Buffer.from(x.value)); }
      return res.end();
    }
    if (route === '/api/extract') {
      const b = await body(req, 20 * 1024 * 1024), mime = String(b.mime || '');
      if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(mime)) return send(res, 400, { error: 'Only PDF and images are read by the AI here.' });
      const g = await callGemini({ contents: [{ role: 'user', parts: [{ inlineData: { mimeType: mime, data: String(b.data || '') } }, { text: 'Transcribe this document to plain text for analysis. Keep every number, table row and heading. Mark each page as "--- p.N ---". For charts, write the values you can read. No commentary.' }] }], generationConfig: { temperature: 0, maxOutputTokens: 32768 } }, { timeout: 180000 });
      const j = await g.r.json().catch(function () { return {}; });
      if (!g.r.ok) return send(res, g.r.status === 429 ? 429 : 502, { error: errText(g.r.status, j) });
      return send(res, 200, { text: textOf(j), _model: g.model });
    }
    if (route === '/api/analyze') {
      const b = await body(req, 3 * 1024 * 1024);
      const out = await analyze(b);
      return send(res, 200, out);
    }
    return send(res, 404, { error: 'Not found' });
  } catch (e) {
    console.error(route, e.message);
    if (!res.headersSent) send(res, e.code && e.code >= 400 && e.code < 600 ? e.code : 500, { error: e.name === 'AbortError' ? 'Gemini took too long to answer. Try again.' : (e.message || 'Server error') });
    else res.end();
  }
});
server.requestTimeout = 0; server.headersTimeout = 60000;
server.listen(PORT, function () {
  console.log('Sailboard v9 on http://localhost:' + PORT + (KEY ? '' : '  (AI off: no GEMINI_API_KEY)') + (CODE ? '' : '  (no access code set: anyone with the URL can sign in)'));
});
