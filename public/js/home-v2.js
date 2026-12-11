// 라우드 첫 화면 (새 디자인). common.js, config.js, board-preview.js 다음에 불러온다.
(function () {
const Q = new URLSearchParams(location.search);
const tab = Q.get('tab');
const browse = Q.has('tab');
if (browse) document.body.classList.add('browse');
const num = (v) => Number(v || 0).toLocaleString('ko-KR');
const strip = (t) => String(t || '').replace(/^\[예시\]\s*/, '');
const ago = (s) => { const t = Date.parse(String(s || '').replace(' ', 'T') + (/[zZ+]/.test(s || '') ? '' : 'Z')); if (!t) return ''; const m = (Date.now() - t) / 60000;
  return m < 60 ? Math.max(1, Math.round(m)) + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : Math.round(m / 1440) + '일 전'; };
const isNew = (s) => { const t = Date.parse(String(s || '').replace(' ', 'T') + (/[zZ+]/.test(s || '') ? '' : 'Z')); return t && Date.now() - t < 48 * 3600e3; };
const hash = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const COVERS = ['t-game', 't-quiz', 't-life', 't-draw'];
const cover = (id) => COVERS[hash(id) % 4];
const avatar = (who) => '/img/v2/av' + (hash(who || '?') % 6) + '.webp';
const gameHref = (g) => '/game?id=' + encodeURIComponent(g.id);

// 위 메뉴: 스크롤하면 아래 선
addEventListener('scroll', () => { const t = $('#topbar'); if (t) t.classList.toggle('sc', scrollY > 8); }, { passive: true });

if (!browse) {
// ── 히어로 배경: 하늘빛 바탕 위로 천천히 퍼지는 붉은 파동 빛 ──
{
  const cv = document.getElementById('wave'), ctx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Q = 0.25;                                   // 1/4 크기로 그려서 키우면 자연스럽게 번진다
  let W = 0, H = 0;
  const size = () => { const b = cv.getBoundingClientRect(); W = Math.max(1, Math.round(b.width * Q)); H = Math.max(1, Math.round(b.height * Q)); cv.width = W; cv.height = H; };
  addEventListener('resize', size); size();
  // 층: 위에서부터 진한 붉은 선, 굵은 빨강, 주황, 노랑 (스케치 순서)
  const BANDS = [
    { y: 0.50, a: 0.115, w: 0.010, c: [139, 16, 38], o: 0.55, b: 5 },
    { y: 0.56, a: 0.125, w: 0.060, c: [238, 29, 43], o: 0.85, b: 14 },
    { y: 0.70, a: 0.100, w: 0.040, c: [255, 138, 42], o: 0.75, b: 16 },
    { y: 0.79, a: 0.075, w: 0.040, c: [255, 220, 40], o: 0.70, b: 18 },
  ];
  // 소리 파동: 가운데에서 바깥으로 퍼지는 진폭 + 두 봉우리 모양
  const shape = (x, t) => { const d = Math.abs(x - 0.5); const ring = 0.75 + 0.25 * Math.sin(d * 14 - t * 0.9); return -Math.cos(4 * Math.PI * x + Math.sin(t * 0.25) * 0.35) * ring; };
  function frame(ms) {
    const t = ms / 1000;
    ctx.clearRect(0, 0, W, H);
    const breathe = 1 + 0.12 * Math.sin(t * 0.5);
    for (const L of BANDS) {
      ctx.save(); ctx.filter = `blur(${L.b * breathe}px)`; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(${L.c[0]},${L.c[1]},${L.c[2]},${L.o})`; ctx.lineWidth = Math.max(1.5, L.w * H * breathe * 2.2);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) { const x = i / 80, y = (L.y - L.a * shape(x, t) * (1 + 0.08 * Math.sin(t * 0.6 + L.y * 9))) * H; i ? ctx.lineTo(x * W, y) : ctx.moveTo(x * W, y); }
      ctx.stroke(); ctx.restore();
    }
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.waveAt = (sec) => frame(sec * 1000);
}



// ── 픽셀 종이비행기 미니게임 (구글 공룡 게임처럼) ──
{
  const cv = document.getElementById('pg'), g = cv.getContext('2d'), hint = document.getElementById('mhint');
  const W = 180, H = 36, GY = 30;                      // 낮은 해상도로 그리고 크게 키워 픽셀 느낌
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 스프라이트: 글자 하나가 픽셀 하나 (. 빈칸)
  const SPR = {
    plane: ['......WWWWWW', '...WWWWWWWB.', 'WWWWWWWWBB..', '.LLLLLBB....', '...LLB......'],
    bug: ['.K...K.', '..RRR..', '.RRKRR.', 'RRRRRRR', '.R.R.R.'],
    err: ['OOOOOO', 'OYYYYO', 'OYKKYO', 'OYKKYO', 'OYYYYO', 'OOOOOO'],
    cloud: ['..CCC...', '.CCCCCC.', 'CCCCCCCC'],
  };
  const COL = { W: '#FFFFFF', B: '#C9D6EA', L: '#E3EBF6', R: '#E5262F', K: '#2A1A1A', O: '#FF8A2A', Y: '#FFD93D', C: '#D7E8FB' };
  const sprO = (k, x, y, oc) => { const s = SPR[k]; g.fillStyle = oc; for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) if (s[j][i] !== '.') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(Math.round(x) + i + dx, Math.round(y) + j + dy, 1, 1); };
  const spr = (k, x, y) => { const s = SPR[k]; for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) { const c = s[j][i]; if (c !== '.') { g.fillStyle = COL[c]; g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } } };
  const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
  const num = (n, x, y, c) => { const s = String(Math.floor(n)).padStart(5, '0'); g.fillStyle = c; for (let k = 0; k < s.length; k++) { const d = DIG[+s[k]]; for (let p = 0; p < 15; p++) if (d[p] === '1') g.fillRect(x + k * 4 + (p % 3), y + Math.floor(p / 3), 1, 1); } };
  let best = 0; try { best = +localStorage.getItem('loud-plane-best') || 0; } catch (e) {}
  let st = 'idle', y = GY - 5, vy = 0, sp = 1, score = 0, obs = [], clouds = [[30, 5], [100, 10], [150, 3]], nextIn = 60, tick = 0, last = 0, acc = 0;
  function reset() { st = 'run'; y = GY - 5; vy = 0; sp = 1; score = 0; obs = []; nextIn = 70; hint.textContent = '점프해서 버그와 오류 블록을 피하세요'; }
  function jump() { if (st !== 'run') { reset(); return; } if (y >= GY - 5 - 0.01) vy = -2.9; }
  function step() {
    tick++;
    for (const c of clouds) { c[0] -= st === 'run' ? sp * 0.25 : 0.15; if (c[0] < -10) c[0] = W + Math.random() * 30; }
    if (st !== 'run') return;
    vy += 0.2; y = Math.min(GY - 5, y + vy); if (y >= GY - 5) vy = 0;
    sp = Math.min(3.6, 1 + Math.pow(score / 650, 1.15));   // 처음엔 천천히, 점수가 오를수록 점점 빨라진다 score += sp * 0.25;
    if (--nextIn <= 0) { const flying = score > 300 && Math.random() < 0.3; obs.push(flying ? { k: 'err', x: W + 2, y: GY - 14 - Math.floor(Math.random() * 3), w: 6, h: 6 } : { k: 'bug', x: W + 2, y: GY - 5, w: 7, h: 5 }); nextIn = Math.max(32, Math.round((60 + Math.random() * 60) / Math.sqrt(sp)) - Math.min(14, score / 90)); }
    for (const o of obs) o.x -= sp;
    obs = obs.filter((o) => o.x > -10);
    // 부딪힘(조금 너그럽게)
    const px = 14, pw = 11, ph = 4;
    for (const o of obs) if (px + 1 < o.x + o.w - 1 && px + pw > o.x + 1 && y + 1 < o.y + o.h && y + ph > o.y + 1) {
      st = 'over'; if (score > best) { best = Math.floor(score); try { localStorage.setItem('loud-plane-best', best); } catch (e) {} }
      hint.textContent = '앗, 버그! 다시 하려면 누르세요 · 최고 ' + best + '점';
    }
  }
  function draw() {
    g.clearRect(0, 0, W, H);
    for (const c of clouds) spr('cloud', c[0], c[1]);
    g.fillStyle = '#C9CED8'; for (let x = 0; x < W; x += 2) g.fillRect(x - (tick * (st === 'run' ? sp : 0) % 2), GY, 1, 1);
    g.fillStyle = '#E0E4EA'; for (let x = 0; x < W; x += 7) g.fillRect((x * 13 + 5 - (st === 'run' ? tick * sp : 0)) % W + (x * 13 + 5 - (st === 'run' ? tick * sp : 0) < 0 ? W : 0), GY + 3 + (x % 3), 2, 1);
    for (const o of obs) { sprO(o.k, o.x, o.y, '#3A2230'); spr(o.k, o.x, o.y); }
    // 비행기 꼬리 불꽃 (빨강·주황·노랑)
    const by = st === 'idle' && !reduce ? Math.round(Math.sin(tick / 12)) : 0, py = y + by;
    const tr = ['#E5262F', '#FF8A2A', '#FFD93D'];
    for (let k = 0; k < 3; k++) { const len = 3 + ((tick >> 2) + k) % 3; g.fillStyle = tr[k]; g.fillRect(14 - len, py + 2 + (k > 0 ? 1 : 0) + (k === 2 ? 1 : 0) - 1, len, 1); }
    sprO('plane', 14, py, '#2B3550'); spr('plane', 14, py);
    g.fillStyle = 'rgba(15,17,21,.12)'; g.fillRect(15, GY, 9, 1);
    num(score, W - 21, 2, '#6B7280'); if (best) { num(best, W - 44, 2, '#C2C6CE'); }
    if (st === 'over') { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 0, W, H); sprO('bug', W / 2 - 4, 13, '#3A2230'); spr('bug', W / 2 - 4, 13); }
  }
  function loop(now) {
    const dt = Math.min(100, now - (last || now)); last = now; acc += dt;
    while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
    draw(); if (on) raf = requestAnimationFrame(loop); else raf = 0;
  }
  let on = true, raf = 0;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(loop); } }).observe(cv);
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.focus({ preventScroll: true }); jump(); });
  addEventListener('keydown', (e) => { if (e.code !== 'Space' && e.code !== 'ArrowUp') return; const tag = (document.activeElement || {}).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return; if (st === 'run' || document.activeElement === cv) { e.preventDefault(); jump(); } });
  draw(); raf = requestAnimationFrame(loop);
  window.planeDemo = (t) => { st = 'run'; for (let i = 0; i < t; i++) { if (obs.some((o) => o.x > 16 && o.x < 29 && o.k === 'bug')) jump(); step(); } draw(); };
}


}

// ── 올리기 칸: 파일을 고르거나 끌어다 놓으면 올리기 화면으로 넘긴다 ──
async function takeFile(f) {
  if (!f) return;
  if (!/\.html?$/i.test(f.name)) return toast('HTML 파일만 올릴 수 있어요');
  if (f.size > 5 * 1024 * 1024) return toast('앱 파일은 5MB까지 올릴 수 있어요');
  $('#ph').innerHTML = '<b>' + esc(f.name) + '</b> 올리기 화면으로 넘어가는 중…';
  handOffGame({ name: f.name, text: await f.text() });
}
$('#paste').onclick = openPasteCode;
$('#file').addEventListener('change', (e) => takeFile(e.target.files[0]));
const drop = $('#drop');
['dragenter', 'dragover'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (e) => takeFile(e.dataTransfer.files[0]));
// 메뉴의 "앱 올리기"(/#drop)로 오면 칸이 화면 가운데 오게
if (location.hash === '#drop') setTimeout(() => drop.scrollIntoView({ block: 'center' }), 50);

// 오늘 올라온 앱 · 전체 앱 · 이용자
api('/api/stats').then((d) => { $('#stToday').textContent = num(d.today); $('#stApps').textContent = num(d.apps); $('#stUsers').textContent = num(d.users); $('#stats').classList.remove('hidden'); }).catch(() => {});

// 안내 배너: config.js 에 채운 경우에만, 닫으면 같은 문구는 다시 안 뜬다
(function () {
  const t = CFG.BANNER_TEXT, u = CFG.BANNER_URL; if (!t || !u) return;
  try { if (localStorage.getItem('promoX') === t) return; } catch (e) {}
  $('#promoLink').textContent = t + ' →'; $('#promoLink').href = u; $('#promo').classList.remove('hidden');
  $('#promoX').addEventListener('click', () => { $('#promo').classList.add('hidden'); try { localStorage.setItem('promoX', t); } catch (e) {} });
})();

// ── 라우드 노트: 가운데 창은 자료실 글, 둘레 창은 TOP 1 앱 · 광장 · 릴스 · 방금 올라온 앱 ──
const B = typeof BOARD !== 'undefined' ? BOARD : {};
const NOTES = (B.notes && B.notes.posts) || [];
const COM = (B.community && B.community.posts) || [];
const NK = ['홈', 'AI 소식', '바이브코딩 팁', '공지'];
const ICO = { '홈': 'i-grid', 'AI 소식': 'i-search', '바이브코딩 팁': 'i-note', '공지': 'i-mail' };
const NIMG = { '홈': 'n-tip', 'AI 소식': 'n-ai', '바이브코딩 팁': 'n-tip', '공지': 'n-news' };
const DOT = { 'AI 소식': '#3B82F6', '바이브코딩 팁': '#22C55E', '공지': '#EF4444' };
let ncur = '홈';
function renderNote() {
  $('#nTabs').innerHTML = NK.map((k) => { const c = k === '홈' ? NOTES.length : NOTES.filter((p) => p.cat === k).length;
    return `<button role="tab" type="button" aria-selected="${k === ncur}" data-k="${esc(k)}"><img class="si" src="/img/v2/${ICO[k]}.webp" alt="">${esc(k)}<em>${c || ''}</em></button>`; }).join('');
  const L = ncur === '홈' ? NOTES : NOTES.filter((p) => p.cat === ncur);
  $('#nTitle').textContent = ncur;
  $('#nHello').textContent = ncur === '홈' ? '이번 주 라우드 노트' : ncur;
  $('#nList').textContent = ncur === '홈' ? '최근 글' : ncur + ' 글';
  $('#nRows').innerHTML = L.length ? L.slice(0, 3).map((p) => `<li><a href="/notes?id=${encodeURIComponent(p.id)}"><i style="background:${DOT[p.cat] || '#9CA3AF'}"></i><span>${esc(strip(p.title))}</span><small>${esc(p.date || '')}</small></a></li>`).join('')
    : '<li><span>아직 글이 없어요. 곧 올라와요.</span></li>';
  const k = L[0], card = $('#nCard');
  if (k) { card.href = '/notes?id=' + encodeURIComponent(k.id); card.innerHTML = `<div><div class="t">${esc(strip(k.title))}<small>${esc(k.cat)}</small></div><p>${esc(k.excerpt || '')}</p><div class="who"><img src="/img/v2/av1.webp" alt="">${esc(k.by || '라우드 운영진')}</div></div><img class="ill" src="/img/v2/${NIMG[ncur]}.webp" alt="">`; card.classList.remove('hidden'); }
  else card.classList.add('hidden');
}
$('#nTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; ncur = b.dataset.k; renderNote(); });
renderNote();

// 광장 최근 글 3개
$('#w-com').innerHTML = (COM.length ? COM.slice(0, 3).map((p) => `<div class="msg"><img class="av" src="${avatar(p.by)}" alt=""><p><b>${esc(p.by || '')}</b> ${esc(p.date || '')}<br><a href="/community?id=${encodeURIComponent(p.id)}">${esc(strip(p.title))}</a> <em>#${esc(p.cat)}</em></p></div>`).join('')
  : '<div class="msg"><p>아직 글이 없어요. 첫 글을 남겨 보세요.</p></div>') + '<a class="cmd" href="/community">› 광장에 글 남기기…</a>';

// 릴스: config.js 의 INSTAGRAM_URL 이 있으면 연결
if (CFG.INSTAGRAM_URL) { const r = $('#w-reel'); r.href = CFG.INSTAGRAM_URL; r.target = '_blank'; r.rel = 'noopener'; $('#w-reel-s').textContent = '인스타그램에서 보기 ↗'; }
else { $('#w-reel').removeAttribute('href'); $('#w-reel').setAttribute('aria-disabled', 'true'); }

// TOP 1 앱 + 방금 올라온 앱
function top1(g) {
  const el = $('#w-top');
  if (!g) { el.innerHTML = `<a href="#drop"><div class="g1"><img class="cv" src="/img/v2/t-game.webp" alt=""><em>이번 주 1위</em><span class="ttl">비어 있어요</span><img class="tro" src="/img/v2/trophy.webp" alt=""></div><b class="n">첫 1위의 주인공이 되어 보세요</b><small>앱을 올리면 여기에 떠요</small></a>`; return; }
  el.innerHTML = `<a href="${gameHref(g)}"><div class="g1"><img class="cv" src="/img/v2/${cover(g.id)}.webp" alt="">${g.has_logo ? `<img class="lg" src="/logo/${encodeURIComponent(g.id)}" alt="" style="position:relative;width:56px;height:56px;border-radius:14px;object-fit:cover;box-shadow:0 8px 18px rgba(0,0,30,.3)">` : `<span class="ttl">${esc(g.name)}</span>`}<em>이번 주 1위</em><img class="tro" src="/img/v2/trophy.webp" alt=""></div><b class="n">${esc(g.name)}</b><small>${num(g.plays)}번 실행 · 만든 사람 ${esc(g.nickname || '')}</small></a>`;
}
function newest(g) {
  if (!g) return;
  const a = $('#w-new'); a.href = gameHref(g);
  a.innerHTML = `<img class="ic" src="/img/v2/spark.webp" alt=""><span><b>${esc(g.name)}</b><small>${esc(ago(g.created_at) || '방금')} · 만든 사람 ${esc(g.nickname || '')} · ${num(g.plays)}번 실행</small></span>`;
}

// 사방에서 펼치기: 둘레 창 4개가 가운데 창 뒤에 겹쳐 있다가 네 방향으로 펼쳐진다
const stg = $('#stg'), mainW = stg.querySelector('.main'), sats = [...stg.querySelectorAll('.sat')];
const wideStage = () => matchMedia('(min-width:981px)').matches;
function measure() {   // 각 창이 가운데 창 한가운데에서 출발하도록 거리 계산
  const cx = mainW.offsetLeft + mainW.offsetWidth / 2, cy = mainW.offsetTop + mainW.offsetHeight / 2;
  sats.forEach((w) => { const dx = cx - (w.offsetLeft + w.offsetWidth / 2), dy = cy - (w.offsetTop + w.offsetHeight / 2);
    w.style.setProperty('--from', `translate(${Math.round(dx * 0.9)}px,${Math.round(dy * 0.9)}px) scale(.5)`); });
}
let readyT = 0;
function openStage(v) {
  clearTimeout(readyT); stg.classList.remove('ready');
  stg.querySelectorAll('.win.front').forEach((o) => o.classList.remove('front'));
  sats.forEach((w, i) => { w.style.transitionDelay = v ? (0.45 + i * 0.12) + 's' : '0s'; });
  mainW.style.transitionDelay = '0s';
  stg.classList.toggle('open', v);
  if (v) readyT = setTimeout(() => stg.classList.add('ready'), 1900);
}
window.openStage = openStage;
measure(); addEventListener('resize', measure);
// 화면에 절반쯤 들어오면 펼치고, 위로 다시 올라가 안 보이면 접어 두었다가 다음에 또 펼친다
new IntersectionObserver(([e]) => {
  if (e.intersectionRatio >= 0.45 && !stg.classList.contains('open')) openStage(true);
  else if (!e.isIntersecting && e.boundingClientRect.top > 0) openStage(false);
}, { threshold: [0, 0.45] }).observe(stg);
$('#replay').onclick = () => { openStage(false); setTimeout(() => openStage(true), 500); };
// 마우스를 올린 창 하나만 앞으로 (다 펼쳐진 뒤에만)
stg.querySelectorAll('.win').forEach((w) => {
  w.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch' || !wideStage() || !stg.classList.contains('ready')) return;
    stg.querySelectorAll('.win.front').forEach((o) => o.classList.remove('front')); w.classList.add('front'); });
  w.addEventListener('pointerleave', () => w.classList.remove('front'));
});

// 목표 + 이용 방법: 스크롤에 따라 왼쪽 단계와 오른쪽 화면이 바뀐다
const PS = [
  ['AI로 만들기', '말로 설명하면 게임이 돼요.', ' 원하는 게임을 AI에게 이야기하면 HTML 파일 하나로 만들어 줘요. 코드는 몰라도 괜찮아요.',
   `<div class="ui"><div class="bar"><span class="sq"></span>AI와 대화<span class="rt">새 대화</span></div><div class="chat">
     <div class="bub me">파일 하나짜리 HTML로 별 피하기 게임 만들어 줘. 휴대폰에서도 손가락으로 조작되게.</div>
     <div class="bub ai">좋아요! 화면 아래 비행기를 좌우로 움직여 떨어지는 별을 피하는 게임이에요. 점수와 다시 하기 버튼도 넣었어요.<br><span class="fchip"><i>&lt;/&gt;</i>별피하기.html · 12KB</span></div>
     <div class="bub me">별이 점점 빨라지게 해 줘</div></div></div>`],
  ['파일 올리기', '받은 파일을 끌어다 놓으면 끝.', ' 가입도, 서버도 필요 없어요. 코드만 있다면 붙여 넣기로도 올릴 수 있어요.',
   `<div class="ui"><div class="bar"><span class="sq"></span>앱 올리기<span class="rt">HTML · 5MB까지</span></div>
     <div class="dropz"><img src="/img/v2/file.webp" alt="" style="width:64px;display:block;margin:0 auto 8px"><b>여기에 파일을 놓으세요</b>또는 코드를 붙여 넣기</div>
     <div class="prog"><b>별피하기.html</b> <small style="color:#9CA3AF">· 올리는 중 72%</small><div class="ln"><i></i></div></div></div>
    <div class="float"><small>검사 완료</small><b>올릴 준비가 됐어요</b><p>위험한 코드가 없는지 확인했어요. 제목과 분류만 정해 주세요.</p>
     <div class="box">제목 · 별 피하기</div><div class="box">분류 · 게임</div><div class="btn2"><span>취소</span><span class="k">올리기</span></div></div>`],
  ['링크 공유하기', '내 앱 링크가 바로 생겨요.', ' 친구에게 보내면 설치 없이 바로 해 볼 수 있어요. 카카오톡, 인스타 어디든.',
   `<div class="ui"><div class="bar"><span class="sq"></span>내 앱 · 별 피하기<span class="rt">공개됨</span></div><div class="share"><div>
     <div class="lnk"><span>loud.app/a/star-dodge</span><b>복사</b></div><div class="sns"><span><img src="/img/v2/i-share.webp" alt="" style="width:14px;vertical-align:-2px"> 공유</span><span>카카오톡</span><span>인스타그램</span><span>X</span></div>
     <p style="color:#6B7280;font-size:12.5px;margin-top:16px">오늘 친구 8명이 해 봤어요 · 좋아요 3</p></div>
     <div class="phone"><i>✦</i>별 피하기<small style="opacity:.75">탭해서 시작</small></div></div></div>`],
  ['순위에 오르기', '많이 플레이될수록 위로.', ' 실행 수와 반응으로 순위가 정해지고, TOP 10에 들면 메인과 릴스에 소개돼요.',
   `<div class="ui"><div class="bar"><span class="sq"></span>이번 주 순위<span class="rt"><span class="av3"><i style="background:#3B82F6">민</i><i style="background:#F59E0B">하</i><i style="background:#8B5CF6">수</i></span>공유</span></div>
     <div class="tool"><span>▦ 전체 앱</span><span>▥ 보기 설정</span></div>
     <table class="tbl"><thead><tr><th>앱</th><th>점수</th><th>만든 사람</th><th>최근 반응</th></tr></thead><tbody>
     <tr><td><u>스쿼드 러시</u></td><td><span class="scr">98</span></td><td><span class="who2"><i style="background:#3B82F6"></i>민</span></td><td>끝판 깬 사람 등장</td></tr>
     <tr><td><u>별 피하기</u></td><td><span class="scr">96</span></td><td><span class="who2"><i style="background:#F59E0B"></i>하루</span></td><td>친구 8명이 해 봄</td></tr>
     <tr><td><u>오늘 뭐 먹지</u></td><td><span class="scr">93</span></td><td><span class="who2"><i style="background:#10B981"></i>도도</span></td><td>점심시간에 인기</td></tr>
     <tr><td><u>타자 연습</u></td><td><span class="scr">91</span></td><td><span class="who2"><i style="background:#8B5CF6"></i>수</span></td><td>기록 갱신 12번</td></tr>
     <tr><td><u>수학 퀴즈</u></td><td><span class="scr">88</span></td><td><span class="who2"><i style="background:#EF4444"></i>진</span></td><td>학원에서 공유됨</td></tr>
     </tbody></table></div>
    <div class="float"><img src="/img/v2/trophy.webp" alt="" style="width:56px;float:right;margin:-4px -2px 0 6px"><small>알림</small><b>별 피하기가 TOP 10에 들었어요</b><p>이번 주 2위예요. 다음 주 라우드 릴스에 소개될 예정이에요.</p><div class="box">🏆 이번 주 2위 · 점수 96</div><div class="btn2"><span class="k">순위 보기</span></div></div>`],
  ['함께 키우기', '혼자 만들지 않아요.', ' 광장에서 피드백을 받고, 라우드 노트로 잘 만드는 법을 배우며 다음 버전을 같이 키워요.',
   `<div class="ui"><div class="bar"><span class="sq"></span># 광장 · 별 피하기<span class="rt">댓글 12</span></div><div class="thread">
     <div class="cm"><img class="a" src="/img/v2/av1.webp" alt=""><p><b>도도</b> <small>10:31</small><br>별이 빨라지는 거 재밌어요! 아이템 있으면 더 좋을 듯</p></div>
     <div class="cm"><img class="a" src="/img/v2/av5.webp" alt=""><p><b>하루</b> <small>만든 사람 · 10:40</small><br>오 좋아요, 방패 아이템 넣어 볼게요 🙌</p></div>
     <div class="cm"><img class="a" src="/img/v2/logo.webp" alt=""><p><b>라우드 노트</b> <small>추천 글</small><br>AI에게 아이템을 추가해 달라고 할 때 쓰는 문장 3개 →</p></div></div></div>`],
];
let pi = 0; const pnav = $('#pnav'), ptext = $('#ptext'), pview = $('#pview'), psc = $('#pscroll');
pnav.innerHTML = PS.map((s, i) => `<button role="tab" data-i="${i}" aria-selected="${i === 0}">${s[0]}</button>`).join('');
ptext.innerHTML = PS.map((s, i) => `<p class="${i === 0 ? 'on' : ''}">${s[1]}<span>${s[2]}</span></p>`).join('');
pview.innerHTML = PS.map((s, i) => `<div class="scene ${i === 0 ? 'on' : ''}" data-t="${i + 1}. ${s[1]}">${s[3]}</div>`).join('');
// 페이지 스크롤은 막지 않는다: 단계는 누르거나, 화면에 보이는 동안 6초마다 저절로 넘어간다
pnav.querySelectorAll('button').forEach((b) => b.insertAdjacentHTML('afterbegin', '<i></i>'));
function setStep(i) { pi = i;
  pnav.querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); const bar = b.querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; });
  ptext.querySelectorAll('p').forEach((p, k) => p.classList.toggle('on', k === i));
  pview.querySelectorAll('.scene').forEach((p, k) => p.classList.toggle('on', k === i)); }
