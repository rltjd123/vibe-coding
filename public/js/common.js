// 모든 화면이 함께 쓰는 기능: 메뉴, 로그인, 앱 타일
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function api(path, opt = {}) {
  if (opt.json) { opt.body = JSON.stringify(opt.json); opt.headers = { 'content-type': 'application/json' }; }
  const r = await fetch(path, { credentials: 'same-origin', ...opt });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || '요청에 실패했어요. 잠시 뒤 다시 해 주세요');
  return d;
}

const App = { me: null, clientId: '', onLogin: () => location.reload() };
App.ready = api('/api/me').then((d) => { App.me = d.user; App.clientId = d.googleClientId; }).catch(() => {});

const ICON = {
  logo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16182E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5l-5 7 5 7"/><path d="M16 5l5 7-5 7"/><path d="M13.5 4l-3 16"/></svg>',
  fresh: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
  played: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4h4"/><path d="M12 8v4l3 2"/></svg>',
  search: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16182E" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/></svg>',
};

// 새 디자인 화면(body.v2)은 새 로고·아이콘을 쓴다
const V2 = () => document.body.classList.contains('v2');
function logoHtml() {
  if (V2()) return `<a class="brand" href="/" aria-label="LOUD 홈"><img class="wm" src="/img/v2/loud-wordmark.svg" alt="LOUD" width="88" height="25"></a>`;
  return `<a class="brand" href="/" aria-label="홈"><span class="mark"><img src="/img/hb/logo.webp" alt="" width="34" height="34"></span><span class="name" data-site></span></a>`;
}

const SNS = {
  ig: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  yt: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',
  mail: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
};

