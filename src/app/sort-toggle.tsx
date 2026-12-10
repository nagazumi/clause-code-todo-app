import { SORT_OPTIONS, type TodoSort } from "@/lib/sort";
import { setSortAction } from "./actions";

/** 一覧の並び順の切り替え。素の <form> なので JS なしでも動く */
export function SortToggle({ current }: { current: TodoSort }) {
  return (
    <form
      action={setSortAction}
      role="group"
      aria-label="並び順"
      className="flex items-center gap-1 text-sm text-zinc-500"
    >
      <span aria-hidden className="mr-1">
        並び順
      </span>
      {SORT_OPTIONS.map((o) => (
        <button
          key={o.value}
          type="submit"
          name="sort"
          value={o.value}
          aria-pressed={o.value === current}
          className="rounded px-2 py-1 hover:bg-zinc-100 aria-pressed:bg-blue-100 aria-pressed:font-medium aria-pressed:text-blue-700 dark:hover:bg-zinc-800 dark:aria-pressed:bg-blue-950 dark:aria-pressed:text-blue-300"
        >
          {o.label}
        </button>
      ))}
    </form>
  );
}
