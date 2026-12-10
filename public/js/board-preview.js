// 커뮤니티(광장)·자료실(라우드 노트) 미리보기용 예시 글.
// 아직 글 저장 기능이 없어서 화면 확인용 예시만 보여 준다. 운영을 시작하면 서버(D1)에서 불러오도록 바꾼다.
const BOARD_PREVIEW = true;

const BOARD = {
  community: {
    name: '광장',
    desc: '만든 앱 자랑, 막히는 질문, 같이 만들 사람 찾기',
    cats: ['질문', '내 앱 자랑', '같이 만들 사람'],
    posts: [
      { id: 'c1', cat: '내 앱 자랑', title: '[예시] 처음으로 AI한테 시켜서 타자 연습 게임 만들어 봤어요', by: '예시유저1', date: '12월 10일', body: '예시 글이에요.\n실제 운영을 시작하면 여기에 유저가 쓴 글이 들어가요.\n\n올린 앱 링크를 붙이면 바로 눌러서 써 볼 수 있게 할 예정이에요.', comments: [{ by: '예시유저2', text: '예시 댓글이에요. 재밌네요!' }, { by: '예시유저3', text: '점수 순위표도 붙여 보세요' }] },
      { id: 'c2', cat: '질문', title: '[예시] 휴대폰에서 터치가 안 먹는데 AI한테 뭐라고 하면 되나요?', by: '예시유저4', date: '12월 10일', body: '예시 질문 글이에요.\n이런 질문에 다른 유저나 운영진이 댓글로 답해 주는 공간이에요.', comments: [{ by: '라우드 운영진', staff: true, text: '예시 답변: "마우스 클릭과 함께 터치 이벤트도 처리해 줘"라고 덧붙여 보세요.' }] },
      { id: 'c3', cat: '같이 만들 사람', title: '[예시] 그림 그려 줄 사람 구해요, 코드는 제가 AI로 할게요', by: '예시유저5', date: '12월 9일', body: '예시 글이에요.\n같이 앱을 만들 사람을 찾는 글이 올라오는 곳이에요.', comments: [] },
      { id: 'c4', cat: '질문', title: '[예시] 파일이 5MB를 넘으면 어떻게 줄여요?', by: '예시유저6', date: '12월 9일', body: '예시 질문 글이에요.', comments: [{ by: '예시유저1', text: '이미지를 코드로 그리게 하면 확 줄어요' }] },
      { id: 'c5', cat: '내 앱 자랑', title: '[예시] 30초 구구단 퀴즈, 최고 점수 깨 보세요', by: '예시유저7', date: '12월 8일', body: '예시 글이에요.', comments: [] },
    ],
  },
  notes: {
    name: '라우드 노트',
    desc: '운영진이 고른 AI 소식과 바이브코딩 자료',
    cats: ['AI 소식', '바이브코딩 팁', '공지'],
    tools: ['ChatGPT', 'Claude', 'Gemini', 'Cursor'],
    topics: ['앱 만들기', '프롬프트', '게임', '디자인', '배포·공유', 'AI 소식', '공지'],
    posts: [
      { id: 'n1', cat: '바이브코딩 팁', tools: ['ChatGPT', 'Claude'], topic: '프롬프트', title: '[예시] AI에게 앱을 시킬 때 꼭 넣을 다섯 줄', excerpt: '이 다섯 줄만 붙이면 라우드에 바로 올릴 수 있는 HTML 파일 하나가 나와요.', by: '라우드 운영진', staff: true, date: '12월 10일', body: '예시 자료 글이에요.\n\n1. HTML 파일 하나로 만들어 줘\n2. 인터넷 연결 없이 돌아가게 해 줘\n3. 휴대폰 터치도 되게 해 줘\n4. 파일은 5MB를 넘지 않게 해 줘\n5. 완성된 전체 코드를 한 번에 보여 줘', comments: [] },
      { id: 'n2', cat: 'AI 소식', tools: [], topic: 'AI 소식', title: '[예시] 이번 주 AI 소식 3줄 요약', excerpt: '운영진이 직접 쓴 3줄 요약과 원문 링크만 올려요.', by: '라우드 운영진', staff: true, date: '12월 10일', body: '예시 글이에요.\n실제로는 운영진이 직접 쓴 3줄 요약과 원문 링크만 올려요.\n기사 본문을 그대로 옮기지는 않아요.', link: { label: '원문 보기 (예시)', url: '#' }, comments: [] },
      { id: 'n3', cat: '공지', tools: [], topic: '공지', title: '[예시] 라우드 바이브코딩 챌린지 사전 등록 안내', excerpt: '강의나 챌린지 소식이 여기에 올라가요.', by: '라우드 운영진', staff: true, date: '12월 9일', body: '예시 공지 글이에요.\n강의나 챌린지 소식이 여기에 올라가요.', comments: [] },
      { id: 'n4', cat: '바이브코딩 팁', tools: ['Claude'], topic: '게임', title: '[예시] 만든 앱에 점수 순위표 붙이는 법', excerpt: 'AI에게 "점수를 라우드 순위표로 보내 줘"라고 시키는 방법.', by: '라우드 운영진', staff: true, date: '12월 8일', body: '예시 자료 글이에요.', comments: [] },
      { id: 'n5', cat: '바이브코딩 팁', tools: ['ChatGPT'], topic: '앱 만들기', title: '[예시] 휴대폰에서 터치가 안 될 때 고치는 한 문장', excerpt: '마우스만 되고 손가락은 안 먹을 때 AI에게 이렇게 말해 보세요.', by: '라우드 운영진', staff: true, date: '12월 8일', body: '예시 자료 글이에요.', comments: [] },
      { id: 'n6', cat: '바이브코딩 팁', tools: ['Gemini', 'Claude'], topic: '디자인', title: '[예시] 픽셀 그림체로 앱 꾸미는 프롬프트', excerpt: '그림 파일 없이 코드만으로 픽셀 느낌을 내는 요청법.', by: '라우드 운영진', staff: true, date: '12월 7일', body: '예시 자료 글이에요.', comments: [] },
      { id: 'n7', cat: '바이브코딩 팁', tools: ['Cursor'], topic: '배포·공유', title: '[예시] 파일이 5MB를 넘을 때 줄이는 법', excerpt: '그림을 코드로 그리게 하면 용량이 확 줄어요.', by: '라우드 운영진', staff: true, date: '12월 6일', body: '예시 자료 글이에요.', comments: [] },
      { id: 'n8', cat: '바이브코딩 팁', tools: ['ChatGPT', 'Claude', 'Gemini'], topic: '게임', title: '[예시] 30분 만에 만드는 첫 게임: 별 피하기', excerpt: '처음 만드는 사람을 위한 단계별 명령문 모음.', by: '라우드 운영진', staff: true, date: '12월 5일', body: '예시 자료 글이에요.', comments: [] },
    ],
  },
};
