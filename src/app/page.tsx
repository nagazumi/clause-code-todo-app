import { Suspense } from "react";
import { TodoList } from "./todo-list";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl min-w-0 flex-1 flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">タスク</h1>
      {/* DB を読む部分だけを Suspense で囲み、見出しとサイドバーは静的シェルとして即表示する */}
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <TodoList />
      </Suspense>
    </main>
  );
}
