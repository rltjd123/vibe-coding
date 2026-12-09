// 서버 공용 함수 (Cloudflare Pages Functions)
const enc = new TextEncoder();
const dec = new TextDecoder();

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
export const err = (status, msg) => json({ error: msg }, status);

const b64u = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uDec = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const hmacKey = (secret) =>
  crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

export const isAdmin = (env, email) =>
  (env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).includes((email || '').toLowerCase());

// 다른 사이트에서 보낸 요청(CSRF) 차단
// 운영진(ADMIN_EMAILS)이 올린 앱에 staff 표시를 붙이고, 이메일은 응답에서 지운다
export const markStaff = (env, row) => { if (row) { row.staff = isAdmin(env, row.email) ? 1 : 0; delete row.email; } return row; };

export const sameOrigin = (request) => {
  const o = request.headers.get('origin');
  return !o || o === new URL(request.url).origin;
};

export async function makeSessionCookie(env, uid) {
  const body = b64u(enc.encode(JSON.stringify({ uid, exp: Date.now() + 30 * 86400e3 })));
  const sig = b64u(await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(body)));
  return `sid=${body}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}`;
}
export const clearSessionCookie = () => 'sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';

export async function getUser(request, env) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)sid=([^;]+)/);
  if (!m || !env.SESSION_SECRET) return null;
  const [body, sig] = m[1].split('.');
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), b64uDec(sig), enc.encode(body));
    if (!ok) return null;
    const p = JSON.parse(dec.decode(b64uDec(body)));
    if (!p.uid || p.exp < Date.now()) return null;
    const u = await env.DB.prepare('SELECT id, email, nickname FROM users WHERE id = ?').bind(p.uid).first();
    if (!u) return null;
    u.isAdmin = isAdmin(env, u.email);
    return u;
  } catch {
    return null;
  }
}

// 구글 로그인 토큰(ID 토큰) 검증
export async function verifyGoogle(idToken, env) {
  try {
    const [h, p, s] = String(idToken).split('.');
    const header = JSON.parse(dec.decode(b64uDec(h)));
    const payload = JSON.parse(dec.decode(b64uDec(p)));
    const res = await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } });
    const { keys } = await res.json();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk || header.alg !== 'RS256') return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64uDec(s), enc.encode(`${h}.${p}`));
    if (!ok) return null;
    if (payload.aud !== env.GOOGLE_CLIENT_ID) return null;
    if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) return null;
    if (payload.exp * 1000 < Date.now() || !payload.email_verified) return null;
    return payload;
  } catch {
    return null;
  }
}

export const newId = () => {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(10))].map((b) => abc[b % abc.length]).join('');
};

// ── 유저 앱 격리 ─────────────────────────────────────────────
// 유저가 올린 앱은 외부로 데이터를 보내지 못하고(connect-src 'none'),
// 사이트 쿠키·저장소에 접근하지 못하게(sandbox) 막은 상태로만 실행한다.
const CDN = 'https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com';
export const GAME_CSP =
  `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: data: ${CDN}; ` +
  `style-src 'unsafe-inline' ${CDN} https://fonts.googleapis.com; ` +
  `font-src data: https://fonts.gstatic.com ${CDN}; img-src data: blob:; media-src data: blob:; ` +
  `worker-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'`;
export const GAME_SANDBOX = 'allow-scripts allow-pointer-lock';

// 격리된 화면에서는 localStorage가 막혀 앱이 멈출 수 있어 임시 저장소로 바꿔 주고,
// 앱이 사이트에 점수를 알릴 수 있는 VG 도구를 넣어 준다 (Poki SDK 같은 방식, postMessage만 사용).
export const SHIM =
  "<script>(function(){function mem(){var d={};return{getItem:function(k){return k in d?d[k]:null}," +
  "setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}}," +
  "key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}" +
  "['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('x')}catch(e){" +
  "try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});" +
  "function send(t,v){try{parent.postMessage({__vg:1,type:t,value:v},'*')}catch(e){}}" +
  "window.VG={submitScore:function(n){n=Number(n);if(isFinite(n))send('score',n)}," +
  "gameStart:function(){send('start')},gameOver:function(){send('over')}};})();</" + "script>";
