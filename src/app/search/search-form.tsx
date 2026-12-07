import Form from "next/form";
import Link from "next/link";
import { getQuery, MAX_QUERY, type SearchParams } from "@/lib/search-query";
import { inputClass } from "../styles";

/**
 * 検索フォーム。GET で ?q= を付けて "/search" に遷移するだけなので、JS なしでも動く。
 * searchParams を await するので、呼び出し側で <Suspense> に入れること。
 */
export async function SearchForm({ searchParams }: { searchParams: SearchParams }) {
  return <SearchFormView q={await getQuery(searchParams)} />;
}

/** Suspense の fallback でも同じ見た目を出せるよう、表示部分を分けておく */
export function SearchFormView({ q = "" }: { q?: string }) {
  return (
    // key を変えると、検索のたびに defaultValue が新しい q で入れ直される
    <Form key={q} action="/search" role="search" className="flex gap-2">
      <input
        name="q"
        type="search"
        defaultValue={q}
        maxLength={MAX_QUERY}
        placeholder="タイトルで検索…"
        autoComplete="off"
        aria-label="Todo を検索"
        className={inputClass}
      />
      <button
        type="submit"
        className="rounded-lg border border-zinc-300 px-4 py-2 font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        検索
      </button>
      {q && (
        <Link
          href="/search"
          className="rounded-lg px-3 py-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
        >
          クリア
        </Link>
      )}
    </Form>
  );
}
