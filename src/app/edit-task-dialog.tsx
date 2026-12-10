"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import type { Priority } from "@/lib/priority";
import { updateTodoAction, type TodoFormState } from "./actions";
import { TodoFields, type ProjectOption } from "./todo-fields";

type EditableTodo = {
  id: string;
  title: string;
  due: string | null;
  priority: Priority;
  projectId: string | null;
};

/** タスクの行に置く「編集」ボタンと、押すと開くモーダル */
export function EditTaskButton({
  todo,
  projects,
}: {
  todo: EditableTodo;
  projects: ProjectOption[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // フォームは開いているあいだだけ作る。開くたびに最新の値から始まり、前回の入力やエラーは残らない
  const [open, setOpen] = useState(false);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-label={`「${todo.title}」を編集`}
        onClick={() => {
          dialogRef.current?.showModal();
          setOpen(true);
        }}
        className="rounded px-2 py-1 text-sm text-zinc-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
      >
        編集
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        // dialog 自身（= 背景の ::backdrop 部分）が押されたときだけ閉じる
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:bg-zinc-900 dark:text-zinc-100"
      >
        {open && (
          <div className="flex flex-col gap-4 p-5">
            <h2 id={titleId} className="text-lg font-bold">
              タスクを編集
            </h2>
            <EditTodoForm todo={todo} projects={projects} onClose={close} />
          </div>
        )}
      </dialog>
    </>
  );
}

function EditTodoForm({
  todo,
  projects,
  onClose,
}: {
  todo: EditableTodo;
  projects: ProjectOption[];
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState<TodoFormState, FormData>(
    updateTodoAction,
    {},
  );
  const wasPending = useRef(false);

  // 送信が終わったとき（pending が true → false）にエラーがなければ閉じる
  useEffect(() => {
    if (wasPending.current && !pending && !state.error) onClose();
    wasPending.current = pending;
  }, [pending, state.error, onClose]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={todo.id} />
      <TodoFields
        titleLabel="タイトル"
        title={state.title ?? todo.title}
        due={state.due ?? todo.due ?? ""}
        priority={state.priority ?? String(todo.priority)}
        projects={projects}
        projectId={state.projectId ?? todo.projectId ?? ""}
        autoFocus
        invalid={Boolean(state.error)}
      />
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-4 py-2 font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "保存中…" : "保存"}
        </button>
      </div>
    </form>
  );
}
