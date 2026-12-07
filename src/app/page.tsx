import { Suspense } from "react";
import { h1Class, mainClass } from "./styles";
import { TodoList } from "./todo-list";

export default function Home() {
  return (
    <main className={mainClass}>
      <h1 className={h1Class}>タスク</h1>
      {/* DB を読む部分だけを Suspense で囲み、見出しとサイドバーは静的シェルとして即表示する */}
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <TodoList filter={{ kind: "all" }} showProject />
      </Suspense>
    </main>
  );
}
