import {
  json, err, getUser, markStaff, sameOrigin, newId, autoFlags, files,
  REQUIRED_CONSENTS, CONSENT_VERSION, LIMITS,
} from '../../../src/lib.js';

const LIST_COLS = 'g.id, g.name, g.description, g.has_logo, g.plays, g.likes, g.status, g.created_at, u.nickname, u.email';

// 앱 목록: ?sort=popular|new  ?q=검색어  ?mine=1
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const sort = url.searchParams.get('sort') === 'new' ? 'g.created_at DESC' : 'g.plays DESC, g.created_at DESC';
  const q = (url.searchParams.get('q') || '').trim().slice(0, 30);

  if (url.searchParams.get('mine')) {
    const user = await getUser(request, env);
    if (!user) return err(401, '로그인이 필요해요');
    const { results } = await env.DB.prepare(
      `SELECT ${LIST_COLS}, g.review_note FROM games g JOIN users u ON u.id = g.owner_id
       WHERE g.owner_id = ? ORDER BY g.created_at DESC`).bind(user.id).all();
    return json({ games: results.map((r) => markStaff(env, r)) });
  }

  const like = `%${q.replace(/[%_]/g, '')}%`;
  const { results } = await env.DB.prepare(
    `SELECT ${LIST_COLS} FROM games g JOIN users u ON u.id = g.owner_id
     WHERE g.status = 'approved' AND (?1 = '%%' OR g.name LIKE ?1 OR g.description LIKE ?1)
     ORDER BY ${sort} LIMIT 120`).bind(like).all();
  let games = results.map((r) => markStaff(env, r));
  if (url.searchParams.get('staff')) games = games.filter((r) => r.staff);
  return json({ games });
}

// 앱 올리기
export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');

  const form = await request.formData().catch(() => null);
  if (!form) return err(400, '올린 내용을 읽지 못했어요');

  // 1) 동의 확인
  let consents = [];
  try { consents = JSON.parse(form.get('consents') || '[]'); } catch {}
  if (!REQUIRED_CONSENTS.every((c) => consents.includes(c))) return err(400, '필수 항목에 모두 동의해야 올릴 수 있어요');

  // 2) 하루 업로드 수 제한
  const since = new Date(Date.now() - 86400e3).toISOString();
  const cnt = await env.DB.prepare('SELECT COUNT(*) AS n FROM games WHERE owner_id = ? AND created_at > ?')
    .bind(user.id, since).first();
  if (cnt.n >= LIMITS.perDay) return err(429, `하루에 ${LIMITS.perDay}개까지 올릴 수 있어요`);

  // 3) 입력값 확인
  const name = String(form.get('name') || '').trim();
  const description = String(form.get('description') || '').trim();
  const howto = String(form.get('howto') || '').trim();
  const controls = String(form.get('controls') || '').split(',').filter((c) => ['key', 'mouse', 'touch'].includes(c)).join(',');
  if (name.length < 1 || name.length > 30) return err(400, '앱 이름은 1~30자로 적어 주세요');
  if (description.length > 200) return err(400, '설명은 200자까지 적을 수 있어요');
  if (howto.length > 300) return err(400, '사용 방법은 300자까지 적을 수 있어요');
  if (!controls) return err(400, '사용 방법(키보드·마우스·터치)을 하나 이상 골라 주세요');

  // 리믹스: 고쳐 만들기를 허용할지, 다른 앱을 고쳐 만든 것인지
  const allowRemix = form.get('allow_remix') === '1' ? 1 : 0;
  if (allowRemix && !consents.includes('remix_allow')) return err(400, '리믹스 허용 조건에 동의해 주세요');
  let remixOf = String(form.get('remix_of') || '');
  if (remixOf) {
    const orig = await env.DB.prepare("SELECT id FROM games WHERE id = ? AND allow_remix = 1 AND status = 'approved'").bind(remixOf).first();
    if (!orig) return err(400, '원작 앱이 리믹스를 허용하지 않거나 찾을 수 없어요');
    if (!consents.includes('remix_follow')) return err(400, '원작 표시 조건에 동의해 주세요');
  }

  // 4) 앱 파일 확인
  const file = form.get('file');
  if (!file || typeof file === 'string') return err(400, '앱 파일이 없어요');
  if (!/\.html?$/i.test(file.name || '')) return err(400, 'HTML 파일만 올릴 수 있어요');
  if (file.size > LIMITS.gameBytes) return err(400, '앱 파일은 5MB까지 올릴 수 있어요');
  const html = await file.text();
  if (!/<(html|body|canvas|script|div)[\s>]/i.test(html)) return err(400, 'HTML 앱 파일이 아닌 것 같아요');

  // 5) 로고(선택)
  const logo = form.get('logo');
  let hasLogo = 0, logoType = '';
  if (logo && typeof logo !== 'string' && logo.size > 0) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(logo.type)) return err(400, '로고는 PNG, JPG, WEBP만 쓸 수 있어요');
    if (logo.size > LIMITS.logoBytes) return err(400, '로고는 500KB까지 올릴 수 있어요');
    hasLogo = 1; logoType = logo.type;
  }

  // 6) 저장: 검토 전(pending) 상태로 들어간다
  const id = newId();
  const now = new Date().toISOString();
  const fs = files(env);
  await fs.put(`games/${id}.html`, html, 'text/html; charset=utf-8');
  if (hasLogo) await fs.put(`logos/${id}`, await logo.arrayBuffer(), logoType);
  await env.DB.prepare(
    `INSERT INTO games (id, owner_id, name, description, controls, howto, auto_flags, has_logo, logo_type,
       sns_consent, allow_remix, remix_of, consent_version, consent_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, user.id, name, description, controls, howto, autoFlags(html), hasLogo, logoType,
      consents.includes('sns') ? 1 : 0, allowRemix, remixOf, CONSENT_VERSION, now, now).run();

  return json({ id });
}
