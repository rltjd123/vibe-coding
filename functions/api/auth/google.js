import { json, err, sameOrigin, verifyGoogle, makeSessionCookie } from '../../../src/lib.js';

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  if (!env.SESSION_SECRET || !env.GOOGLE_CLIENT_ID) return err(500, '로그인 설정이 아직 안 됐어요');
  const { credential, agree } = await request.json().catch(() => ({}));
  const g = await verifyGoogle(credential, env);
  if (!g) return err(401, '구글 로그인 확인에 실패했어요');

  const found = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(g.sub).first();
  if (!found) {
    // 처음 가입: 만 14세 이상 확인과 약관·개인정보 동의가 있어야 한다
    if (agree !== true) return err(400, '가입하려면 만 14세 이상 확인과 약관 동의가 필요해요');
    const now = new Date().toISOString();
    const nick = '게이머' + g.sub.slice(-5);
    await env.DB.prepare('INSERT INTO users (id, email, nickname, agreed_at, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(g.sub, g.email, nick, now, now).run();
  }
  const res = json({ ok: true });
  res.headers.append('set-cookie', await makeSessionCookie(env, g.sub));
  return res;
}
