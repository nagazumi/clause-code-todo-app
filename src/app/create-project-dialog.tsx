"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_PROJECT_NAME } from "@/lib/limits";
import { createProjectAction, type CreateProjectState } from "./actions";
import { inputClass } from "./styles";

function CreateProjectForm({
  onCreated,
  onCancel,
}: {
  onCreated: (id: string) => void;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState<CreateProjectState, FormData>(
    createProjectAction,
    {},
  );

  // コールバックは毎回作り直されるので ref 経由で呼び、createdId が変わったときだけ動かす（二重遷移の防止）
  const onCreatedRef = useRef(onCreated);
  useEffect(() => {
    onCreatedRef.current = onCreated;
  });

  // 作成に成功したら、モーダルを閉じて作ったプロジェクトの画面へ移動する
  useEffect(() => {
    if (state.createdId) onCreatedRef.current(state.createdId);
  }, [state.createdId]);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <div className="flex">
        <input
          name="name"
          defaultValue={state.name}
          type="text"
          required
          maxLength={MAX_PROJECT_NAME}
          placeholder="プロジェクト名…"
          autoComplete="off"
          autoFocus
          aria-label="プロジェクト名"
          aria-invalid={state.error ? true : undefined}
          className={inputClass}
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-4 py-2 font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {pending ? "作成中…" : "作成"}
        </button>
      </div>
    </form>
  );
}

/** 「プロジェクト」見出しの横の「＋」ボタンと、押すと開く作成モーダル（追加モーダルと同じ作り） */
export function CreateProjectButton({
  className,
  children,
  onOpen,
}: {
  className?: string;
  children: ReactNode;
  onOpen?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [formKey, setFormKey] = useState(0);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        aria-label="プロジェクトを作成"
        className={className}
        onClick={() => {
          onOpen?.();
          dialogRef.current?.showModal();
        }}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="create-project-title"
        onClose={() => setFormKey((k) => k + 1)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="visible m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <div className="flex flex-col gap-4 p-5">
          <h2 id="create-project-title" className="text-lg font-bold">
            プロジェクトを作成
          </h2>
          <CreateProjectForm
            key={formKey}
            onCancel={close}
            onCreated={(id) => {
              close();
              router.push(`/projects/${id}`);
            }}
          />
        </div>
      </dialog>
    </>
  );
}
