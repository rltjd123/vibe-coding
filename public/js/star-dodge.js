// 첫 화면 미니 게임: 비행기가 날아오는 별을 뛰어서 피한다 (구글 공룡 게임처럼 버튼 하나)
// 스페이스바 · 위쪽 화살표 · 화면 누르기로 점프. 최고 점수는 이 브라우저에만 저장된다.
(function () {
  const cv = document.getElementById('dodge');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const W = 240, H = 60, GROUND = 50;          // 작은 해상도로 그리고 CSS로 키운다 (픽셀 느낌)
  cv.width = W; cv.height = H;
  const Y = '#FFD23F', Y2 = '#C9A227', WH = '#F4F5FB', G1 = '#B9BCD6', BL = '#5FE1FF', RED = '#FF6B81', DIM = 'rgba(185,188,214,.35)';

  // 비행기 (14×8), 글자 하나가 한 칸
  const SHIP = [
    '....WW........',
    '....WWW.......',
    'R..WWWWWWWW...',
    'RRWWWBBWWWWWW.',
    'RRWWWBBWWWWWWW',
    'R..WWWWWWWW...',
    '....WWW.......',
    '....WW........',
  ];
  const PAL = { W: WH, B: BL, R: RED };
  const drawSprite = (rows, x, y, flame) => {
    rows.forEach((r, j) => [...r].forEach((c, i) => { if (PAL[c]) { ctx.fillStyle = c === 'R' && flame ? Y : PAL[c]; ctx.fillRect(x + i, y + j, 1, 1); } }));
  };
  // 별 장애물: 크기 1~3 (십자 모양)
  const drawStar = (o) => {
    const { x, y, s } = o, c = x + s * 2, m = y + s * 2;
    ctx.fillStyle = Y2; ctx.fillRect(c - s * 2, m - 1, s * 4 + 1, 3); ctx.fillRect(c - 1, m - s * 2, 3, s * 4 + 1);
    ctx.fillStyle = Y; ctx.fillRect(c - s * 2 + 1, m, s * 4 - 1, 1); ctx.fillRect(c, m - s * 2 + 1, 1, s * 4 - 1);
    ctx.fillStyle = WH; ctx.fillRect(c, m, 1, 1);
  };

  let best = 0; try { best = +localStorage.getItem('loudDodgeBest') || 0; } catch {}
  let state = 'idle', ship, obs, dust, speed, score, t, spawnIn, last = 0, raf = 0;
  function reset() {
    ship = { x: 22, y: GROUND - 8, vy: 0 };
    obs = []; speed = 1.6; score = 0; t = 0; spawnIn = 60;
    dust = Array.from({ length: 18 }, () => ({ x: Math.random() * W, y: Math.random() * (GROUND - 4), v: 0.2 + Math.random() * 0.6 }));
  }
  function jump() {
    if (state !== 'run') { reset(); state = 'run'; loop(0); return; }
    if (ship.y >= GROUND - 8 - 0.5) ship.vy = -3.1;
  }
  function hit(o) {
    const sx = ship.x + 3, sy = ship.y + 2, sw = 10, sh = 4;       // 비행기 몸통
    const r = o.s * 2 - 1, ox = o.x + o.s * 2 - r, oy = o.y + o.s * 2 - r, ow = r * 2 + 1;
    return sx < ox + ow && sx + sw > ox && sy < oy + ow && sy + sh > oy;
  }
  function step() {
    t++; speed = Math.min(4.2, 1.6 + t / 900);
    ship.vy += 0.22; ship.y = Math.min(GROUND - 8, ship.y + ship.vy);
    if (ship.y >= GROUND - 8) ship.vy = 0;
    if (--spawnIn <= 0) {
      const s = 1 + Math.floor(Math.random() * 3);
      const high = t > 600 && Math.random() < 0.3;           // 시간이 지나면 위쪽 별도 나온다
      obs.push({ x: W + 4, y: high ? GROUND - 30 - s * 2 : GROUND - s * 4 - 1, s });
      spawnIn = Math.max(34, 70 + Math.random() * 60 - t / 40) / (speed / 1.6) * 1.6;
    }
    obs.forEach((o) => { o.x -= speed; });
    obs = obs.filter((o) => o.x > -16);
    dust.forEach((d) => { d.x -= d.v * speed * 0.5; if (d.x < 0) { d.x = W; d.y = Math.random() * (GROUND - 4); } });
    score = Math.floor(t / 6);
    if (obs.some(hit)) {
      state = 'over';
      if (score > best) { best = score; try { localStorage.setItem('loudDodgeBest', best); } catch {} }
    }
  }
  const pad = (n) => String(n).padStart(5, '0');
  function draw() {
    ctx.clearRect(0, 0, W, H);
    dust.forEach((d) => { ctx.fillStyle = DIM; ctx.fillRect(d.x | 0, d.y | 0, 1, 1); });
    ctx.fillStyle = DIM;
    for (let x = (-(t * speed) % 6 + 6) % 6; x < W; x += 6) ctx.fillRect(x | 0, GROUND, 3, 1);   // 바닥 점선
    obs.forEach((o) => drawStar({ x: o.x | 0, y: o.y | 0, s: o.s }));
    drawSprite(SHIP, ship.x, ship.y | 0, (t >> 2) % 2);
    ctx.fillStyle = G1; ctx.font = '7px monospace'; ctx.textAlign = 'right';
    ctx.fillText(`HI ${pad(best)}  ${pad(score)}`, W - 2, 8);
    ctx.textAlign = 'center';
    if (state === 'idle') { ctx.fillStyle = WH; ctx.fillText('SPACE / TAP', W / 2, 24); }
    if (state === 'over') { ctx.fillStyle = Y; ctx.fillText('GAME OVER', W / 2, 22); ctx.fillStyle = WH; ctx.fillText('RETRY: SPACE / TAP', W / 2, 32); }
  }
  function loop(ts) {
    if (state !== 'run') { draw(); return; }
    if (!last || ts - last > 100) last = ts;
    while (ts - last >= 1000 / 60) { step(); last += 1000 / 60; if (state !== 'run') break; }
    draw();
    raf = requestAnimationFrame(loop);
  }
  // 키보드: 입력칸에 쓰는 중이 아닐 때만. 게임 중일 때만 스페이스로 화면이 내려가지 않게 막는다
  addEventListener('keydown', (e) => {
    if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
    const tg = e.target;
    if (tg.closest && tg.closest('input,textarea,select,button,a,[contenteditable]') && tg !== cv) return;
    const r = cv.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;                // 게임이 화면에 보일 때만
    if (state === 'run' || tg === cv || e.code === 'Space') e.preventDefault();
    jump();
  });
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'run') { state = 'over'; draw(); } });
  reset(); draw();
})();
