/**
 * タイトルの最大文字数。db/migrations/001_create_todo.sql の CHECK 制約と揃えること。
 * Client Component からも import するので、server-only なモジュールには置かない。
 */
export const MAX_TITLE = 200;
