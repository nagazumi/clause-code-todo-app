import "server-only";
import { pool } from "./db";

export type Todo = {
  /** BIGINT は JS の number の安全範囲を超えうるため、pg は文字列で返す */
  id: string;
  title: string;
  done: boolean;
  created: Date;
  /** "YYYY-MM-DD"。pg は DATE を Date にしてしまうので、SQL 側で文字列にする */
  due: string | null;
  /** null = Inbox */
  projectId: string | null;
  /** project を LEFT JOIN して取得。Inbox は null */
  projectName: string | null;
};

export type TodoFilter = { kind: "all" } | { kind: "inbox" } | { kind: "project"; id: string };

const COLUMNS = `t.id, t.title, t.done, t.created,
  to_char(t.due, 'YYYY-MM-DD') AS due,
  t.project_id AS "projectId",
  p.name AS "projectName"`;

const FROM = "todo t LEFT JOIN project p ON p.id = t.project_id";

/** LIKE のワイルドカード（% _）とエスケープ文字（\）を文字どおりに扱わせる */
function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, "\\$&");
}

/** 一覧用。完了済みは含めない（完了したタスクは検索からたどる）。期日が近い順（期日なしは最後）→ 新しい順 */
export async function listOpenTodos(filter: TodoFilter = { kind: "all" }): Promise<Todo[]> {
  let where = "NOT t.done";
  const params: string[] = [];
  if (filter.kind === "inbox") {
    where += " AND t.project_id IS NULL";
  } else if (filter.kind === "project") {
    where += " AND t.project_id = $1";
    params.push(filter.id);
  }
  const { rows } = await pool.query<Todo>(
    `SELECT ${COLUMNS} FROM ${FROM} WHERE ${where}
     ORDER BY t.due NULLS LAST, t.created DESC, t.id DESC`,
    params,
  );
  return rows;
}

/**
 * タイトルの部分一致（大文字小文字を区別しない）で、完了済みも含めて探す。未完了を先に並べる。
 * Postgres の LIKE は既定で \ をエスケープ文字に使うので ESCAPE 句は書かない
 * （テンプレート文字列内で `ESCAPE '\'` と書くと `ESCAPE ''` になり、エスケープが無効になる）。
 */
export async function searchTodos(query: string): Promise<Todo[]> {
  const { rows } = await pool.query<Todo>(
    `SELECT ${COLUMNS} FROM ${FROM} WHERE t.title ILIKE $1 ORDER BY t.done, t.created DESC, t.id DESC`,
    [`%${escapeLike(query)}%`],
  );
  return rows;
}

/** projectId が存在しない id だと FK 違反（23503）で throw する。呼び出し側で判別すること */
export async function createTodo(input: {
  title: string;
  due: string | null;
  projectId: string | null;
}): Promise<Todo> {
  const { rows } = await pool.query<Todo>(
    `WITH t AS (
       INSERT INTO todo (title, due, project_id) VALUES ($1, $2, $3) RETURNING *
     )
     SELECT ${COLUMNS} FROM t LEFT JOIN project p ON p.id = t.project_id`,
    [input.title, input.due, input.projectId],
  );
  return rows[0];
}

/** 読み取り→書き込みに分けず、SQL 1 文で反転させるので同時実行でも整合する */
export async function toggleTodo(id: string): Promise<Todo | null> {
  const { rows } = await pool.query<Todo>(
    `WITH t AS (
       UPDATE todo SET done = NOT done WHERE id = $1 RETURNING *
     )
     SELECT ${COLUMNS} FROM t LEFT JOIN project p ON p.id = t.project_id`,
    [id],
  );
  return rows[0] ?? null;
}

/**
 * タイトル・期日・プロジェクトをまとめて書き換える。完了状態は変えない。対象がなければ false。
 * projectId が存在しない id だと FK 違反（23503）で throw する。呼び出し側で判別すること
 */
export async function updateTodo(
  id: string,
  input: { title: string; due: string | null; projectId: string | null },
): Promise<boolean> {
  const { rowCount } = await pool.query(
    "UPDATE todo SET title = $2, due = $3, project_id = $4 WHERE id = $1",
    [id, input.title, input.due, input.projectId],
  );
  return (rowCount ?? 0) > 0;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM todo WHERE id = $1", [id]);
  return (rowCount ?? 0) > 0;
}
