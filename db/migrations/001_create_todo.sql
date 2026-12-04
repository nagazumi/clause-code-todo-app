-- 001: todo テーブル作成
CREATE TABLE todo (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title   TEXT        NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
  done    BOOLEAN     NOT NULL DEFAULT FALSE,
  created TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 一覧表示は created の新しい順で取得するため
CREATE INDEX todo_created_idx ON todo (created DESC);