// 맨 위 상단 바: 모든 화면에 같은 모양으로 붙는다. 인스타·유튜브·챌린지 버튼은 config.js 에 주소가 있을 때만 보인다.
function renderHeader() {
  const old = $('#topbar'); if (old) old.remove();
  const here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const tab = new URLSearchParams(location.search).get('tab');
  const on = (path, t) => ((here === path && (!t || tab === t)) ? ' aria-current="page"' : '');
  const bar = document.createElement('div');
  bar.id = 'topbar'; bar.className = 'topbar';
  bar.innerHTML = `<div class="tb-in">
    ${logoHtml()}
    <nav class="tb-menu" id="tbMenu" aria-label="주 메뉴">
      <a href="/#drop"${here === '/' && !tab ? ' aria-current="page"' : ''}>앱 올리기</a>
      <a href="/?tab=new"${here === '/' && tab ? ' aria-current="page"' : ''}>둘러보기</a>
      <a href="/notes"${on('/notes')}>라우드 노트</a>
      <a href="/community"${on('/community')}>광장</a>
      <a href="/contact"${on('/contact')}>문의</a>
      ${CFG.INSTAGRAM_URL ? `<a class="tb-m" href="${esc(CFG.INSTAGRAM_URL)}" target="_blank" rel="noopener">인스타그램 ↗</a>` : ''}
      ${CFG.YOUTUBE_URL ? `<a class="tb-m" href="${esc(CFG.YOUTUBE_URL)}" target="_blank" rel="noopener">유튜브 ↗</a>` : ''}
    </nav>
    <div class="tb-right">
      <a class="tb-ico" href="/?tab=search" aria-label="앱 찾기">${ICON.search}</a>
      ${CFG.INSTAGRAM_URL ? `<a class="tb-ico" href="${esc(CFG.INSTAGRAM_URL)}" target="_blank" rel="noopener" aria-label="인스타그램">${SNS.ig}</a>` : ''}
      ${CFG.YOUTUBE_URL ? `<a class="tb-ico" href="${esc(CFG.YOUTUBE_URL)}" target="_blank" rel="noopener" aria-label="유튜브">${SNS.yt}</a>` : ''}
      <a class="tb-ico" href="mailto:${esc(CFG.CONTACT_EMAIL)}" aria-label="메일 보내기">${SNS.mail}</a>
      ${CFG.CHALLENGE_URL ? `<a class="tb-cta" href="${esc(CFG.CHALLENGE_URL)}" target="_blank" rel="noopener">${esc(CFG.CHALLENGE_TEXT || '바이브코딩 챌린지')}</a>` : ''}
      <a class="me" href="/me" id="meBtn" aria-label="내 프로필"><img src="${V2() ? '/img/v2/i-user.webp' : '/img/hb/icon-nav-login.webp'}" alt="" width="40" height="40"></a>
      <button class="tb-ico tb-burger" type="button" id="tbBurger" aria-label="메뉴 열기" aria-expanded="false" aria-controls="tbMenu">${SNS.menu}</button>
    </div></div>`;
  document.body.prepend(bar);
  $('#meBtn').addEventListener('click', (e) => { if (!App.me) { e.preventDefault(); openLogin(); } });
  $('#tbBurger').addEventListener('click', () => {
    const open = bar.classList.toggle('open');
    $('#tbBurger').setAttribute('aria-expanded', String(open));
  });
  const f = $('#ftr');
  if (f) {
    const biz = CFG.BUSINESS || {};
    const bizRows = [['상호', biz.name], ['대표', biz.ceo], ['사업자등록번호', biz.regNo], ['통신판매업 신고', biz.mailOrderNo], ['주소', biz.address]]
      .filter(([, v]) => v).map(([k, v]) => `<span>${k}: ${esc(v)}</span>`).join('');
    const sns = [[CFG.INSTAGRAM_URL, '인스타그램'], [CFG.YOUTUBE_URL, '유튜브']].filter(([u]) => u)
      .map(([u, n]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('');
    if (V2()) {
      // 새 디자인 맨 아래: 연락처 → 사업자 정보 → 저작권 (빈 칸은 숨김)
      const info = [['상호', biz.name || CFG.SITE_NAME], ['대표자', biz.ceo], ['사업자등록번호', biz.regNo], ['통신판매업 신고번호', biz.mailOrderNo],
        ['사업장 주소', biz.address], ['전화', biz.phone], ['이메일', CFG.CONTACT_EMAIL], ['호스팅 제공자', 'Cloudflare']]
        .filter(([, v]) => v).map(([k, v]) => `<span><em>${k}</em> ${esc(v)}</span>`).join('');
      const links = [[CFG.INSTAGRAM_URL, '인스타그램', 1], [CFG.YOUTUBE_URL, '유튜브', 1], ['/notes', '라우드 노트'], ['/community', '광장'], ['/contact', '문의 · 제휴'],
        ['/terms', '이용약관'], ['/policy', '운영 정책']].filter(([u]) => u)
        .map(([u, n, ext]) => `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${n}${ext ? ' ↗' : ''}</a>`).join('');
      f.className = 'ftr2';
      f.innerHTML = `<div class="f2-in">
        <a class="f2-logo" href="/" aria-label="LOUD 홈"><img src="/img/v2/loud-wordmark-white.svg" alt="LOUD" width="106" height="30"></a>
        <div class="f2-top"><a class="f2-mail" href="mailto:${esc(CFG.CONTACT_EMAIL)}">${esc(CFG.CONTACT_EMAIL)}</a><nav aria-label="바로 가기">${links}<a href="/privacy"><b>개인정보 처리방침</b></a></nav></div>
        <div class="f2-info">${info}</div>
        <div class="f2-bot"><span>© ${new Date().getFullYear()} ${esc(CFG.SITE_NAME)} · LOUD</span><a href="/contact">협업 문의는 문의 페이지를 먼저 봐 주세요 →</a></div>
      </div>`;
      fillConfig(); return;
    }
    f.className = 'ftr';
    f.innerHTML = `<div class="ftr-in">
      <div class="ftr-brand">${logoHtml()}<p>AI로 만든 앱, 크게 울려 보세요.<br>파일 하나 올리면 바로 링크가 생겨요.</p></div>
      <nav class="ftr-col" aria-label="서비스"><h3>서비스</h3><a href="/#drop">앱 올리기</a><a href="/?tab=new">둘러보기</a><a href="/?tab=popular">인기 앱</a><a href="/policy#make">AI로 만드는 법</a></nav>
      <nav class="ftr-col" aria-label="커뮤니티"><h3>커뮤니티</h3><a href="/notes">라우드 노트</a><a href="/community">광장</a>${CFG.CHALLENGE_URL ? `<a href="${esc(CFG.CHALLENGE_URL)}" target="_blank" rel="noopener">${esc(CFG.CHALLENGE_TEXT || '바이브코딩 챌린지')}</a>` : ''}</nav>
      <nav class="ftr-col" aria-label="운영"><h3>운영</h3><a href="/contact">문의 · 제휴</a><a href="/terms">이용약관</a><a href="/policy">운영 정책</a><a href="/privacy"><b>개인정보처리방침</b></a><a href="/contact">신고 · 권리 침해</a></nav>
      <nav class="ftr-col" aria-label="소셜"><h3>소셜</h3>${sns}<a href="mailto:${esc(CFG.CONTACT_EMAIL)}">메일</a></nav>
    </div>
    <div class="ftr-info">
      <span>운영: <span data-op></span></span><span>문의: <a href="mailto:${esc(CFG.CONTACT_EMAIL)}" data-mail></a></span>${bizRows}
      <span class="ftr-c">© ${new Date().getFullYear()} <span data-site></span>. All rights reserved.</span>
    </div>`;
  }
  fillConfig();
}

function fillConfig(root = document) {
  root.querySelectorAll('[data-site]').forEach((e) => (e.textContent = CFG.SITE_NAME));
  root.querySelectorAll('[data-op]').forEach((e) => (e.textContent = CFG.OPERATOR));
  root.querySelectorAll('[data-mail]').forEach((e) => (e.textContent = CFG.CONTACT_EMAIL));
  root.querySelectorAll('[data-date]').forEach((e) => (e.textContent = CFG.EFFECTIVE_DATE));
  if (!document.title.includes(CFG.SITE_NAME)) document.title = `${document.title} · ${CFG.SITE_NAME}`;
}

// ── 창(모달) ──
function openModal(html) {
  closeModal();
  const w = document.createElement('div');
  w.className = 'modal-bg'; w.id = 'modal';
  w.innerHTML = `<section class="modal" role="dialog" aria-modal="true">${html}</section>`;
  w.addEventListener('click', (e) => { if (e.target === w) closeModal(); });
  document.body.appendChild(w);
  fillConfig(w);
  return w;
}
function closeModal() { $('#modal')?.remove(); }
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

// ── 구글 로그인 ──
function loadGsi() {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = no;
    document.head.appendChild(s);
  });
}
async function openLogin() {
  await App.ready;
  const m = openModal(`<h2>로그인</h2>
    <p class="sub">앱을 올리거나 좋아요·신고를 하려면 로그인이 필요해요. 앱은 로그인 없이도 할 수 있어요.</p>
    <label class="chk"><input type="checkbox" id="ag1"><span>만 14세 이상이에요 <em>(필수)</em></span></label>
    <label class="chk"><input type="checkbox" id="ag2"><span><a href="/terms" target="_blank">이용약관</a>과 <a href="/privacy" target="_blank">개인정보 수집·이용</a>에 동의해요 <em>(필수)</em><br>
      <small>수집 항목: 구글 계정 식별자, 이메일, 닉네임 · 목적: 회원 확인과 앱 관리 · 보관: 탈퇴할 때까지</small></span></label>
    <div id="gbtn" class="gbtn off"></div>
    <p class="sub" id="lmsg">두 항목에 체크하면 구글 로그인 버튼이 켜져요.</p>
    <button type="button" class="btn ghost" id="lclose">닫기</button>`);
  $('#lclose', m).onclick = closeModal;
  if (!App.clientId) { $('#lmsg', m).textContent = '구글 로그인 설정이 아직 안 됐어요 (운영자: README의 3단계를 확인해 주세요).'; return; }
  try { await loadGsi(); } catch { $('#lmsg', m).textContent = '구글 로그인 창을 불러오지 못했어요.'; return; }
  google.accounts.id.initialize({
    client_id: App.clientId,
    callback: async (r) => {
      try {
        await api('/api/auth/google', { method: 'POST', json: { credential: r.credential, agree: $('#ag1').checked && $('#ag2').checked } });
        const d = await api('/api/me'); App.me = d.user;
        closeModal(); App.onLogin();
      } catch (e) { $('#lmsg').textContent = e.message; }
    },
  });
  google.accounts.id.renderButton($('#gbtn', m), { theme: 'filled_blue', size: 'large', text: 'continue_with', locale: 'ko', width: 280 });
  const sync = () => $('#gbtn', m).classList.toggle('off', !($('#ag1', m).checked && $('#ag2', m).checked));
  $('#ag1', m).onchange = $('#ag2', m).onchange = sync;
}
async function needLogin() { await App.ready; if (App.me) return true; openLogin(); return false; }

