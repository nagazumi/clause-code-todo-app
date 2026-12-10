/** 未完了一覧の並び順。選んだ値は cookie に保存して、どの画面でも同じ順にする */
export const SORT_OPTIONS = [
  { value: "due", label: "期日" },
  { value: "priority", label: "優先度" },
] as const;

export type TodoSort = (typeof SORT_OPTIONS)[number]["value"];

export const SORT_COOKIE = "todo-sort";

/** cookie やフォームの値は書き換えられるので、知らない値は既定の「期日」にする */
export function parseSort(raw: unknown): TodoSort {
  return SORT_OPTIONS.find((o) => o.value === raw)?.value ?? "due";
}
