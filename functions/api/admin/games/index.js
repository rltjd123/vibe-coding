import { json, err, getUser } from '../../../../src/lib.js';

// 운영자용 목록: ?status=pending|hidden|approved|rejected
export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  if (!user || !user.isAdmin) return err(403, '운영자만 볼 수 있어요');
  const s = new URL(request.url).searchParams.get('status');
  const status = ['pending', 'hidden', 'approved', 'rejected'].includes(s) ? s : 'pending';
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.name, g.description, g.controls, g.howto, g.status, g.auto_flags, g.reports, g.has_logo,
            g.sns_consent, g.created_at, u.nickname, u.email
     FROM games g JOIN users u ON u.id = g.owner_id WHERE g.status = ? ORDER BY g.created_at ASC LIMIT 200`)
    .bind(status).all();
  for (const g of results) {
    const r = await env.DB.prepare('SELECT reason, created_at FROM reports WHERE game_id = ? ORDER BY created_at DESC LIMIT 10').bind(g.id).all();
    g.reportList = r.results;
  }
  return json({ games: results });
}
