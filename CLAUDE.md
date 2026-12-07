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

- **DB 層（生 SQL、ORM なし）：** `src/lib/db.ts` が `pg.Pool` を 1 つだけ持つ。開発時は HMR のたびに接続が増えないよう `globalThis` にキャッシュする。`todo` テーブルへの SQL はすべて `src/lib/todos.ts` に置く。どちらのファイルも `server-only` を import しているので、Client Component から import してはいけない。値は必ず `$1` 形式のプレースホルダで渡す。
- **TS では `id` を `string` で扱う：** カラムが `BIGINT` で、`pg` は文字列で返すため。hidden の input や actions の `parseId` まで、最後まで文字列のまま扱う。
- **読み取り：** `src/app/todo-list.tsx`（`/` の未完了一覧）と `src/app/search/search-results.tsx`（`/search` の検索結果）は async の Server Component で、クエリの前に `await connection()` を呼ぶ。`page.tsx` 側でこれを `<Suspense>` で囲んでいる。Cache Components ではこの組み合わせが必須で、ないとビルド時に DB クエリをプリレンダーしようとしてしまう。DB を読むコンポーネントを新しく作るときも同じ形にすること。`searchParams` は `/search` の `page.tsx` で await せず、Promise のまま子に渡す。
- **画面構成：** 左のサイドバー（`src/app/sidebar.tsx`、`layout.tsx` に置く）に「タスクを追加」「検索」「タスク」がある。「タスクを追加」はモーダル（`add-task-dialog.tsx`）、「検索」は `/search` ページ。狭い画面では ☰ ボタンで開くドロワーになる。`/` の一覧は未完了だけで、完了したタスクは `/search` からたどる（`todos.ts` の `listOpenTodos` と `searchTodos`）。一覧の末尾からも追加できる（`inline-add-task.tsx`）。
- **書き込み：** `src/app/actions.ts`（`"use server"`）は、まず入力をサーバー側で検証する（Server Action は直接 POST でも呼べるため）。その後 `todos.ts` を呼び、`next/cache` の `refresh()` を呼ぶ。`"use cache"` は使っていないので、無効化するタグはない。`addTodoAction` は `useActionState` 用のシグネチャ `(prevState, formData)` を取り、`{ error, title }` を返す。これでクライアント側のフォーム（`add-todo-form.tsx`。モーダルと一覧末尾の両方で使い、成功時の動きは `onAdded` で渡す）がエラーを表示し、入力内容を復元できる。完了切替と削除は Server Component から素の `<form action>` で呼ぶので、JS なしでも動く。
- **完了切替はアトミック：** `UPDATE ... SET done = NOT done` の 1 文で反転する。更新処理は「読んでから書く」に分けず、SQL 1 文で書くこと。

## マイグレーション

- `scripts/migrate.mjs` は自作の実行スクリプト。`db/migrations/*.sql` をファイル名順に 1 ファイル 1 トランザクションで適用し、適用済みのファイルを `schema_migrations` に記録する。
- スキーマを変えるときは連番の新しいファイル（`002_*.sql`）を追加する。適用済みのファイルは編集しない（編集しても再実行されない）。
- タイトルの制約（前後の空白を除いて 1〜200 文字）は、`001_create_todo.sql` の `CHECK` 制約と、アプリ側の `MAX_TITLE`（`src/lib/limits.ts`）/ `maxLength` の両方で効いている。変えるときは両方を揃えること。
- 文字数は `CHECK` の `char_length` と同じくコードポイント単位で数える（サーバー側は `src/lib/text.ts` の `charLength`）。HTML の `maxLength` は UTF-16 単位なので絵文字では厳しめになるが、入力の目安として残している。正しい判定はサーバー側で行う。
