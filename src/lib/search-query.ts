import { MAX_TITLE } from "./limits";
import { cleanText } from "./text";

/** タイトルより長い検索語は一致しようがないので、タイトル上限で切る */
export const MAX_QUERY = MAX_TITLE;

export type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/**
 * URL の ?q= を検索語に正規化する。URL は誰でも書き換えられるので、
 * 配列・NUL 文字（Postgres が受け付けない）・長すぎる値もここで吸収する。
 */
export function parseQuery(raw: string | string[] | null | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return "";
  // slice は UTF-16 単位で切るので絵文字などを半分に割りうる。Array.from でコードポイント単位にする
  return Array.from(cleanText(value))
    .slice(0, MAX_QUERY)
    .join("");
}

/** page の searchParams から検索語を取り出す。await するので呼び出し側は <Suspense> の内側に置くこと */
export async function getQuery(searchParams: SearchParams): Promise<string> {
  return parseQuery((await searchParams).q);
}
