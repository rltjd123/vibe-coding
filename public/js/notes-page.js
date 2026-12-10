// 라우드 노트: 자료실처럼 찾아보는 화면 (검색 + 도구·주제 칩 + 카드 목록). 글 보기는 board-page.js 가 그린다.
window.renderLibrary = function (root, B) {
  const q0 = new URLSearchParams(location.search);
  let tool = q0.get('tool') || '전체', topic = q0.get('topic') || '전체', kw = q0.get('q') || '';
  const count = (fn) => B.posts.filter(fn).length;
  const chips = (label, list, cur, key, has) => `
    <div class="lib-row"><span class="lib-k">${label}</span><div class="lib-chips">
      ${['전체', ...list].map((v) => `<button type="button" class="lib-chip" data-k="${key}" data-v="${esc(v)}" aria-pressed="${v === cur}">${esc(v)}${v === '전체' ? '' : ` <small>${count((p) => has(p, v))}</small>`}</button>`).join('')}
    </div></div>`;
  const hasTool = (p, v) => (p.tools || []).includes(v);
  const hasTopic = (p, v) => p.topic === v;
  const match = (p) => (tool === '전체' || hasTool(p, tool)) && (topic === '전체' || hasTopic(p, topic))
    && (!kw || (p.title + ' ' + (p.excerpt || '') + ' ' + p.body).toLowerCase().includes(kw.toLowerCase()));

  root.classList.add('lib');
  root.innerHTML = `
    <section class="lib-hero">
      <span class="lib-tag">LOUD NOTE</span>
      <h1>바이브코딩 자료, <mark>전부 무료</mark></h1>
      <p>운영진이 직접 써 보고 고른 명령문과 방법을 모았어요.<br>그대로 복사해서 바로 써 보세요.</p>
    </section>
    ${BOARD_PREVIEW ? '<p class="bd-preview">미리보기 화면이에요. 지금 보이는 자료는 모두 예시예요.</p>' : ''}
    <form class="lib-search" role="search" id="libForm"><label class="vh" for="libQ">자료 찾기</label>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="libQ" type="search" placeholder="제목이나 키워드로 찾기" value="${esc(kw)}" autocomplete="off"></form>
    <div id="libChips"></div>
    <p class="lib-n" id="libN"></p>
    <div class="lib-grid" id="libGrid"></div>`;

  function sync() {
    const u = new URLSearchParams();
    if (tool !== '전체') u.set('tool', tool); if (topic !== '전체') u.set('topic', topic); if (kw) u.set('q', kw);
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
  }
  function draw() {
    $('#libChips').innerHTML = chips('도구', B.tools, tool, 'tool', hasTool) + chips('주제', B.topics, topic, 'topic', hasTopic);
    $('#libChips').querySelectorAll('.lib-chip').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.k === 'tool') tool = b.dataset.v; else topic = b.dataset.v;
      sync(); draw();
    }));
    const rows = B.posts.filter(match);
    $('#libN').innerHTML = `<b>${rows.length}</b>편`;
    $('#libGrid').innerHTML = rows.map((p, i) => `
      <a class="lib-card${i === 0 && tool === '전체' && topic === '전체' && !kw ? ' hot' : ''}" href="?id=${p.id}">
        <span class="lib-tags">${(p.tools || []).map((t) => `<span class="lib-t tool">${esc(t)}</span>`).join('')}<span class="lib-t">${esc(p.topic)}</span></span>
        <b>${esc(p.title)}</b>
        <span class="lib-ex">${esc(p.excerpt || '')}</span>
        <span class="lib-meta">${esc(p.date)}</span>
        <span class="lib-go" aria-hidden="true">→</span>
      </a>`).join('') || '<p class="bd-empty">찾는 자료가 없어요. 다른 키워드로 찾아보세요.</p>';
  }
  $('#libForm').addEventListener('submit', (e) => e.preventDefault());
  $('#libQ').addEventListener('input', (e) => { kw = e.target.value.trim(); sync(); draw(); });
  draw();
};
