"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { isValidDue } from "@/lib/due";
import { parseIdOrNull } from "@/lib/ids";
import { MAX_PROJECT_NAME, MAX_TITLE } from "@/lib/limits";
import { parsePriorityOrNull } from "@/lib/priority";
import { createProject } from "@/lib/projects";
import { parseSort, SORT_COOKIE } from "@/lib/sort";
import { charLength, cleanText } from "@/lib/text";
import { createTodo, deleteTodo, toggleTodo, updateTodo, type TodoInput } from "@/lib/todos";

// title / due / priority / projectId はエラー時に入力欄へ値を戻すため（React はアクション完了後にフォームをリセットする）
export type TodoFormState = {
  error?: string;
  title?: string;
  due?: string;
  priority?: string;
  projectId?: string;
};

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

/** 追加と編集で共通の入力チェック。echo はエラー時にフォームを復元するための入力値 */
function parseTodoInput(
  formData: FormData,
): { echo: Omit<TodoFormState, "error"> } & ({ input: TodoInput } | { error: string }) {
  const title = cleanText(field(formData, "title"));
  const dueRaw = field(formData, "due");
  const priorityRaw = field(formData, "priority");
  const projectIdRaw = field(formData, "projectId");
  const echo = { title, due: dueRaw, priority: priorityRaw, projectId: projectIdRaw };

  if (title.length === 0) return { echo, error: "タイトルを入力してください" };
  // DB の CHECK（char_length）と同じくコードポイント単位で数える
  if (charLength(title) > MAX_TITLE) {
    return { echo, error: `タイトルは ${MAX_TITLE} 文字以内にしてください` };
  }
  if (dueRaw !== "" && !isValidDue(dueRaw)) {
    return { echo, error: "期日の形式が正しくありません" };
  }
  const due = dueRaw === "" ? null : dueRaw;
  const priority = parsePriorityOrNull(priorityRaw);
  if (priority === null) return { echo, error: "優先度が正しくありません" };

  let projectId: string | null = null;
  if (projectIdRaw !== "") {
    projectId = parseIdOrNull(projectIdRaw);
    if (projectId === null) return { echo, error: "プロジェクトが正しくありません" };
  }

  return { echo, input: { title, due, priority, projectId } };
}

/** 保存時の例外を画面に出す文言にする */
function saveErrorMessage(err: unknown): string {
  if (pgCode(err) === "23503") return "プロジェクトが見つかりません";
  console.error("saving todo failed", err);
  return "保存に失敗しました。時間をおいて再度お試しください";
}

export async function addTodoAction(
  _prev: TodoFormState,
  formData: FormData,
): Promise<TodoFormState> {
  const parsed = parseTodoInput(formData);
  if ("error" in parsed) return { error: parsed.error, ...parsed.echo };

  try {
    await createTodo(parsed.input);
  } catch (err) {
    return { error: saveErrorMessage(err), ...parsed.echo };
  }
  refresh();
  return {};
}

export async function updateTodoAction(
  _prev: TodoFormState,
  formData: FormData,
): Promise<TodoFormState> {
  const id = parseId(formData);
  const parsed = parseTodoInput(formData);
  if ("error" in parsed) return { error: parsed.error, ...parsed.echo };

  try {
    if (!(await updateTodo(id, parsed.input))) {
      return { error: "タスクが見つかりません。削除された可能性があります", ...parsed.echo };
    }
  } catch (err) {
    return { error: saveErrorMessage(err), ...parsed.echo };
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

/** 一覧の並び順を保存する。cookie を書くと Next.js が画面を再描画するので refresh() は要らない */
export async function setSortAction(formData: FormData): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SORT_COOKIE, parseSort(formData.get("sort")), {
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    sameSite: "lax",
  });
}
