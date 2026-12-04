"use server";

import { refresh } from "next/cache";
import { createTodo, deleteTodo, toggleTodo } from "@/lib/todos";

// title はエラー時に入力欄へ値を戻すため（React はアクション完了後にフォームをリセットする）
export type AddTodoState = { error?: string; title?: string };

const MAX_TITLE = 200;

// Server Action は UI 以外から直接 POST でも呼べるため、入力は必ずサーバー側で検証する
function parseId(formData: FormData): string {
  const id = formData.get("id");
  if (typeof id !== "string" || !/^\d+$/.test(id)) {
    throw new Error("不正な id です");
  }
  return id;
}

export async function addTodoAction(
  _prev: AddTodoState,
  formData: FormData,
): Promise<AddTodoState> {
  const raw = formData.get("title");
  const title = typeof raw === "string" ? raw.trim() : "";
  if (title.length === 0) return { error: "タイトルを入力してください" };
  if (title.length > MAX_TITLE) return { error: `タイトルは ${MAX_TITLE} 文字以内にしてください`, title };

  try {
    await createTodo(title);
  } catch (err) {
    console.error("createTodo failed", err);
    return { error: "保存に失敗しました。時間をおいて再度お試しください", title };
  }
  refresh();
  return {};
}

export async function toggleTodoAction(formData: FormData): Promise<void> {
  await toggleTodo(parseId(formData));
  refresh();
}

export async function deleteTodoAction(formData: FormData): Promise<void> {
  await deleteTodo(parseId(formData));
  refresh();
}