// ── 앱 타일 ──
const COLORS = ['#2E86DE', '#10AC84', '#5F27CD', '#EE5253', '#0ABDE3', '#C44569', '#D35400', '#16A085', '#8E44AD', '#B8860B', '#1E3799', '#009432'];
function colorOf(id) { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; }
function tile(g, big) {
  const a = document.createElement('a');
  a.className = 'tile' + (big ? ' big' : '');
  a.href = '/game?id=' + encodeURIComponent(g.id);
  a.setAttribute('aria-label', g.name);
  a.style.background = colorOf(g.id);
  a.innerHTML = (g.has_logo ? `<img src="/logo/${encodeURIComponent(g.id)}" alt="" loading="lazy">` : `<span class="ini" aria-hidden="true">${esc([...g.name][0] || '?')}</span>`) +
    (g.staff ? '<span class="staff">운영진</span>' : '') + `<span class="cap">${esc(g.name)}</span>`;
  return a;
}
function fillGrid(el, games, bigEvery) {
  el.innerHTML = '';
  games.forEach((g, i) => el.appendChild(tile(g, bigEvery && i % bigEvery === 0)));
}

// ── 내가 써 본 앱 (이 기기에만 저장) ──
const Played = {
  list() { try { return JSON.parse(localStorage.getItem('played') || '[]'); } catch { return []; } },
  add(g) {
    try {
      const l = this.list().filter((x) => x.id !== g.id);
      l.unshift({ id: g.id, name: g.name, has_logo: g.has_logo });
      localStorage.setItem('played', JSON.stringify(l.slice(0, 60)));
    } catch {}
  },
};

