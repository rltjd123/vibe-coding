import { files } from '../../src/lib.js';

export async function onRequestGet({ env, params }) {
  const f = await files(env).raw(`logos/${params.id}`);
  if (!f) return new Response('', { status: 404 });
  return new Response(f.body, {
    headers: {
      'content-type': f.type || 'image/png',
      'x-content-type-options': 'nosniff',
      'cache-control': 'public, max-age=3600',
    },
  });
}