const STEP_MS = 6000; let pseen = false, phold = false, pt = 0;
const ptick = () => { clearTimeout(pt); if (pseen && !phold) pt = setTimeout(() => { setStep((pi + 1) % PS.length); ptick(); }, STEP_MS); };
const hold = (v) => { phold = v; psc.classList.toggle('hold', v || !pseen); ptick(); };
new IntersectionObserver(([e]) => { pseen = e.isIntersecting; psc.classList.toggle('hold', !pseen || phold); ptick(); }, { threshold: 0.4 }).observe(psc);
psc.addEventListener('pointerenter', () => hold(true)); psc.addEventListener('pointerleave', () => hold(false));
pnav.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; setStep(+b.dataset.i); ptick(); });
window.setStep = setStep;

// ── 올라온 앱 칸 ──
const cache = {};
async function fetchList(sort) { if (!cache[sort]) cache[sort] = api('/api/games?sort=' + sort).then((d) => d.games || []).catch(() => null); return cache[sort]; }
function card(g, i, ranked) {
  const by = g.nickname || '';
  return `<a class="gc" href="${gameHref(g)}"><div class="gth"><img class="cv" src="/img/v2/${cover(g.id)}.webp" alt="" loading="lazy">${g.has_logo ? `<img class="logo" src="/logo/${encodeURIComponent(g.id)}" alt="" loading="lazy">` : `<span class="ttl">${esc(g.name)}</span>`}${ranked && i < 3 ? `<img class="medal" src="/img/v2/m${i + 1}.webp" alt="${i + 1}위">` : ''}${isNew(g.created_at) ? '<span class="new"><img src="/img/v2/spark.webp" alt="">NEW</span>' : ''}<span class="pl"><img src="/img/v2/i-play.webp" alt=""></span>${g.staff ? '<span class="staff">운영진</span>' : ''}</div>
    <b>${esc(g.name)}</b><div class="meta"><img class="ga" src="${avatar(by)}" alt=""><span>${esc(by)}</span><span>${(g.plays || 0) >= 60 ? '<img class="hot" src="/img/v2/fire.webp" alt="인기">' : '▶ '}${num(g.plays)}회${g.created_at ? ' · ' + esc(ago(g.created_at)) : ''}</span></div></a>`;
}
function paint(list, ranked, emptyMsg, limit) {
  const grid = $('#ggrid');
  if (list === null) { grid.innerHTML = `<div class="gempty">앱 목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</div>`; return; }
  const L = limit ? list.slice(0, limit) : list;
  grid.innerHTML = L.length ? L.map((g, i) => card(g, i, ranked)).join('') : `<div class="gempty"><img src="/img/v2/empty.webp" alt=""><br>${esc(emptyMsg)}</div>`;
  $('#gmoreb').parentElement.style.display = !browse && list.length > (limit || 0) ? '' : 'none';
}
let gsort = 'popular';
async function home() {
  const [pop, nw] = await Promise.all([fetchList('popular'), fetchList('new')]);
  top1(pop && (CFG.FEATURED_ID && pop.find((x) => x.id === CFG.FEATURED_ID) || pop[0]));
  newest(nw && nw[0]);
  showHome();
}
async function showHome() {
  const list = await fetchList(gsort);
  paint(list, gsort === 'popular', '아직 올라온 앱이 없어요. 첫 앱을 올려 보세요!', 8);
  $('#gmoreb').href = '/?tab=' + gsort;
}
$('#gsort').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; gsort = b.dataset.s; $('#gsort').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); showHome(); });