// 올린 앱을 격리해서 미리 실행할 때 쓰는 준비 코드 (서버 withShim 과 같은 역할)
const SHIM = "<script>(function(){function mem(){var d={};return{getItem:function(k){return k in d?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}}['localStorage','sessionStorage'].forEach(function(n){try{window[n].getItem('x')}catch(e){try{Object.defineProperty(window,n,{value:mem(),configurable:true})}catch(e2){}}});function send(t,v){try{parent.postMessage({__vg:1,type:t,value:v},'*')}catch(e){}}window.VG={submitScore:function(n){n=Number(n);if(isFinite(n))send('score',n)},gameStart:function(){send('start')},gameOver:function(){send('over')}};})();</" + "script>";
function previewDoc(html) {
  const add = `<meta http-equiv="Content-Security-Policy" content="${CFG.GAME_CSP}">` + SHIM;
  const head = html.match(/<head[^>]*>/i);
  if (head) return html.replace(head[0], () => head[0] + add);
  const doc = html.match(/<!doctype[^>]*>/i);
  if (doc) return html.replace(doc[0], () => doc[0] + add);
  return add + html;
}

// 앱(격리된 iframe)이 VG.submitScore(점수)로 보낸 메시지만 받는다
function onGameMessage(frame, handler) {
  window.addEventListener('message', (e) => {
    if (!frame.isConnected || e.source !== frame.contentWindow) return;
    const d = e.data;
    if (!d || d.__vg !== 1 || typeof d.type !== 'string') return;
    handler(d.type, d.value);
  });
}

