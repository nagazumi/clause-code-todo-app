"use client";

import { useRef, useState, type ReactNode } from "react";
import { AddTodoForm } from "./add-todo-form";
import type { ProjectOption } from "./todo-fields";

/**
 * 「タスクを追加」ボタンと、押すと開くモーダル。
 * ネイティブの <dialog> を showModal() で開くので、Esc で閉じる・フォーカスを閉じ込める・
 * 背景を操作させない、はブラウザがやってくれる。
 */
export function AddTaskButton({
  projects,
  defaultProjectId,
  className,
  children,
  onOpen,
}: {
  projects: ProjectOption[];
  /** 今開いている画面のプロジェクトの id。それ以外は空文字（Inbox） */
  defaultProjectId: string;
  className?: string;
  children: ReactNode;
  /** モーダルを開く直前に呼ぶ（スマホのドロワーを閉じるのに使う） */
  onOpen?: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // 閉じるたびに key を変えて、フォームの入力内容とエラー表示を捨てる
  const [formKey, setFormKey] = useState(0);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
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
        aria-labelledby="add-task-title"
        onClose={() => setFormKey((k) => k + 1)}
        // dialog 自身（= 背景の ::backdrop 部分）が押されたときだけ閉じる
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="visible m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-zinc-900 shadow-xl backdrop:bg-black/40 dark:bg-zinc-900 dark:text-zinc-100"
      >
        <div className="flex flex-col gap-4 p-5">
          <h2 id="add-task-title" className="text-lg font-bold">
            タスクを追加
          </h2>
          <AddTodoForm
            // 閉じたとき、または開いている画面が変わったときに入れ直して、既定のプロジェクトを反映する
            key={`${formKey}-${defaultProjectId}`}
            projects={projects}
            defaultProjectId={defaultProjectId}
            autoFocus onAdded={close}
            onCancel={close}
          />
        </div>
      </dialog>
    </>
  );
}
