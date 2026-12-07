import "server-only";
import { pool } from "./db";

export type Project = {
  /** BIGINT は文字列で返る */
  id: string;
  name: string;
  created: Date;
  /** 未完了タスクの数 */
  openCount: number;
};

const SELECT = `
  SELECT p.id, p.name, p.created,
         (SELECT count(*)::int FROM todo t WHERE t.project_id = p.id AND NOT t.done) AS "openCount"
  FROM project p`;

export async function listProjects(): Promise<Project[]> {
  const { rows } = await pool.query<Project>(`${SELECT} ORDER BY p.created, p.id`);
  return rows;
}

export async function getProject(id: string): Promise<Project | null> {
  const { rows } = await pool.query<Project>(`${SELECT} WHERE p.id = $1`, [id]);
  return rows[0] ?? null;
}

/** 名前の重複（一意制約違反 23505）はそのまま throw する。呼び出し側で判別すること */
export async function createProject(name: string): Promise<Project> {
  const { rows } = await pool.query<Project>(
    `INSERT INTO project (name) VALUES ($1)
     RETURNING id, name, created, 0 AS "openCount"`,
    [name],
  );
  return rows[0];
}
