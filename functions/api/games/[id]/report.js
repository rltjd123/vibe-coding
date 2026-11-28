import { json, err, getUser, sameOrigin, LIMITS } from '../../../../src/lib.js';

const REASONS = ['copyright', 'adult', 'malware', 'ads', 'privacy', 'other'];

export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '신고하려면 로그인이 필요해요');
  const { reason, detail } = await request.json().catch(() => ({}));
  if (!REASONS.includes(reason)) return err(400, '신고 사유를 골라 주세요');
  const g = await env.DB.prepare('SELECT id, status FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return err(404, '게임을 찾을 수 없어요');

  const text = `${reason}: ${String(detail || '').slice(0, 300)}`;
  await env.DB.prepare('INSERT OR IGNORE INTO reports (game_id, user_id, reason, created_at) VALUES (?, ?, ?, ?)')
    .bind(g.id, user.id, text, new Date().toISOString()).run();
  const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE game_id = ?').bind(g.id).first();

  // 신고가 쌓이면 운영자가 확인할 때까지 자동으로 숨긴다
  const hide = c.n >= LIMITS.hideAtReports && g.status === 'approved';
  await env.DB.prepare('UPDATE games SET reports = ?, status = ? WHERE id = ?')
    .bind(c.n, hide ? 'hidden' : g.status, g.id).run();
  return json({ ok: true });
}
