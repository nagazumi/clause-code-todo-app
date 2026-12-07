import { deleteTodoAction, toggleTodoAction } from "./actions";
import { todayJst } from "@/lib/due";
import type { Todo } from "@/lib/todos";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tokyo",
});

/** "2026-12-10" → "12月10日"（年は出さない） */
function formatDue(due: string): string {
  const [, m, d] = due.split("-");
  return `${Number(m)}月${Number(d)}日`;
}

/** 一覧と検索結果で共通の 1 行。完了済み（検索結果にだけ出る）は打ち消し線で表示する */
export function TodoItem({
  todo,
  showProject = false,
}: {
  todo: Todo;
  /** プロジェクト名（Inbox は「Inbox」）を出す。「タスク」画面と検索結果で使う */
  showProject?: boolean;
}) {
  // 期限切れは「今日より前」。完了済みは赤くしない
  const overdue = todo.due !== null && !todo.done && todo.due < todayJst();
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
        <div className="flex flex-wrap items-center gap-x-3 text-xs text-zinc-500">
          {todo.due && (
            <span
              className={overdue ? "font-medium text-red-600 dark:text-red-400" : undefined}
            >
              <span className="sr-only">期日 </span>
              <time dateTime={todo.due}>{formatDue(todo.due)}</time>
              {overdue && <span className="sr-only">（期限切れ）</span>}
            </span>
          )}
          {showProject && <span>{todo.projectName ?? "Inbox"}</span>}
          <time dateTime={todo.created.toISOString()}>{dateFormat.format(todo.created)}</time>
        </div>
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