export function withShim(html) {
  const head = html.match(/<head[^>]*>/i);
  if (head) return html.replace(head[0], () => head[0] + SHIM);
  const doc = html.match(/<!doctype[^>]*>/i);
  if (doc) return html.replace(doc[0], () => doc[0] + SHIM);
  return SHIM + html;
}

// 검토자가 먼저 볼 수 있게 의심스러운 코드를 표시한다 (차단은 CSP가 한다).
export function autoFlags(html) {
  const rules = [
    ['외부 통신 코드', /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/],
    ['쿠키 접근', /document\.cookie/],
    ['광고 코드', /adsbygoogle|googlesyndication|doubleclick|adfit/i],
    ['결제·후원 링크', /toss\.me|paypal|buymeacoffee|kakaopay|patreon|stripe/i],
    ['채굴 의심', /coinhive|cryptonight|miner\.start/i],
    ['입력 양식', /<form[\s>]|type\s*=\s*["']?password/i],
    ['외부 링크', /<a\s[^>]*href\s*=\s*["']?https?:/i],
    ['허용 목록 밖 외부 파일', /(?:src|href)\s*=\s*["']https?:\/\/(?!cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i],
  ];
  return rules.filter(([, re]) => re.test(html)).map(([name]) => name).join(', ');
}

export const REQUIRED_CONSENTS = ['own', 'license', 'noads', 'privacy', 'safe', 'review'];
export const CONSENT_VERSION = '2026-12-v4';
export const LIMITS = { gameBytes: 5 * 1024 * 1024, logoBytes: 500 * 1024, perDay: 5, hideAtReports: 5, scoreGapMs: 3000 };

// ── 파일 저장소: R2(BUCKET)가 연결돼 있으면 R2, 아니면 KV를 쓴다 ──
export const files = (env) => ({
  async put(key, data, type) {
    if (env.BUCKET) return env.BUCKET.put(key, data, { httpMetadata: { contentType: type } });
    return env.KV.put(key, data, { metadata: { type } });
  },
  async text(key) {
    if (env.BUCKET) { const o = await env.BUCKET.get(key); return o ? o.text() : null; }
    return env.KV.get(key, 'text');
  },
  async raw(key) {
    if (env.BUCKET) { const o = await env.BUCKET.get(key); return o ? { body: o.body, type: o.httpMetadata?.contentType } : null; }
    const r = await env.KV.getWithMetadata(key, 'arrayBuffer');
    return r.value ? { body: r.value, type: r.metadata?.type } : null;
  },
  async del(keys) {
    if (env.BUCKET) return env.BUCKET.delete(keys);
    for (const k of keys) await env.KV.delete(k);
  },
  async list(prefix) {
    if (env.BUCKET) { const r = await env.BUCKET.list({ prefix, limit: 1000 }); return r.objects.map((o) => o.key); }
    const r = await env.KV.list({ prefix, limit: 1000 }); return r.keys.map((k) => k.name);
  },
});

// ── 앱 업데이트: 공개 중인 앱의 새 버전은 검토가 끝날 때까지 updates/ 에 따로 둔다 ──
// (데이터베이스 표를 바꾸지 않아도 되도록 파일 저장소만 쓴다)
export const updateKeys = (id) => ({ html: `updates/${id}.html`, meta: `updates/${id}.json` });
export async function getUpdate(env, id) {
  const t = await files(env).text(updateKeys(id).meta);
  if (!t) return null;
  try { return JSON.parse(t); } catch { return null; }
}
export async function clearUpdate(env, id) {
  const k = updateKeys(id);
  await files(env).del([k.html, k.meta]);
}

export async function deleteGame(env, id) {
  await files(env).del([`games/${id}.html`, `logos/${id}`, `updates/${id}.html`, `updates/${id}.json`]);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM votes WHERE game_id = ?').bind(id),
    env.DB.prepare('DELETE FROM scores WHERE game_id = ?').bind(id),
    env.DB.prepare('DELETE FROM reports WHERE game_id = ?').bind(id),
    env.DB.prepare('DELETE FROM games WHERE id = ?').bind(id),
  ]);
}
