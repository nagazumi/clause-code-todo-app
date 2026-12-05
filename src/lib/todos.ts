import "server-only";
import { pool } from "./db";

export type Todo = {
  /** BIGINT は JS の number の安全範囲を超えうるため、pg は文字列で返す */
  id: string;
  title: string;
  done: boolean;
  created: Date;
};

const COLUMNS = "id, title, done, created";

/** LIKE のワイルドカード（% _）とエスケープ文字（\）を文字どおりに扱わせる */
function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, "\\$&");
}

/**
 * query を渡すとタイトルの部分一致（大文字小文字を区別しない）で絞り込む。
 * Postgres の LIKE は既定で \ をエスケープ文字に使うので ESCAPE 句は書かない
 * （テンプレート文字列内で `ESCAPE '\'` と書くと `ESCAPE ''` になり、エスケープが無効になる）。
 */
export async function listTodos(query?: string): Promise<Todo[]> {
  const where = query ? "WHERE title ILIKE $1" : "";
  const params = query ? [`%${escapeLike(query)}%`] : [];
  const { rows } = await pool.query<Todo>(
    `SELECT ${COLUMNS} FROM todo ${where} ORDER BY created DESC, id DESC`,
    params,
  );
  return rows;
}

export async function createTodo(title: string): Promise<Todo> {
  const { rows } = await pool.query<Todo>(
    `INSERT INTO todo (title) VALUES ($1) RETURNING ${COLUMNS}`,
    [title],
  );
  return rows[0];
}

/** 読み取り→書き込みに分けず、SQL 1 文で反転させるので同時実行でも整合する */
export async function toggleTodo(id: string): Promise<Todo | null> {
  const { rows } = await pool.query<Todo>(
    `UPDATE todo SET done = NOT done WHERE id = $1 RETURNING ${COLUMNS}`,
    [id],
  );
  return rows[0] ?? null;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const { rowCount } = await pool.query("DELETE FROM todo WHERE id = $1", [id]);
  return (rowCount ?? 0) > 0;
}
