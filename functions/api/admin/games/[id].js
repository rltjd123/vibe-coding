import { json, err, getUser, sameOrigin } from '../../../../src/lib.js';

// { action: 'approve' | 'reject' | 'hide', note }
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user || !user.isAdmin) return err(403, '운영자만 할 수 있어요');
  const { action, note } = await request.json().catch(() => ({}));
  const status = { approve: 'approved', reject: 'rejected', hide: 'hidden' }[action];
  if (!status) return err(400, '잘못된 조치예요');
  const r = await env.DB.prepare('UPDATE games SET status = ?, review_note = ? WHERE id = ?')
    .bind(status, String(note || '').slice(0, 200), params.id).run();
  if (!r.meta.changes) return err(404, '게임을 찾을 수 없어요');
  return json({ ok: true, status });
}
