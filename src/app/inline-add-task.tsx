"use client";

import { useState } from "react";
import { AddTodoForm } from "./add-todo-form";

/** 一覧の末尾に置く「＋ タスクを追加」。押すとその場に入力欄が開く */
export function InlineAddTask() {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-lg px-2 py-2 text-zinc-500 hover:bg-zinc-100 hover:text-blue-600 dark:hover:bg-zinc-800"
      >
        <span aria-hidden className="text-xl leading-none">
          ＋
        </span>
        タスクを追加
      </button>
    );
  }

  // 追加しても開いたままにして、続けて入力できるようにする（閉じるのはキャンセルだけ）
  return <AddTodoForm autoFocus onCancel={() => setOpen(false)} />;
}