// 바이브코딩 도우미: 코드 붙여넣기 → 올리기 화면으로
function openPasteCode() {
  const m = openModal(`<h2>코드 붙여넣기</h2>
    <p class="sub">ChatGPT·Claude 등이 만들어 준 HTML 코드를 통째로 붙여 넣으세요. 파일로 저장할 필요가 없어요.</p>
    <label class="vh" for="pc">HTML 코드</label>
    <textarea class="fld" id="pc" rows="12" spellcheck="false" placeholder="<!DOCTYPE html> 로 시작하는 코드를 붙여 넣으세요" style="font-family:ui-monospace,monospace;font-size:12px"></textarea>
    <div class="row"><button class="btn ghost" type="button" id="pcno">취소</button><button class="btn" type="button" id="pcok" style="flex:2">이 코드로 올리기</button></div>`);
  $('#pcno', m).onclick = closeModal;
  $('#pcok', m).onclick = () => {
    let t = $('#pc', m).value.trim();
    const fence = t.match(/```(?:html)?\s*([\s\S]*?)```/i);  // AI 답변을 통째로 붙여도 코드 부분만 꺼낸다
    if (fence) t = fence[1].trim();
    if (!/<(html|body|canvas|script|div)[\s>]/i.test(t)) return toast('HTML 코드가 아닌 것 같아요');
    if (new Blob([t]).size > 5 * 1024 * 1024) return toast('앱 코드는 5MB까지 올릴 수 있어요');
    handOffGame({ name: '붙여넣은 앱.html', text: t });
  };
}
// 앱을 올리기 화면으로 넘긴다 (리믹스면 원작 정보도 함께)
function handOffGame(p) {
  try { sessionStorage.setItem('pendingGame', JSON.stringify(p)); location.href = '/upload'; }
  catch { toast('파일이 너무 커서 넘기지 못했어요. 올리기 화면에서 직접 골라 주세요'); setTimeout(() => (location.href = '/upload'), 1200); }
}

// AI에게 앱을 고쳐 달라고 할 때 쓸 부탁 문장 + 코드를 복사
async function copyFixPrompt(code) {
  const text = '아래 HTML 앱을 고쳐 줘. 바꾸고 싶은 점: [여기에 적기]\n' +
    '조건: HTML 파일 하나로, 외부 서버와 통신하지 말 것. 점수가 있으면 앱이 끝날 때 ' +
    'if (window.VG) VG.submitScore(점수); 를 불러 줘. 고친 전체 코드를 한 번에 보여 줘.\n\n```html\n' + code + '\n```';
  try { await navigator.clipboard.writeText(text); toast('AI에게 붙여 넣을 부탁 문장을 복사했어요'); }
  catch { toast('복사하지 못했어요. 브라우저 권한을 확인해 주세요'); }
}

document.addEventListener('DOMContentLoaded', renderHeader);

// ── 새 디자인 앱 카드 (게임 화면 등에서 사용) ──
const V2C = {
  hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; },
  cover(id) { return ['t-game', 't-quiz', 't-life', 't-draw'][V2C.hash(id) % 4]; },
  avatar(who) { return '/img/v2/av' + (V2C.hash(who || '?') % 6) + '.webp'; },
  num(v) { return Number(v || 0).toLocaleString('ko-KR'); },
};
function gameCard(g, i, ranked) {
  const by = g.nickname || '';
  return `<a class="gc" href="/game?id=${encodeURIComponent(g.id)}"><div class="gth"><img class="cv" src="/img/v2/${V2C.cover(g.id)}.webp" alt="" loading="lazy">${g.has_logo ? `<img class="logo" src="/logo/${encodeURIComponent(g.id)}" alt="" loading="lazy">` : `<span class="ttl">${esc(g.name)}</span>`}${ranked && i < 3 ? `<img class="medal" src="/img/v2/m${i + 1}.webp" alt="${i + 1}위">` : ''}<span class="pl"><img src="/img/v2/i-play.webp" alt=""></span>${g.staff ? '<span class="staff">운영진</span>' : ''}</div>
    <b>${esc(g.name)}</b><div class="meta"><img class="ga" src="${V2C.avatar(by)}" alt=""><span>${esc(by)}</span><span>${(g.plays || 0) >= 60 ? '<img class="hot" src="/img/v2/fire.webp" alt="인기">' : '▶ '}${V2C.num(g.plays)}회</span></div></a>`;
}
