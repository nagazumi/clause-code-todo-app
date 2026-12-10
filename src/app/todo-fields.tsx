import type { Ref } from "react";
import { MAX_TITLE } from "@/lib/limits";
import { inputClass } from "./styles";

/** クライアントに渡す最小限のプロジェクト情報 */
export type ProjectOption = { id: string; name: string };

/** 追加フォームと編集フォームで共通の入力欄（タイトル・期日・プロジェクト） */
export function TodoFields({
  titleRef,
  titleLabel,
  title,
  due,
  projects,
  projectId,
  autoFocus,
  invalid,
}: {
  titleRef?: Ref<HTMLInputElement>;
  titleLabel: string;
  /** title / due / projectId は初期値（非制御の入力欄に渡す） */
  title?: string;
  due?: string;
  /** 渡すとプロジェクトの選択欄を出す。省略すると projectId で固定する */
  projects?: ProjectOption[];
  /** 空文字は Inbox */
  projectId: string;
  autoFocus?: boolean;
  invalid?: boolean;
}) {
  return (
    <>
      <div className="flex">
        <input
          ref={titleRef}
          name="title"
          defaultValue={title}
          type="text"
          required
          maxLength={MAX_TITLE}
          placeholder="やることを入力…"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-label={titleLabel}
          aria-invalid={invalid ? true : undefined}
          className={inputClass}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-600 dark:text-zinc-300">
        <label className="flex items-center gap-2">
          期日
          <input
            name="due"
            type="date"
            defaultValue={due}
            className={`${inputClass} flex-none py-1`}
          />
        </label>
        {projects ? (
          <label className="flex min-w-0 items-center gap-2">
            プロジェクト
            <select
              // React はアクション完了後にフォームをリセットするが、select は defaultValue の変更に
              // 追従しない。key で作り直して、エラー時にも選んだプロジェクトが残るようにする
              key={projectId}
              name="projectId"
              defaultValue={projectId}
              className={`${inputClass} min-w-0 flex-none py-1`}
            >
              <option value="">Inbox</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" name="projectId" value={projectId} />
        )}
      </div>
    </>
  );
}
