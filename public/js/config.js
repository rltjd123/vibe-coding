// ★ 사이트 기본 정보: 여기만 고치면 모든 화면과 약관에 반영됩니다.
window.CFG = {
  SITE_NAME: '라우드',
  OPERATOR: '이승민 (라우드)',          // 약관·개인정보처리방침에 표시되는 운영자
  CONTACT_EMAIL: 'loud05110315@gmail.com',      // 신고·권리침해·개인정보 문의를 받는 주소
  EFFECTIVE_DATE: '2026년 12월 8일',          // 약관 시행일 (예: 2026년 12월 20일)
  // 메인 화면 안내 배너: 두 값을 모두 채우면 나타나고, 하나라도 비우면 숨겨집니다.
  BANNER_TEXT: '',                     // 예: '여기 올린 앱, 플레이스토어까지 가 보고 싶다면'
  BANNER_URL: '',
  // 맨 아래 사업자 정보: 법인·사업자 등록 후 채우면 보여요. 빈 칸은 숨겨져요.
  // (유료 강의·챌린지를 온라인으로 팔기 시작하면 상호·대표·사업자번호·통신판매업 신고번호·주소 표시가 필요해요)
  BUSINESS: { name: '', ceo: '', regNo: '', mailOrderNo: '', address: '' },
  // 맨 위 상단 바: 주소를 넣은 것만 보입니다.
  INSTAGRAM_URL: '',                   // 예: 'https://www.instagram.com/아이디'
  YOUTUBE_URL: '',                     // 예: 'https://www.youtube.com/@아이디'
  CHALLENGE_TEXT: '바이브코딩 챌린지',   // 오른쪽 위 노란 버튼 글자
  CHALLENGE_URL: '',
  // 첫 화면 양옆 카드에서 넘겨 보는 소식 (사업·이벤트·공지). side: 'left' = 광장 쪽, 'right' = 라우드 노트 쪽
  // tag 작은 이름표, title 제목, text 한두 줄 설명(선택), img 그림(선택), url 누르면 갈 주소, cta 버튼 글자(선택)
  HEADLINES: [
    { side: 'right', tag: '이벤트', title: '[예시] 2주 바이브코딩 챌린지 사전 등록 시작', text: '사전 등록하면 수강료 할인. 자리가 정해져 있어요.', url: '/notes?id=n3', cta: '자세히 보기' },
    { side: 'right', tag: '라우드 소식', title: '[예시] 앱 새 버전 올리기 기능이 생겼어요', text: '이미 올린 앱을 고쳐서 다시 올릴 수 있어요.', url: '/notes' },
    { side: 'left', tag: '광장 이벤트', title: '[예시] 이번 주 "내 앱 자랑" 1등에게 커피 쿠폰', text: '광장에 내 앱을 자랑하고 좋아요를 받아 보세요.', url: '/community?cat=%EB%82%B4%20%EC%95%B1%20%EC%9E%90%EB%9E%91' },
  ],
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
