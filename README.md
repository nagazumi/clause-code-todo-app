# Todo App

Next.js (App Router) + TypeScript + Tailwind CSS + PostgreSQL（生SQL / `pg`）

## セットアップ

```bash
npm install
cp .env.example .env.local   # 既に存在する場合は不要
npm run db:up                # PostgreSQL を起動（healthy になるまで待つ）
npm run db:migrate           # db/migrations/*.sql を適用
npm run dev                  # http://localhost:3000
```

## 構成

| パス | 役割 |
| --- | --- |
| `docker-compose.yml` | PostgreSQL 17 (user/pass/db = `todo`) |
| `db/migrations/*.sql` | マイグレーション SQL。ファイル名順に適用 |
| `scripts/migrate.mjs` | 未適用の SQL を 1 ファイル 1 トランザクションで適用し `schema_migrations` に記録 |
| `src/lib/db.ts` | `pg.Pool`（サーバー専用） |
| `src/lib/todos.ts` | todo テーブルへの生 SQL クエリ |
| `src/app/actions.ts` | Server Actions（追加・完了切替・削除） |
| `src/app/page.tsx` | 画面。一覧は `<Suspense>` 内でリクエスト時に取得 |

## マイグレーションの追加

`db/migrations/002_xxx.sql` のように連番でファイルを追加し、`npm run db:migrate` を実行します。
適用済みファイルは編集せず、変更は新しいファイルとして追加してください。

## DB の初期化

```bash
docker compose down -v   # ボリュームごと削除
npm run db:up && npm run db:migrate
```
