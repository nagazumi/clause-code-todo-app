# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Next.js のバージョンに関する注意

このプロジェクトは **Next.js 16.5** で動いており、`cacheComponents: true` と `partialPrefetching: true` を有効にしている（`next.config.ts` 参照）。古い Next.js とは API が異なるため、見慣れない API を使う前に `node_modules/next/dist/docs/` の同梱ドキュメントを読むこと。`AGENTS.md` は `next dev` が自動で書き直すので、マーカーで囲まれたブロックは手で編集しない。

## コマンド

```bash
npm run db:up        # docker compose で PostgreSQL 17 を起動（healthy になるまで待つ）
npm run db:migrate   # 未適用の db/migrations/*.sql を適用（DATABASE_URL は .env.local から読む）
npm run db:stats     # todo の件数・完了率などを JSON で出力（読み取り専用。todo-stats サブエージェントが使う）
npm run db:down      # DB を停止（`docker compose down -v` ならデータ用ボリュームも削除）
npm run dev          # http://localhost:3000
npm run build        # 本番ビルド（DB 不要。Todo 一覧はリクエスト時に描画される）
npm run lint         # eslint
npx tsc --noEmit     # 型チェック
```

テストフレームワークはまだ導入していない。

`DATABASE_URL` は `.env.local`（gitignore 済み）に置く。コミットするのはひな形の `.env.example` だけ。

## アーキテクチャ

データの流れは「Server Component で読む → Server Action で書く → `refresh()` で再描画」。

