import { json, err, getUser, sameOrigin } from '../../../../src/lib.js';

// { value: 1 | -1 | 0 }  (0은 취소)
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const { value } = await request.json().catch(() => ({}));
  if (![1, -1, 0].includes(value)) return err(400, '잘못된 값이에요');
  const g = await env.DB.prepare("SELECT id FROM games WHERE id = ? AND status IN ('approved','pending')").bind(params.id).first();
  if (!g) return err(404, '게임을 찾을 수 없어요');

  if (value === 0) {
    await env.DB.prepare('DELETE FROM votes WHERE game_id = ? AND user_id = ?').bind(g.id, user.id).run();
  } else {
    await env.DB.prepare(
      'INSERT INTO votes (game_id, user_id, value) VALUES (?, ?, ?) ON CONFLICT(game_id, user_id) DO UPDATE SET value = excluded.value')
      .bind(g.id, user.id, value).run();
  }
  await env.DB.prepare(
    `UPDATE games SET
       likes = (SELECT COUNT(*) FROM votes WHERE game_id = ?1 AND value = 1),
       dislikes = (SELECT COUNT(*) FROM votes WHERE game_id = ?1 AND value = -1)
     WHERE id = ?1`).bind(g.id).run();
  const c = await env.DB.prepare('SELECT likes, dislikes FROM games WHERE id = ?').bind(g.id).first();
  return json({ ...c, myVote: value });
}
