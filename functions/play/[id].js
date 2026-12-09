import { getUser, withShim, files, GAME_CSP, GAME_SANDBOX, updateKeys } from '../../src/lib.js';

// 유저 앱 실행: 외부 통신과 사이트 접근이 막힌 격리 상태로만 내보낸다
export async function onRequestGet({ request, env, params }) {
  const g = await env.DB.prepare('SELECT owner_id, status FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return new Response('앱을 찾을 수 없어요', { status: 404 });
  if (['rejected', 'hidden'].includes(g.status)) {
    const user = await getUser(request, env);
    if (!user || (user.id !== g.owner_id && !user.isAdmin)) return new Response('앱을 찾을 수 없어요', { status: 404 });
  }
  const next = new URL(request.url).searchParams.get('next') === '1';
  if (next) { // 검토 중인 새 버전은 올린 사람과 운영자만 미리 해 볼 수 있다
    const user = await getUser(request, env);
    if (!user || (user.id !== g.owner_id && !user.isAdmin)) return new Response('앱을 찾을 수 없어요', { status: 404 });
  }
  const html = await files(env).text(next ? updateKeys(params.id).html : `games/${params.id}.html`);
  if (html == null) return new Response('앱 파일이 없어요', { status: 404 });
  return new Response(withShim(html), {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': `${GAME_CSP}; sandbox ${GAME_SANDBOX}`,
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      'cache-control': g.status === 'approved' && !next ? 'public, max-age=60' : 'no-store',
    },
  });
}
