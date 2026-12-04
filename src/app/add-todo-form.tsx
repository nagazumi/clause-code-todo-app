"use client";

import { useActionState, useEffect, useRef } from "react";
import { addTodoAction, type AddTodoState } from "./actions";

export function AddTodoForm() {
  const [state, formAction, pending] = useActionState<AddTodoState, FormData>(
    addTodoAction,
    {},
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // 送信が終わったら入力欄にフォーカスを戻し、続けて入力できるようにする
  useEffect(() => {
    if (!pending) inputRef.current?.focus();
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
          maxLength={200}
          placeholder="やることを入力…"
          autoComplete="off"
          aria-label="新しい Todo"
          aria-invalid={state.error ? true : undefined}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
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
