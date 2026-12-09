import { json, err, getUser, sameOrigin, files, updateKeys, getUpdate, clearUpdate } from '../../../../src/lib.js';

// { action: 'approve' | 'reject' | 'hide', note }
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user || !user.isAdmin) return err(403, '운영자만 할 수 있어요');
  const { action, note } = await request.json().catch(() => ({}));
  if (action === 'approve_update' || action === 'reject_update') {
    const up = await getUpdate(env, params.id);
    if (!up) return err(404, '검토할 새 버전이 없어요');
    if (action === 'approve_update') {
      const html = await files(env).text(updateKeys(params.id).html);
      if (html == null) return err(404, '새 버전 파일이 없어요');
      await files(env).put(`games/${params.id}.html`, html, 'text/html; charset=utf-8');
      await env.DB.prepare('UPDATE games SET auto_flags = ?, consent_version = ?, consent_at = ? WHERE id = ?')
        .bind(up.flags || '', up.consent_version || '', up.at, params.id).run();
    } else {
      // 반려: 지금 공개 중인 버전은 그대로, 사유만 올린 사람에게 보인다
      await env.DB.prepare('UPDATE games SET review_note = ? WHERE id = ?').bind('새 버전 반려: ' + String(note || '').slice(0, 180), params.id).run();
    }
    await clearUpdate(env, params.id);
    return json({ ok: true });
  }
  const status = { approve: 'approved', reject: 'rejected', hide: 'hidden' }[action];
  if (!status) return err(400, '잘못된 조치예요');
  const r = await env.DB.prepare('UPDATE games SET status = ?, review_note = ? WHERE id = ?')
    .bind(status, String(note || '').slice(0, 200), params.id).run();
  if (!r.meta.changes) return err(404, '앱을 찾을 수 없어요');
  return json({ ok: true, status });
}