// 둘러보기 화면(?tab=new|popular|played|search)
async function load(q) {
  const T = { new: '방금 올라온 앱', popular: '인기 앱', played: '내가 써 본 앱', search: '앱 찾기' };
  $('#gTitle').innerHTML = esc(T[tab] || '인기 앱') + '. <span>눌러서 바로 해 보세요. 설치는 필요 없어요.</span>';
  $('#gPill').textContent = '둘러보기';
  if (tab === 'played') return paint(Played.list(), false, '아직 써 본 앱이 없어요. 아무 앱이나 눌러 보세요.');
  if (tab === 'search') {
    $('#searchForm').classList.remove('hidden');
    const d = await api('/api/games?q=' + encodeURIComponent(q || '')).then((x) => x.games || []).catch(() => null);
    return paint(d, false, q ? '찾는 앱이 없어요. 다른 말로 찾아보세요.' : '아직 올라온 앱이 없어요.');
  }
  const s = tab === 'new' ? 'new' : 'popular';
  paint(await fetchList(s), s === 'popular', '아직 올라온 앱이 없어요. 첫 앱을 올려 보세요!');
}
if (browse) {
  $('#gtabs').querySelectorAll('[data-t]').forEach((a) => { if (a.dataset.t === (tab || 'popular')) a.setAttribute('aria-current', 'page'); });
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#q').value.trim(); history.replaceState(null, '', '/?tab=search' + (v ? '&q=' + encodeURIComponent(v) : '')); load(v); });
  const q0 = Q.get('q') || ''; if (q0) $('#q').value = q0;
  load(q0);
} else {
  $('#gtabs').style.display = 'none';
  home();
}

})();
