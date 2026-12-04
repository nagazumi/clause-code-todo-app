import "server-only";
import { Pool } from "pg";

// 開発時の HMR でモジュールが再評価されるたびに Pool が増えないよう、globalThis に保持する
const globalForDb = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;
