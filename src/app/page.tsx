import { Suspense } from "react";
import { AddTodoForm } from "./add-todo-form";
import type { SearchParams } from "@/lib/search-query";
import { SearchForm, SearchFormView } from "./search-form";
import { TodoList } from "./todo-list";

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  // searchParams はここでは await しない。Cache Components では Suspense の外で
  // await するとページ全体がリクエスト待ちになるため、Promise のまま子に渡す
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Todo</h1>
      <AddTodoForm />
      <Suspense fallback={<SearchFormView />}>
        <SearchForm searchParams={searchParams} />
      </Suspense>
      {/* DB を読む部分だけを Suspense で囲み、見出しとフォームは静的シェルとして即表示する */}
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <TodoList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
