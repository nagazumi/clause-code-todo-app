-- 003: タスクの優先度を追加（0: なし、1: 低、2: 中、3: 高）。大きいほど高いので、そのまま並べ替えに使える
ALTER TABLE todo ADD COLUMN priority SMALLINT NOT NULL DEFAULT 0 CHECK (priority BETWEEN 0 AND 3);
