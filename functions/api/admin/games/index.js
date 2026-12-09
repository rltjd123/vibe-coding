import { json, err, getUser, files, getUpdate } from '../../../../src/lib.js';

// 운영자용 목록: ?status=pending|hidden|approved|rejected
export async function onRequestGet({ request, env }) {
  const user = await getUser(request, env);
  if (!user || !user.isAdmin) return err(403, '운영자만 볼 수 있어요');
  const s = new URL(request.url).searchParams.get('status');
  if (s === 'update') { // 공개 중인 앱의 새 버전 검토
    const ids = (await files(env).list('updates/')).filter((k) => k.endsWith('.json')).map((k) => k.slice(8, -5));
    const out = [];
    for (const id of ids.slice(0, 200)) {
      const g = await env.DB.prepare(
        `SELECT g.id, g.name, g.description, g.controls, g.howto, g.status, g.reports, g.has_logo, g.sns_consent, g.created_at, u.nickname, u.email
         FROM games g JOIN users u ON u.id = g.owner_id WHERE g.id = ?`).bind(id).first();
      const up = await getUpdate(env, id);
      if (!g || !up) continue;
      out.push({ ...g, auto_flags: up.flags, update: up, reportList: [] });
    }
    out.sort((a, b) => a.update.at.localeCompare(b.update.at));
    return json({ games: out });
  }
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
