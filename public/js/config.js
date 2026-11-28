// ★ 사이트 기본 정보: 여기만 고치면 모든 화면과 약관에 반영됩니다.
window.CFG = {
  SITE_NAME: '[사이트 이름]',
  OPERATOR: '[운영자 이름]',          // 약관·개인정보처리방침에 표시되는 운영자
  CONTACT_EMAIL: '[문의 이메일]',      // 신고·권리침해·개인정보 문의를 받는 주소
  EFFECTIVE_DATE: '[시행일]',          // 약관 시행일 (예: 2026년 12월 20일)
};

// 유저 게임 격리 규칙 (서버 src/lib.js 의 GAME_CSP 와 같은 내용이어야 합니다)
(function () {
  var CDN = 'https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com';
  window.CFG.GAME_CSP =
    "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: data: " + CDN + '; ' +
    "style-src 'unsafe-inline' " + CDN + ' https://fonts.googleapis.com; ' +
    'font-src data: https://fonts.gstatic.com ' + CDN + '; img-src data: blob:; media-src data: blob:; ' +
    "worker-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  window.CFG.GAME_SANDBOX = 'allow-scripts allow-pointer-lock';
})();
