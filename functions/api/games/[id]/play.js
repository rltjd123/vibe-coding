import { json, err, sameOrigin } from '../../../../src/lib.js';

// 플레이 수 +1 (공개된 게임만)
export async function onRequestPost({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  await env.DB.prepare("UPDATE games SET plays = plays + 1 WHERE id = ? AND status = 'approved'").bind(params.id).run();
  return json({ ok: true });
}
