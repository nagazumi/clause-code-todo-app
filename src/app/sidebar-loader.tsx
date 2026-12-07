import { connection } from "next/server";
import { listProjects } from "@/lib/projects";
import { SidebarView } from "./sidebar-view";

/** プロジェクト一覧を DB から読んでサイドバーに渡す。読むのでリクエスト時に描画される（呼び出し側で Suspense に入れる） */
export async function Sidebar() {
  await connection();
  const projects = await listProjects();
  return (
    <SidebarView
      projects={projects.map(({ id, name, openCount }) => ({ id, name, openCount }))}
    />
  );
}

/** DB を待つあいだに出す静的な骨組み。pathname に依存するものは置かない */
export function SidebarSkeleton() {
  return (
    <>
      <header className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-100 px-4 py-2 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
        <span className="px-2 py-2 font-bold text-zinc-900 dark:text-zinc-100">Todo</span>
      </header>
      <aside
        aria-hidden
        className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-zinc-100 p-3 md:flex dark:border-zinc-800 dark:bg-zinc-950"
      >
        <span className="px-3 py-2 text-lg font-bold text-zinc-900 dark:text-zinc-100">Todo</span>
      </aside>
    </>
  );
}
