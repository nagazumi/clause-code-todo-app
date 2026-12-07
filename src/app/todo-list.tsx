import { connection } from "next/server";
import { listOpenTodos } from "@/lib/todos";
import { InlineAddTask } from "./inline-add-task";
import { TodoItem } from "./todo-item";

/** 未完了のタスクの一覧。完了したタスクは /search からたどる */
export async function TodoList() {
  // ビルド時のプリレンダーではここで止まり、DB クエリはリクエスト時にだけ実行される
  await connection();
  const todos = await listOpenTodos();

  return (
    <div className="flex flex-col gap-3">
      {todos.length === 0 ? (
        <p className="py-8 text-center text-zinc-500">未完了のタスクはありません</p>
      ) : (
        <>
          <p className="text-sm text-zinc-500">残り {todos.length} 件</p>
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        </>
      )}
      <InlineAddTask />
    </div>
  );
}
