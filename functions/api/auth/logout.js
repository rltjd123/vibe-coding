import { json, err, sameOrigin, clearSessionCookie } from '../../../src/lib.js';

export async function onRequestPost({ request }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const res = json({ ok: true });
  res.headers.append('set-cookie', clearSessionCookie());
  return res;
}
