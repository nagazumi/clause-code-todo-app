"use client";

import { useActionState, useEffect, useRef } from "react";
import { MAX_TITLE } from "@/lib/limits";
import { addTodoAction, type AddTodoState } from "./actions";
import { inputClass } from "./styles";

/** クライアントに渡す最小限のプロジェクト情報 */
export type ProjectOption = { id: string; name: string };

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
  const [state, formAction, pending] = useActionState<AddTodoState, FormData>(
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
      <div className="flex">
        <input
          ref={inputRef}
          name="title"
          defaultValue={state.title}
          type="text"
          required
          maxLength={MAX_TITLE}
          placeholder="やることを入力…"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-label="新しい Todo"
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-600 dark:text-zinc-300">
        <label className="flex items-center gap-2">
          期日
          <input
            name="due"
            type="date"
            defaultValue={state.due}
            className={`${inputClass} flex-none py-1`}
          />
        </label>
        {projects ? (
          <label className="flex min-w-0 items-center gap-2">
            プロジェクト
            <select
              name="projectId"
              defaultValue={state.projectId ?? defaultProjectId}
              className={`${inputClass} min-w-0 flex-none py-1`}
            >
              <option value="">Inbox</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" name="projectId" value={defaultProjectId} />
        )}
      </div>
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