- **DB 層（生 SQL、ORM なし）：** `src/lib/db.ts` が `pg.Pool` を 1 つだけ持つ。開発時は HMR のたびに接続が増えないよう `globalThis` にキャッシュする。`todo` テーブルへの SQL は `src/lib/todos.ts`、`project` テーブルへの SQL は `src/lib/projects.ts` に置く。この 3 ファイルは `server-only` を import しているので、Client Component から import してはいけない。値は必ず `$1` 形式のプレースホルダで渡す。
- **TS では `id` を `string` で扱う：** カラムが `BIGINT` で、`pg` は文字列で返すため。hidden の input や actions まで、最後まで文字列のまま扱う。外から来た id の検証は `src/lib/ids.ts` の `parseIdOrNull` を使う（`server-only` ではないので画面側からも使える）。
- **期日は `"YYYY-MM-DD"` の文字列で扱う：** `due` は `DATE` 型で、`pg` に任せると `Date` になってタイムゾーンで 1 日ずれる。SQL 側で `to_char` して文字列で返す。検証と「今日」の判定（Asia/Tokyo）は `src/lib/due.ts` の `isValidDue` / `todayJst`。
- **優先度：** `todo.priority` は `SMALLINT`（0: なし、1: 低、2: 中、3: 高）。値とラベルは `src/lib/priority.ts` にまとめていて、段階を変えるときは `003_add_priority.sql` の `CHECK` 制約と揃えること（変更は新しいマイグレーションで行う）。未完了一覧の並び順はユーザーが「期日」（期日 → 優先度が高い順 → 新しい順）か「優先度」（優先度が高い順 → 期日 → 新しい順）を選ぶ。選択は cookie `todo-sort`（`src/lib/sort.ts`）に保存し、`sort-toggle.tsx` → `setSortAction` で切り替える。`ORDER BY` は `todos.ts` の `ORDER_BY` に書いた文からだけ選ぶ。
- **タスクとプロジェクト：** `todo.project_id` が `NULL` のタスクは Inbox。`project` を消す機能はまだないが、外部キーは `ON DELETE SET NULL`（消したプロジェクトのタスクが Inbox に戻る）。プロジェクト名は大文字小文字・前後の空白を無視して一意（一意インデックス `project_name_key`、重複は Postgres エラー `23505`）。
- **読み取り：** `src/app/todo-list.tsx`（未完了一覧。`TodoFilter` で全件／Inbox／プロジェクトを切り替える）、`src/app/search/search-results.tsx`（検索結果）、`src/app/sidebar-loader.tsx`（サイドバーのプロジェクト一覧）は async の Server Component で、クエリの前に `await connection()` を呼ぶ。呼び出し側（`page.tsx`、`layout.tsx`）でこれを `<Suspense>` で囲んでいる。Cache Components ではこの組み合わせが必須で、ないとビルド時に DB クエリをプリレンダーしようとしてしまう。DB を読むコンポーネントを新しく作るときも同じ形にすること。`searchParams` と `params` は `page.tsx` で await せず、Promise のまま子に渡す。
- **画面構成：** 画面は `/`（全プロジェクトの未完了）、`/inbox`、`/projects/[id]`、`/search`（完了済みも含む）。左のサイドバーは `layout.tsx` に置き、DB を読む `sidebar-loader.tsx`（Server）と、`usePathname` を使う `sidebar-view.tsx`（Client）に分けている。動的ルート `/projects/[id]` では `usePathname` が Suspense を要求するので、`layout.tsx` で囲み、fallback（`SidebarSkeleton`）は pathname に依存しない静的な骨組みにする。`/projects/[id]` はプロジェクトの存在確認も Suspense の中で行うため、存在しない id は HTTP 200 のまま「見つかりません」画面になる。「タスクを追加」はモーダル（`add-task-dialog.tsx`）、プロジェクトの作成もモーダル（`create-project-dialog.tsx`）。狭い画面では ☰ ボタンで開くドロワーになる。一覧は未完了だけで、完了したタスクは `/search` からたどる。一覧の末尾からも追加できる（`inline-add-task.tsx`。表示中の画面のプロジェクトに固定し、期日と優先度を選べる）。各行の「編集」もモーダル（`edit-task-dialog.tsx`）で、タイトル・期日・優先度・プロジェクトを変更できる。
- **書き込み：** `src/app/actions.ts`（`"use server"`）は、まず入力をサーバー側で検証する（Server Action は直接 POST でも呼べるため）。その後 `todos.ts` / `projects.ts` を呼び、`next/cache` の `refresh()` を呼ぶ。`"use cache"` は使っていないので、無効化するタグはない。`addTodoAction`（フォーム項目 `title` / `due` / `priority` / `projectId`）、`updateTodoAction`（左の 4 つ + `id`）、`createProjectAction`（`name`）は `useActionState` 用のシグネチャ `(prevState, formData)` を取り、エラー時は入力値つきの state を返す。これでクライアント側のフォーム（`add-todo-form.tsx`。モーダルと一覧末尾の両方で使い、成功時の動きは `onAdded` で渡す）がエラーを表示し、入力内容を復元できる。タスクの入力欄は追加と編集で `todo-fields.tsx` を共有する。完了切替と削除は Server Component から素の `<form action>` で呼ぶので、JS なしでも動く。
- **完了切替はアトミック：** `UPDATE ... SET done = NOT done` の 1 文で反転する。更新処理は「読んでから書く」に分けず、SQL 1 文で書くこと。

## マイグレーション

- `scripts/migrate.mjs` は自作の実行スクリプト。`db/migrations/*.sql` をファイル名順に 1 ファイル 1 トランザクションで適用し、適用済みのファイルを `schema_migrations` に記録する。
- スキーマを変えるときは連番の新しいファイル（`002_*.sql`）を追加する。適用済みのファイルは編集しない（編集しても再実行されない）。
- タイトルの制約（前後の空白を除いて 1〜200 文字）は、`001_create_todo.sql` の `CHECK` 制約と、アプリ側の `MAX_TITLE`（`src/lib/limits.ts`）/ `maxLength` の両方で効いている。変えるときは両方を揃えること。
- プロジェクト名の制約（前後の空白を除いて 1〜50 文字）も同様に、`002_add_due_and_projects.sql` の `CHECK` 制約と `MAX_PROJECT_NAME`（`src/lib/limits.ts`）を揃えること。
- 文字数は `CHECK` の `char_length` と同じくコードポイント単位で数える（サーバー側は `src/lib/text.ts` の `charLength`）。HTML の `maxLength` は UTF-16 単位なので絵文字では厳しめになるが、入力の目安として残している。正しい判定はサーバー側で行う。
