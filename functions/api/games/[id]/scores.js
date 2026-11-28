import { json, err, getUser, sameOrigin, LIMITS } from '../../../../src/lib.js';

// 순위표 상위 10명과 내 최고 점수
export async function onRequestGet({ request, env, params }) {
  const { results } = await env.DB.prepare(
    `SELECT s.best, u.nickname FROM scores s JOIN users u ON u.id = s.user_id
     WHERE s.game_id = ? ORDER BY s.best DESC, s.updated_at ASC LIMIT 10`).bind(params.id).all();
  const user = await getUser(request, env);
  let mine = null;
  if (user) {
    const m = await env.DB.prepare('SELECT best FROM scores WHERE game_id = ? AND user_id = ?').bind(params.id, user.id).first();
    mine = m ? m.best : null;
  }
  return json({ top: results, mine });
}

// 점수 올리기: { score } — 공개(승인)된 게임만, 높은 점수가 좋은 방식
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인하면 순위표에 올라가요');
  const { score } = await request.json().catch(() => ({}));
  if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 1e9) return err(400, '점수가 올바르지 않아요');
  const g = await env.DB.prepare("SELECT id FROM games WHERE id = ? AND status = 'approved'").bind(params.id).first();
  if (!g) return err(404, '공개된 게임에서만 순위표가 열려요');

  const cur = await env.DB.prepare('SELECT best, updated_at FROM scores WHERE game_id = ? AND user_id = ?').bind(g.id, user.id).first();
  if (cur && Date.now() - Date.parse(cur.updated_at) < LIMITS.scoreGapMs) return err(429, '잠시 뒤 다시 보내 주세요');
  const now = new Date().toISOString();
  const best = Math.max(score, cur ? cur.best : -1);
  await env.DB.prepare(
    `INSERT INTO scores (game_id, user_id, best, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(game_id, user_id) DO UPDATE SET best = excluded.best, updated_at = excluded.updated_at`)
    .bind(g.id, user.id, best, now).run();
  return json({ best, newRecord: !cur || score > cur.best });
}
