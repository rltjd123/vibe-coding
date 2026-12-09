import { json, err, getUser, sameOrigin, files, autoFlags, LIMITS, CONSENT_VERSION, updateKeys, getUpdate, clearUpdate } from '../../../../src/lib.js';

// 올린 사람이 앱 파일을 새 버전으로 바꾼다.
// - 검토 전·반려 앱: 바로 바꾸고 검토 대기로 돌린다
// - 공개 중인 앱: 지금 버전은 그대로 두고, 새 버전을 운영자가 승인하면 바뀐다 (좋아요·플레이 수·순위표·주소 유지)
// - 숨김 앱: 바꿀 수 없다
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const g = await env.DB.prepare('SELECT owner_id, status FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return err(404, '앱을 찾을 수 없어요');
  if (g.owner_id !== user.id) return err(403, '올린 사람만 새 버전을 올릴 수 있어요');
  if (g.status === 'hidden') return err(403, '숨겨진 앱은 바꿀 수 없어요. 운영자에게 문의해 주세요');

  const form = await request.formData().catch(() => null);
  if (!form) return err(400, '올린 내용을 읽지 못했어요');
  if (form.get('consent') !== '1') return err(400, '처음 올릴 때 동의한 내용을 새 버전에도 지킨다는 데 동의해 주세요');
  const note = String(form.get('note') || '').trim().slice(0, 200);

  const file = form.get('file');
  if (!file || typeof file === 'string') return err(400, '앱 파일이 없어요');
  if (!/\.html?$/i.test(file.name || '')) return err(400, 'HTML 파일만 올릴 수 있어요');
  if (file.size > LIMITS.gameBytes) return err(400, '앱 파일은 5MB까지 올릴 수 있어요');
  const html = await file.text();
  if (!/<(html|body|canvas|script|div)[\s>]/i.test(html)) return err(400, 'HTML 앱 파일이 아닌 것 같아요');

  const now = new Date().toISOString();
  const flags = autoFlags(html);
  const fs = files(env);

  if (g.status === 'approved') {
    const k = updateKeys(params.id);
    await fs.put(k.html, html, 'text/html; charset=utf-8');
    await fs.put(k.meta, JSON.stringify({ note, flags, at: now, consent_version: CONSENT_VERSION }), 'application/json');
    return json({ ok: true, mode: 'review' });
  }

  // 검토 전·반려: 바로 바꾸고 다시 검토 대기로
  await fs.put(`games/${params.id}.html`, html, 'text/html; charset=utf-8');
  await clearUpdate(env, params.id);
  await env.DB.prepare(
    `UPDATE games SET auto_flags = ?, status = 'pending', review_note = '', consent_version = ?, consent_at = ? WHERE id = ?`)
    .bind(flags, CONSENT_VERSION, now, params.id).run();
  return json({ ok: true, mode: 'replaced' });
}

// 검토 중인 새 버전 취소
export async function onRequestDelete({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const g = await env.DB.prepare('SELECT owner_id FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return err(404, '앱을 찾을 수 없어요');
  if (g.owner_id !== user.id && !user.isAdmin) return err(403, '권한이 없어요');
  if (!(await getUpdate(env, params.id))) return err(404, '검토 중인 새 버전이 없어요');
  await clearUpdate(env, params.id);
  return json({ ok: true });
}
