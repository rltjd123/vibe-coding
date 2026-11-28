-- 2차 업데이트: 리믹스와 순위표
ALTER TABLE games ADD COLUMN allow_remix INTEGER NOT NULL DEFAULT 0;
ALTER TABLE games ADD COLUMN remix_of TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS scores (
  game_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  best REAL NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (game_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_scores_game ON scores(game_id, best DESC);
