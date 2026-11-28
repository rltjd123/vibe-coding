import { json, err, getUser, sameOrigin, clearSessionCookie, deleteGame } from '../../src/lib.js';

export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  return json({
    user: user && { id: user.id, nickname: user.nickname, isAdmin: user.isAdmin },
    googleClientId: env.GOOGLE_CLIENT_ID || '',
  });
}

// 닉네임 바꾸기
export async function onRequestPatch({ request, env }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const { nickname } = await request.json().catch(() => ({}));
  const nick = String(nickname || '').trim();
  if (nick.length < 2 || nick.length > 12) return err(400, '닉네임은 2~12자로 정해 주세요');
  await env.DB.prepare('UPDATE users SET nickname = ? WHERE id = ?').bind(nick, user.id).run();
  return json({ ok: true });
}

// 탈퇴: 올린 게임과 개인정보를 모두 지운다
export async function onRequestDelete({ request, env }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const { results } = await env.DB.prepare('SELECT id FROM games WHERE owner_id = ?').bind(user.id).all();
  for (const g of results) await deleteGame(env, g.id);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM votes WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM scores WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM reports WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);
  const res = json({ ok: true });
  res.headers.append('set-cookie', clearSessionCookie());
  return res;
}
