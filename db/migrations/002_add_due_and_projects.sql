-- 002: プロジェクトと期日を追加
CREATE TABLE project (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name    TEXT        NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 50),
  created TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 名前の重複は大文字小文字・前後の空白を無視して禁止する
CREATE UNIQUE INDEX project_name_key ON project (lower(btrim(name)));

ALTER TABLE todo ADD COLUMN due DATE;
-- project_id が NULL のタスクは Inbox。プロジェクトを消しても（今は消す機能はない）タスクは残す
ALTER TABLE todo ADD COLUMN project_id BIGINT REFERENCES project (id) ON DELETE SET NULL;
CREATE INDEX todo_project_idx ON todo (project_id);
