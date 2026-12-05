"use client"; // Error Boundary は Client Component である必要がある

import { useEffect } from "react";

/**
 * 描画中や Server Action（完了切替・削除）で起きた想定外のエラーを受け止める。
 * Next.js 16 では props が { error, retry } になっている（node_modules/next/dist/docs 参照）。
 */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-4 px-4 py-12 text-center">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">エラーが発生しました</h1>
      <p className="text-zinc-500">
        処理を完了できませんでした。しばらくしてから、もう一度お試しください。
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700"
      >
        再読み込み
      </button>
    </main>
  );
}
