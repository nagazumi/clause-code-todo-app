import { connection } from "next/server";
import { listProjects } from "@/lib/projects";
import { getQuery, type SearchParams } from "@/lib/search-query";
import { searchTodos } from "@/lib/todos";
import { TodoItem } from "../todo-item";

/** 検索結果。完了済みのタスクもここからたどれる（未完了が先、完了済みは打ち消し線） */
export async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const q = await getQuery(searchParams);

  if (!q) {
    return (
      <p className="py-8 text-center text-zinc-500">
        タイトルで検索できます（完了したタスクも含みます）
      </p>
    );
  }

  const [todos, projects] = await Promise.all([searchTodos(q), listProjects()]);
  if (todos.length === 0) {
    return <p className="py-8 text-center text-zinc-500">「{q}」に一致するタスクはありません</p>;
  }

  const remaining = todos.filter((t) => !t.done).length;
  const projectOptions = projects.map(({ id, name }) => ({ id, name }));
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-zinc-500">
        「{q}」の検索結果 {todos.length} 件（うち未完了 {remaining} 件）
      </p>
      <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} projects={projectOptions} showProject />
        ))}
      </ul>
    </div>
  );
}
