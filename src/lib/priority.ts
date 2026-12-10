/**
 * タスクの優先度。値が大きいほど高い（DB の CHECK 制約は 0〜3）。
 * 選択肢を出す順（高い順、最後に「なし」）で並べている。
 * Client Component からも使えるよう、server-only にはしない。
 */
export const PRIORITIES = [
  { value: 3, label: "高" },
  { value: 2, label: "中" },
  { value: 1, label: "低" },
  { value: 0, label: "なし" },
] as const;

export type Priority = (typeof PRIORITIES)[number]["value"];

export const NO_PRIORITY = 0 satisfies Priority;

/** フォームから来た文字列が優先度の値なら数値にして返す。それ以外は null */
export function parsePriorityOrNull(raw: string): Priority | null {
  return PRIORITIES.find((p) => String(p.value) === raw)?.value ?? null;
}

export function priorityLabel(priority: Priority): string {
  return PRIORITIES.find((p) => p.value === priority)!.label;
}
