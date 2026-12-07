// BigInt リテラル（123n）は tsconfig の target（ES2017）では使えないので、文字列から作る
const MAX_BIGINT = BigInt("9223372036854775807");

/**
 * BIGINT の id として使える文字列なら、そのまま返す。数字 1〜19 桁で BIGINT の範囲内であること。
 * 範囲外の値を DB に渡すと 22003 エラーで落ちるので、DB に渡す前にここで弾く。
 * Client Component からも使えるよう、server-only にはしない。
 */
export function parseIdOrNull(raw: unknown): string | null {
  if (typeof raw !== "string" || !/^\d{1,19}$/.test(raw)) return null;
  return BigInt(raw) > MAX_BIGINT ? null : raw;
}
