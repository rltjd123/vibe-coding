// 광장·라우드 노트 공용 화면: 목록(분류 탭) ↔ 글 보기. BOARD_KEY 는 각 html 에서 정한다.
(function () {
  const B = BOARD[BOARD_KEY];
  const q = new URLSearchParams(location.search);
  let cat = q.get('cat') || '전체';
  const root = $('#board-root');
  document.title = B.name;

  const soon = () => toast('미리보기라서 아직 글을 쓸 수 없어요');
  const staffMark = (p) => (p.staff ? '<span class="bd-staffb">운영진</span>' : '');

  function list() {
    const cats = ['전체', ...B.cats];
    const rows = B.posts.filter((p) => cat === '전체' || p.cat === cat);
    root.innerHTML = `
      <section class="glow-card bd-head">
        <div><span class="pill">${BOARD_KEY === 'notes' ? '라우드 노트' : '커뮤니티'}</span><h1>${esc(B.name)}<span>.</span></h1><p>${esc(B.desc)}</p></div>
        <button class="btn-k" type="button" id="write">${BOARD_KEY === 'notes' ? '자료 올리기 (운영진)' : '글쓰기'}</button>
      </section>
      ${BOARD_PREVIEW ? '<p class="notice">미리보기 화면이에요. 지금 보이는 글은 모두 예시이고, 글쓰기는 아직 열리지 않았어요.</p>' : ''}
      <div class="bd-tabs" role="tablist">${cats.map((c) => `<button class="chip" type="button" role="tab" aria-pressed="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <ul class="bd-list">${rows.map((p) => `
        <li><a href="?id=${p.id}">
          <span class="bd-cat">${esc(p.cat)}</span>
          <b>${esc(p.title)}</b>
          <span class="bd-meta">${esc(p.by)}${staffMark(p)} · ${esc(p.date)}${p.comments.length ? ` · 댓글 ${p.comments.length}` : ''}</span>
        </a></li>`).join('') || '<li class="bd-empty">아직 글이 없어요. 첫 글을 남겨 보세요.</li>'}
      </ul>`;
    root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.cat;
      history.replaceState(null, '', cat === '전체' ? location.pathname : `?cat=${encodeURIComponent(cat)}`);
      list();
    }));
    $('#write').addEventListener('click', soon);
  }

  function view(p) {
    document.title = `${p.title} · ${B.name}`;
    root.innerHTML = `
      <a class="bd-back" href="${location.pathname}">← ${esc(B.name)} 목록</a>
      <article class="bd-post">
        <span class="bd-cat">${esc(p.cat)}</span>
        <h1>${esc(p.title)}</h1>
        <p class="bd-meta">${esc(p.by)}${staffMark(p)} · ${esc(p.date)}</p>
        <div class="bd-body">${esc(p.body)}</div>
        ${p.link ? `<a class="btn ghost" href="${esc(p.link.url)}" target="_blank" rel="noopener">${esc(p.link.label)} ↗</a>` : ''}
        <div class="bd-actions"><button class="ibtn" type="button" id="pShare">링크 복사</button><button class="ibtn" type="button" id="pReport">신고</button></div>
      </article>
      <section class="bd-comments" aria-label="댓글">
        <h2>댓글 ${p.comments.length}</h2>
        <ul>${p.comments.map((c) => `<li><b>${esc(c.by)}${staffMark(c)}</b><p>${esc(c.text)}</p></li>`).join('') || '<li class="bd-empty">첫 댓글을 남겨 보세요.</li>'}</ul>
        <form class="bd-cform" id="cform"><label class="vh" for="ctext">댓글</label><textarea class="fld" id="ctext" rows="2" placeholder="댓글을 남겨 보세요"></textarea><button class="btn-k" type="submit">남기기</button></form>
      </section>`;
    $('#cform').addEventListener('submit', (e) => { e.preventDefault(); soon(); });
    $('#pReport').addEventListener('click', soon);
    $('#pShare').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); toast('링크를 복사했어요'); } catch { toast('주소창의 링크를 복사해 주세요'); }
    });
  }

  const id = q.get('id');
  const post = id && B.posts.find((p) => p.id === id);
  if (post) view(post);
  else if (BOARD_KEY === 'notes' && window.renderLibrary) renderLibrary(root, B);
  else list();
})();
