"use client";

import { useActionState, useEffect, useRef } from "react";
import { MAX_TITLE } from "@/lib/limits";
import { addTodoAction, type AddTodoState } from "./actions";
import { inputClass } from "./styles";

export function AddTodoForm() {
  const [state, formAction, pending] = useActionState<AddTodoState, FormData>(
    addTodoAction,
    {},
  );
  const inputRef = useRef<HTMLInputElement>(null);

  const wasPending = useRef(false);

  // 送信が終わったとき（pending が true → false）だけフォーカスを戻し、続けて入力できるようにする。
  // 初回表示では動かさない（スマホでキーボードが勝手に開くのを防ぐ）
  useEffect(() => {
    if (wasPending.current && !pending) inputRef.current?.focus();
    wasPending.current = pending;
  }, [pending]);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          name="title"
          defaultValue={state.title}
          type="text"
          required
          maxLength={MAX_TITLE}
          placeholder="やることを入力…"
          autoComplete="off"
          aria-label="新しい Todo"
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "追加中…" : "追加"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}
