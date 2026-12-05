"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MAX_TITLE } from "@/lib/limits";
import { parseQuery } from "@/lib/search-query";
import { createTodo, deleteTodo, toggleTodo } from "@/lib/todos";

// title はエラー時に入力欄へ値を戻すため（React はアクション完了後にフォームをリセットする）
export type AddTodoState = { error?: string; title?: string };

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
  // 検索中（?q= 付き）に追加すると、refresh() では絞り込みが残って新しい Todo が見えないことがある。
  // その場合だけ "/" へ移動して検索を解除する。redirect は例外を投げるので try の外で呼ぶ。
  // （"/" から "/" への redirect は useActionState の古い state が残るので、検索中以外は refresh() のまま）
  if (await isSearching()) redirect("/");
  refresh();
  return {};
}

/** Server Action は呼び出し元ページの URL を直接受け取らないため、Referer の ?q= で判断する */
async function isSearching(): Promise<boolean> {
  const referer = (await headers()).get("referer");
  if (!referer) return false;
  try {
    return parseQuery(new URL(referer).searchParams.get("q")) !== "";
  } catch {
    return false;
  }
}

export async function toggleTodoAction(formData: FormData): Promise<void> {
  await toggleTodo(parseId(formData));
  refresh();
}

export async function deleteTodoAction(formData: FormData): Promise<void> {
  await deleteTodo(parseId(formData));
  refresh();
}
