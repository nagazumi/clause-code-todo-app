"use server";

import { refresh } from "next/cache";
import { MAX_TITLE } from "@/lib/limits";
import { charLength, cleanText } from "@/lib/text";
import { createTodo, deleteTodo, toggleTodo } from "@/lib/todos";

// title はエラー時に入力欄へ値を戻すため（React はアクション完了後にフォームをリセットする）
export type AddTodoState = { error?: string; title?: string };

/** todo.id は BIGINT。範囲外の値を DB に渡すと 22003 エラーで落ちるので、ここで弾く */
// tsconfig の target が ES2017 なので BigInt リテラル（123n）は使えず、文字列から作る
const MAX_BIGINT = BigInt("9223372036854775807");

// Server Action は UI 以外から直接 POST でも呼べるため、入力は必ずサーバー側で検証する
function parseId(formData: FormData): string {
  const id = formData.get("id");
  if (typeof id !== "string" || !/^\d{1,19}$/.test(id) || BigInt(id) > MAX_BIGINT) {
    throw new Error("不正な id です");
  }
  return id;
}

export async function addTodoAction(
  _prev: AddTodoState,
  formData: FormData,
): Promise<AddTodoState> {
  const raw = formData.get("title");
  const title = typeof raw === "string" ? cleanText(raw) : "";
  if (title.length === 0) return { error: "タイトルを入力してください" };
  // DB の CHECK（char_length）と同じくコードポイント単位で数える
  if (charLength(title) > MAX_TITLE) {
    return { error: `タイトルは ${MAX_TITLE} 文字以内にしてください`, title };
  }

  try {
    await createTodo(title);
  } catch (err) {
    console.error("createTodo failed", err);
    return { error: "保存に失敗しました。時間をおいて再度お試しください", title };
  }
  refresh();
  return {};
}

// 完了切替と削除は素の <form action> から呼ぶので、DB エラーは app/error.tsx が受け止める
export async function toggleTodoAction(formData: FormData): Promise<void> {
  await toggleTodo(parseId(formData));
  refresh();
}

export async function deleteTodoAction(formData: FormData): Promise<void> {
  await deleteTodo(parseId(formData));
  refresh();
}
