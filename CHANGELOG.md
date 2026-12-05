# Changelog

このプロジェクトの主な変更点を記録する。書式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に従う。

## [Unreleased]

### 追加

- PostgreSQL に保存する Todo アプリ。Todo の追加・一覧表示・完了切替・削除ができ、完了切替と削除は JavaScript なしでも動く。
- Todo のタイトルは前後の空白を除いて 1〜200 文字（絵文字も 1 文字として数える）。入力が不正なときはフォームにエラーを表示し、入力内容を残す。
- タイトルの部分一致検索。検索語は URL の `?q=` に入るので、検索結果をブックマーク・共有できる。`%` や `_` も文字どおりに検索する。
- 検索中に Todo を追加すると絞り込みを解除して一覧に戻り、追加した Todo が隠れないようにする。
- 完了切替・削除で DB エラーが起きたときに、案内と再読み込みボタンを表示する。
- 開発用の PostgreSQL 17（`npm run db:up` / `db:down`）とマイグレーション（`npm run db:migrate`）。初回セットアップでは `.env.example` を `.env.local` にコピーして `DATABASE_URL` を設定し、`npm run db:migrate` を実行する。
- Todo の件数・完了率などを JSON で出力する `npm run db:stats`。
