"use client";

import { useActionState, useEffect, useRef } from "react";
import { addTodoAction, type TodoFormState } from "./actions";
import { TodoFields, type ProjectOption } from "./todo-fields";

type Props = {
  /** 渡すとプロジェクトの選択欄を出す。省略すると defaultProjectId で固定する（一覧末尾の追加） */
  projects?: ProjectOption[];
  /** 既定（固定）のプロジェクトの id。空文字は Inbox */
  defaultProjectId: string;
  /** 追加に成功したときに呼ぶ（モーダルはここで閉じる） */
  onAdded?: () => void;
  /** 渡すと「キャンセル」ボタンを出す */
  onCancel?: () => void;
  /** 表示した時点で入力欄にフォーカスする。常設の場所では指定しない */
  autoFocus?: boolean;
};

export function AddTodoForm({ projects, defaultProjectId, onAdded, onCancel, autoFocus }: Props) {
  const [state, formAction, pending] = useActionState<TodoFormState, FormData>(
    addTodoAction,
    {},
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const wasPending = useRef(false);

  // 送信が終わったとき（pending が true → false）だけ動かす。
  // 成功なら onAdded を呼び、フォーカスを入力欄に戻して続けて入力できるようにする。
  // 初回表示では動かさない（スマホでキーボードが勝手に開くのを防ぐ）
  useEffect(() => {
    if (wasPending.current && !pending) {
      if (!state.error) onAdded?.();
      inputRef.current?.focus();
    }
    wasPending.current = pending;
  }, [pending, state.error, onAdded]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <TodoFields
        titleRef={inputRef}
        titleLabel="新しい Todo"
        title={state.title}
        due={state.due}
        priority={state.priority}
        projects={projects}
        projectId={state.projectId ?? defaultProjectId}
        autoFocus={autoFocus}
        invalid={Boolean(state.error)}
      />
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            キャンセル
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "追加中…" : "追加"}
        </button>
      </div>
    </form>
  );
}
