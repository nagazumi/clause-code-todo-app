import { connection } from "next/server";
import { getQuery, type SearchParams } from "@/lib/search-query";
import { listTodos, type Todo } from "@/lib/todos";
import { deleteTodoAction, toggleTodoAction } from "./actions";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tokyo",
});

export async function TodoList({ searchParams }: { searchParams: SearchParams }) {
  // ビルド時のプリレンダーではここで止まり、DB クエリはリクエスト時にだけ実行される
  await connection();
  const q = await getQuery(searchParams);
  const todos = await listTodos(q);

  if (todos.length === 0) {
    return (
      <p className="py-8 text-center text-zinc-500">
        {q ? `「${q}」に一致する Todo はありません` : "Todo はまだありません"}
      </p>
    );
  }

  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-zinc-500">
        {q
          ? `「${q}」の検索結果 ${todos.length} 件（うち未完了 ${remaining} 件）`
          : `残り ${remaining} 件 / 全 ${todos.length} 件`}
      </p>
      <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </ul>
    </div>
  );
}

function TodoItem({ todo }: { todo: Todo }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <form action={toggleTodoAction}>
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          aria-label={todo.done ? "未完了に戻す" : "完了にする"}
          className={`flex size-5 items-center justify-center rounded border text-xs ${
            todo.done
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-zinc-400 hover:border-blue-500"
          }`}
        >
          {todo.done && "✓"}
        </button>
      </form>

      <div className="min-w-0 flex-1">
        <p
          className={`break-words ${
            todo.done ? "text-zinc-400 line-through" : "text-zinc-900 dark:text-zinc-100"
          }`}
        >
          {todo.title}
        </p>
        <time dateTime={todo.created.toISOString()} className="text-xs text-zinc-500">
          {dateFormat.format(todo.created)}
        </time>
      </div>

      <form action={deleteTodoAction}>
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          aria-label={`「${todo.title}」を削除`}
          className="rounded px-2 py-1 text-sm text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
        >
          削除
        </button>
      </form>
    </li>
  );
}
