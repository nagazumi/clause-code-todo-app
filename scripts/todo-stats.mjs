// todo テーブルの集計を JSON で出力する（読み取り専用）
// 使い方: npm run db:stats
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error(JSON.stringify({ error: "DATABASE_URL が設定されていません (.env.local を確認してください)" }));
  process.exit(1);
}

const client = new pg.Client({ connectionString });

try {
  await client.connect();
  // 1 回のスキャンで全指標を出す。COUNT は BIGINT（pg では文字列）なので ::int にキャストする
  const { rows } = await client.query(`
    SELECT
      COUNT(*)::int                                     AS total,
      COUNT(*) FILTER (WHERE done)::int                 AS done,
      COUNT(*) FILTER (WHERE NOT done)::int             AS remaining,
      ROUND(100.0 * COUNT(*) FILTER (WHERE done) / NULLIF(COUNT(*), 0), 1)::float
                                                        AS completion_rate_percent,
      COUNT(*) FILTER (
        WHERE created >= date_trunc('day', now() AT TIME ZONE 'Asia/Tokyo') AT TIME ZONE 'Asia/Tokyo'
      )::int                                            AS created_today_jst,
      COUNT(*) FILTER (WHERE created >= now() - interval '7 days')::int
                                                        AS created_last_7_days,
      MIN(created) FILTER (WHERE NOT done)              AS oldest_open_created,
      MAX(created)                                      AS latest_created
    FROM todo
  `);
  console.log(JSON.stringify({ ...rows[0], generated_at: new Date().toISOString() }, null, 2));
} catch (err) {
  // 接続失敗時は IPv4/IPv6 両方の失敗をまとめた AggregateError になり、message が空になる
  const message = err.message || err.errors?.map((e) => e.message).join("; ") || String(err);
  console.error(JSON.stringify({ error: message, code: err.code }));
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
