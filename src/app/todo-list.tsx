import { cookies } from "next/headers";
import { connection } from "next/server";
import { listProjects } from "@/lib/projects";
import { parseSort, SORT_COOKIE } from "@/lib/sort";
import { listOpenTodos, type TodoFilter } from "@/lib/todos";
import { InlineAddTask } from "./inline-add-task";
import { SortToggle } from "./sort-toggle";
import { TodoItem } from "./todo-item";

/**
 * 未完了のタスクの一覧。完了したタスクは /search からたどる。
 * 末尾の追加は表示中の画面のプロジェクトに固定する（プロジェクト画面ならそのプロジェクト、それ以外は Inbox）。
 */
export async function TodoList({
  filter,
  showProject = false,
}: {
  filter: TodoFilter;
  /** 複数のプロジェクトのタスクが混ざる画面では、各行にプロジェクト名を出す */
  showProject?: boolean;
}) {
  // ビルド時のプリレンダーではここで止まり、DB クエリはリクエスト時にだけ実行される
  await connection();
  const sort = parseSort((await cookies()).get(SORT_COOKIE)?.value);
  const [todos, projects] = await Promise.all([listOpenTodos(filter, sort), listProjects()]);
  const projectOptions = projects.map(({ id, name }) => ({ id, name }));

  return (
    <div className="flex flex-col gap-3">
      {todos.length === 0 ? (
        <p className="py-8 text-center text-zinc-500">未完了のタスクはありません</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-500">残り {todos.length} 件</p>
            <SortToggle current={sort} />
          </div>
          <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                projects={projectOptions}
                showProject={showProject}
              />
            ))}
          </ul>
        </>
      )}
      <InlineAddTask projectId={filter.kind === "project" ? filter.id : ""} />
    </div>
  );
}
