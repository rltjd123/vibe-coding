import { json, err, getUser, markStaff, sameOrigin, deleteGame, getUpdate } from '../../../src/lib.js';

export async function onRequestGet({ request, env, params }) {
  const g = await env.DB.prepare(
    `SELECT g.id, g.owner_id, g.name, g.description, g.controls, g.howto, g.status, g.review_note,
            g.has_logo, g.plays, g.likes, g.dislikes, g.allow_remix, g.remix_of, g.created_at, u.nickname, u.email
     FROM games g JOIN users u ON u.id = g.owner_id WHERE g.id = ?`).bind(params.id).first();
  if (!g) return err(404, '앱을 찾을 수 없어요');
  markStaff(env, g);

  const user = await getUser(request, env);
  const mine = !!user && (user.id === g.owner_id || user.isAdmin);
  // 반려·숨김 앱은 올린 사람과 운영자만 볼 수 있다
  if (['rejected', 'hidden'].includes(g.status) && !mine) return err(404, '앱을 찾을 수 없어요');

  // 원작 정보 (리믹스한 앱이면)
  let original = null;
  if (g.remix_of) {
    original = await env.DB.prepare(
      `SELECT o.id, o.name, ou.nickname FROM games o JOIN users ou ON ou.id = o.owner_id WHERE o.id = ?`).bind(g.remix_of).first();
    if (!original) original = { id: '', name: '삭제된 앱', nickname: '' };
  }

  let myVote = 0;
  if (user) {
    const v = await env.DB.prepare('SELECT value FROM votes WHERE game_id = ? AND user_id = ?').bind(g.id, user.id).first();
    myVote = v ? v.value : 0;
  }
  const isOwner = !!user && user.id === g.owner_id;
  const update = mine ? await getUpdate(env, g.id) : null;
  delete g.owner_id;
  if (!mine) delete g.review_note;
  return json({ game: g, original, myVote, isOwner, canManage: mine, update });
}

export async function onRequestDelete({ request, env, params }) {
  if (!sameOrigin(request)) return err(403, '잘못된 요청이에요');
  const user = await getUser(request, env);
  if (!user) return err(401, '로그인이 필요해요');
  const g = await env.DB.prepare('SELECT owner_id FROM games WHERE id = ?').bind(params.id).first();
  if (!g) return err(404, '앱을 찾을 수 없어요');
  if (g.owner_id !== user.id && !user.isAdmin) return err(403, '지울 권한이 없어요');
  await deleteGame(env, params.id);
  return json({ ok: true });
}
