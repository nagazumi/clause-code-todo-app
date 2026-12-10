import { deleteTodoAction, toggleTodoAction } from "./actions";
import { EditTaskButton } from "./edit-task-dialog";
import type { ProjectOption } from "./todo-fields";
import { todayJst } from "@/lib/due";
import { NO_PRIORITY, priorityLabel, type Priority } from "@/lib/priority";
import type { Todo } from "@/lib/todos";

const dateFormat = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tokyo",
});

/** 優先度の文字色。「なし」は表示しないので色もない */
const priorityClass: Record<Exclude<Priority, 0>, string> = {
  3: "font-medium text-red-600 dark:text-red-400",
  2: "font-medium text-amber-700 dark:text-amber-400",
  1: "font-medium text-blue-600 dark:text-blue-400",
};

/** "2026-12-10" → "12月10日"（年は出さない） */
function formatDue(due: string): string {
  const [, m, d] = due.split("-");
  return `${Number(m)}月${Number(d)}日`;
}

/** 一覧と検索結果で共通の 1 行。完了済み（検索結果にだけ出る）は打ち消し線で表示する */
export function TodoItem({
  todo,
  projects,
  showProject = false,
}: {
  todo: Todo;
  /** 編集モーダルのプロジェクト選択肢 */
  projects: ProjectOption[];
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
          {todo.priority !== NO_PRIORITY && (
            // 完了済みは目立たせないので色を付けない
            <span className={todo.done ? undefined : priorityClass[todo.priority]}>
              優先度 {priorityLabel(todo.priority)}
            </span>
          )}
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

      <div className="flex shrink-0 items-center gap-1">
        <EditTaskButton
          // クライアントに渡すのは編集に必要な項目だけ
          todo={{
            id: todo.id,
            title: todo.title,
            due: todo.due,
            priority: todo.priority,
            projectId: todo.projectId,
          }}
          projects={projects}
        />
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
      </div>
    </li>
  );
}
