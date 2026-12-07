"use server";

import { refresh } from "next/cache";
import { isValidDue } from "@/lib/due";
import { parseIdOrNull } from "@/lib/ids";
import { MAX_PROJECT_NAME, MAX_TITLE } from "@/lib/limits";
import { createProject } from "@/lib/projects";
import { charLength, cleanText } from "@/lib/text";
import { createTodo, deleteTodo, toggleTodo } from "@/lib/todos";

// title / due / projectId はエラー時に入力欄へ値を戻すため（React はアクション完了後にフォームをリセットする）
export type AddTodoState = { error?: string; title?: string; due?: string; projectId?: string };

export type CreateProjectState = { error?: string; name?: string; createdId?: string };

// Server Action は UI 以外から直接 POST でも呼べるため、入力は必ずサーバー側で検証する
function parseId(formData: FormData): string {
  const id = parseIdOrNull(formData.get("id"));
  if (id === null) throw new Error("不正な id です");
  return id;
}

/** pg のエラーコード（23505: 一意制約違反、23503: 外部キー違反）を判別する */
function pgCode(err: unknown): string | undefined {
  return typeof err === "object" && err !== null && "code" in err
    ? String((err as { code: unknown }).code)
    : undefined;
}

function field(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v : "";
}

export async function addTodoAction(
  _prev: AddTodoState,
  formData: FormData,
): Promise<AddTodoState> {
  const title = cleanText(field(formData, "title"));
  const dueRaw = field(formData, "due");
  const projectIdRaw = field(formData, "projectId");
  // エラー時は入力値をそのまま返して、フォームを復元できるようにする
  const echo = { title, due: dueRaw, projectId: projectIdRaw };

  if (title.length === 0) return { error: "タイトルを入力してください", ...echo };
  // DB の CHECK（char_length）と同じくコードポイント単位で数える
  if (charLength(title) > MAX_TITLE) {
    return { error: `タイトルは ${MAX_TITLE} 文字以内にしてください`, ...echo };
  }
  if (dueRaw !== "" && !isValidDue(dueRaw)) {
    return { error: "期日の形式が正しくありません", ...echo };
  }
  const due = dueRaw === "" ? null : dueRaw;

  let projectId: string | null = null;
  if (projectIdRaw !== "") {
    projectId = parseIdOrNull(projectIdRaw);
    if (projectId === null) return { error: "プロジェクトが正しくありません", ...echo };
  }

  try {
    await createTodo({ title, due, projectId });
  } catch (err) {
    if (pgCode(err) === "23503") {
      return { error: "プロジェクトが見つかりません", ...echo };
    }
    console.error("createTodo failed", err);
    return { error: "保存に失敗しました。時間をおいて再度お試しください", ...echo };
  }
  refresh();
  return {};
}

export async function createProjectAction(
  _prev: CreateProjectState,
  formData: FormData,
): Promise<CreateProjectState> {
  const name = cleanText(field(formData, "name"));
  if (name.length === 0) return { error: "プロジェクト名を入力してください", name };
  if (charLength(name) > MAX_PROJECT_NAME) {
    return { error: `プロジェクト名は ${MAX_PROJECT_NAME} 文字以内にしてください`, name };
  }

  let project;
  try {
    project = await createProject(name);
  } catch (err) {
    if (pgCode(err) === "23505") {
      return { error: "同じ名前のプロジェクトがあります", name };
    }
    console.error("createProject failed", err);
    return { error: "保存に失敗しました。時間をおいて再度お試しください", name };
  }
  refresh();
  return { createdId: project.id };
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
