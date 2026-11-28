-- D1 데이터베이스 구조
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,           -- 구글 계정 식별자
  email TEXT NOT NULL,
  nickname TEXT NOT NULL,
  agreed_at TEXT NOT NULL,       -- 약관·개인정보 동의 시각
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  controls TEXT NOT NULL DEFAULT '',   -- key,mouse,touch
  howto TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',  -- pending | approved | rejected | hidden
  review_note TEXT NOT NULL DEFAULT '',
  auto_flags TEXT NOT NULL DEFAULT '',
  has_logo INTEGER NOT NULL DEFAULT 0,
  logo_type TEXT NOT NULL DEFAULT '',
  plays INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  dislikes INTEGER NOT NULL DEFAULT 0,
  reports INTEGER NOT NULL DEFAULT 0,
  sns_consent INTEGER NOT NULL DEFAULT 0,
  allow_remix INTEGER NOT NULL DEFAULT 0,  -- 다른 회원이 고쳐 만들기 허용
  remix_of TEXT NOT NULL DEFAULT '',       -- 원작 게임 ID
  consent_version TEXT NOT NULL,
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status, created_at);
CREATE INDEX IF NOT EXISTS idx_games_owner ON games(owner_id);

CREATE TABLE IF NOT EXISTS votes (
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  value INTEGER NOT NULL,        -- 1 좋아요, -1 싫어요
  PRIMARY KEY (game_id, user_id)
);

CREATE TABLE IF NOT EXISTS scores (
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  best REAL NOT NULL,            -- 그 회원의 최고 점수
  updated_at TEXT NOT NULL,
  PRIMARY KEY (game_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_scores_game ON scores(game_id, best DESC);

CREATE TABLE IF NOT EXISTS reports (
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (game_id, user_id)
);
