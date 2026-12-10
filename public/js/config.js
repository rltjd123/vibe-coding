// ★ 사이트 기본 정보: 여기만 고치면 모든 화면과 약관에 반영됩니다.
window.CFG = {
  SITE_NAME: '라우드',
  OPERATOR: '이승민 (라우드)',          // 약관·개인정보처리방침에 표시되는 운영자
  CONTACT_EMAIL: 'loud05110315@gmail.com',      // 신고·권리침해·개인정보 문의를 받는 주소
  EFFECTIVE_DATE: '2026년 12월 8일',          // 약관 시행일 (예: 2026년 12월 20일)
  // 메인 화면 안내 배너: 두 값을 모두 채우면 나타나고, 하나라도 비우면 숨겨집니다.
  BANNER_TEXT: '',                     // 예: '여기 올린 앱, 플레이스토어까지 가 보고 싶다면'
  BANNER_URL: '',
  // 맨 위 상단 바: 주소를 넣은 것만 보입니다.
  INSTAGRAM_URL: '',                   // 예: 'https://www.instagram.com/아이디'
  YOUTUBE_URL: '',                     // 예: 'https://www.youtube.com/@아이디'
  CHALLENGE_TEXT: '바이브코딩 챌린지',   // 오른쪽 위 노란 버튼 글자
  CHALLENGE_URL: '',
  // 첫 화면 행성 (3~8개). 그림·이름·누르면 갈 주소를 바꾸면 릴스·뉴스·이벤트 무엇이든 띄울 수 있어요.
  // 주소 예: 앱 검색 '/?tab=search&q=게임', 라우드 노트 글 '/notes?id=n2', 인스타 릴스 'https://www.instagram.com/reel/...'
  ORBIT: [
    { label: '게임',      img: '/img/hb/show-game.webp',  url: '/?tab=search&q=게임',   glow: 'rgba(76,201,240,.5)' },
    { label: '퀴즈 · 공부', img: '/img/hb/show-quiz.webp',  url: '/?tab=search&q=퀴즈',   glow: 'rgba(140,90,230,.55)' },
    { label: '생활 도구',  img: '/img/hb/show-tool.webp',  url: '/?tab=search&q=도구',   glow: 'rgba(46,196,120,.5)' },
    { label: '그림판',    img: '/img/hb/show-draw.webp',  url: '/?tab=search&q=그림',   glow: 'rgba(230,57,70,.5)' },
    { label: '음악',      img: '/img/hb/show-music.webp', url: '/?tab=search&q=음악',   glow: 'rgba(255,210,63,.5)' },
  ],                   // 버튼을 누르면 갈 주소 (비우면 버튼이 숨겨짐)
  // 첫 화면 대표 앱: 앱 주소(game?id= 뒤의 값)를 넣으면 그 앱을 크게 보여 줍니다. 비우면 가장 많이 실행된 앱.
  FEATURED_ID: '',
  FEATURED_LABEL: '이번 주 추천 앱',   // FEATURED_ID 를 넣었을 때 붙는 이름표                      // 예: 'https://강의-사전등록-페이지-주소'
};

// 유저 앱 격리 규칙 (서버 src/lib.js 의 GAME_CSP 와 같은 내용이어야 합니다)
(function () {
  var CDN = 'https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com';
  window.CFG.GAME_CSP =
    "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: data: " + CDN + '; ' +
    "style-src 'unsafe-inline' " + CDN + ' https://fonts.googleapis.com; ' +
    'font-src data: https://fonts.gstatic.com ' + CDN + '; img-src data: blob:; media-src data: blob:; ' +
    "worker-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  window.CFG.GAME_SANDBOX = 'allow-scripts allow-pointer-lock';
})();
