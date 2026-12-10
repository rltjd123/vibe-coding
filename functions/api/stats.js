import { json } from '../../src/lib.js';

// 첫 화면 숫자: 공개된 앱 수, 오늘(한국 시간) 올라온 앱 수, 가입한 이용자 수
export async function onRequestGet({ env }) {
  const kst = new Date(Date.now() + 9 * 3600e3);
  const todayStart = new Date(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()) - 9 * 3600e3).toISOString();
  const [apps, today, users] = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS n FROM games WHERE status = 'approved'"),
    env.DB.prepare("SELECT COUNT(*) AS n FROM games WHERE status = 'approved' AND created_at >= ?").bind(todayStart),
    env.DB.prepare('SELECT COUNT(*) AS n FROM users'),
  ]);
  const r = json({ apps: apps.results[0].n, today: today.results[0].n, users: users.results[0].n });
  r.headers.set('cache-control', 'public, max-age=60');
  return r;
}
