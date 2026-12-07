import type { Metadata } from "next";
import { Suspense } from "react";
import { h1Class, mainClass } from "../styles";
import { TodoList } from "../todo-list";

export const metadata: Metadata = { title: "Inbox | Todo" };

export default function InboxPage() {
  return (
    <main className={mainClass}>
      <h1 className={h1Class}>Inbox</h1>
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <TodoList filter={{ kind: "inbox" }} />
      </Suspense>
    </main>
  );
}
