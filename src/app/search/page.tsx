import type { Metadata } from "next";
import { Suspense } from "react";
import type { SearchParams } from "@/lib/search-query";
import { SearchForm, SearchFormView } from "./search-form";
import { SearchResults } from "./search-results";

export const metadata: Metadata = { title: "検索 | Todo" };

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  // searchParams はここでは await しない。Cache Components では Suspense の外で
  // await するとページ全体がリクエスト待ちになるため、Promise のまま子に渡す
  return (
    <main className="mx-auto flex w-full max-w-xl min-w-0 flex-1 flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">検索</h1>
      <Suspense fallback={<SearchFormView />}>
        <SearchForm searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
