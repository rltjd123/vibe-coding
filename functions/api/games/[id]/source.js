import { err, getUser, files } from '../../../../src/lib.js';

// 리믹스용 원본 코드: 제작자가 리믹스를 허용한 공개 게임만 내준다 (올린 사람·운영자는 언제나)
export async function onRequestGet({ request, env, params }) {
  const g = await env.DB.prepare('SELECT owner_id, status, allow_remix FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return err(404, '게임을 찾을 수 없어요');
  const user = await getUser(request, env);
  const mine = !!user && (user.id === g.owner_id || user.isAdmin);
  if (!mine && !(g.allow_remix && g.status === 'approved')) return err(403, '이 게임은 리믹스를 허용하지 않았어요');
  if (!user) return err(401, '리믹스하려면 로그인이 필요해요');
  const html = await files(env).text(`games/${params.id}.html`);
  if (html == null) return err(404, '게임 파일이 없어요');
  // 텍스트로만 내려보내 사이트 주소에서 실행되지 않게 한다
  return new Response(html, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'content-disposition': 'attachment; filename="game.html"',
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
    },
  });
}
