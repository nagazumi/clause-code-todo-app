/**
 * ユーザー入力の文字列を DB に渡せる形に整える。
 * NUL 文字は Postgres の text が受け付けず、何度送っても保存できないので取り除く。
 */
export function cleanText(s: string): string {
  return s.replace(/\0/g, "").trim();
}

/**
 * 文字数をコードポイント単位で数える。Postgres の char_length と同じ数え方。
 * String#length は UTF-16 単位なので、絵文字などを 2 文字と数えてしまう。
 */
export function charLength(s: string): number {
  return Array.from(s).length;
}
