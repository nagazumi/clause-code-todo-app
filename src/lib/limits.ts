/**
 * タイトルの最大文字数。db/migrations/001_create_todo.sql の CHECK 制約と揃えること。
 * Client Component からも import するので、server-only なモジュールには置かない。
 */
export const MAX_TITLE = 200;

/**
 * プロジェクト名の最大文字数。db/migrations/002_add_due_and_projects.sql の CHECK 制約と揃えること。
 */
export const MAX_PROJECT_NAME = 50;
