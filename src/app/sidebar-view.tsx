"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AddTaskButton } from "./add-task-dialog";
import type { ProjectOption } from "./add-todo-form";
import { CreateProjectButton } from "./create-project-dialog";

export type SidebarProject = ProjectOption & { openCount: number };

const itemBase =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-zinc-700 hover:bg-zinc-200/60 dark:text-zinc-200 dark:hover:bg-zinc-800";

const icon = {
  className: "size-5 shrink-0",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
  "aria-hidden": true,
};

function NavLink({
  href,
  current,
  onNavigate,
  children,
}: {
  href: string;
  current: boolean;
  onNavigate: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={`${itemBase} ${current ? "bg-blue-100 font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-950" : ""}`}
    >
      {children}
    </Link>
  );
}

/**
 * 左のサイドバー。md 以上では常に表示し、それより狭い画面では上部の ☰ ボタンで開くドロワーにする。
 * /projects/[id] は動的ルートなので usePathname() が止まりうる。呼び出し側（sidebar-loader）で
 * Suspense に入れること。
 */
export function SidebarView({ projects }: { projects: SidebarProject[] }) {
  const pathname = usePathname();
  // 追加モーダルの既定プロジェクト。/projects/ID のときだけそのプロジェクト、それ以外は Inbox
  const matched = /^\/projects\/(\d+)$/.exec(pathname)?.[1];
  const defaultProjectId = projects.some((p) => p.id === matched) ? matched! : "";
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // ドロワーが開いている間は Esc で閉じられるようにする
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-100 px-4 py-2 md:hidden dark:border-zinc-800 dark:bg-zinc-950">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="メニューを開く"
          aria-expanded={open}
          aria-controls="sidebar"
          className="rounded-lg p-2 text-zinc-700 hover:bg-zinc-200 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <svg {...icon}>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="font-bold text-zinc-900 dark:text-zinc-100">Todo</span>
      </header>

      {open && (
        <div aria-hidden onClick={close} className="fixed inset-0 z-20 bg-black/40 md:hidden" />
      )}

      <aside
        id="sidebar"
        // 狭い画面で閉じているときは invisible にして、Tab キーでも入れないようにする
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col gap-1 overflow-y-auto border-r border-zinc-200 bg-zinc-100 p-3 transition-transform md:visible md:static md:z-auto md:translate-x-0 dark:border-zinc-800 dark:bg-zinc-950 ${
          open ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="mb-2 flex items-center justify-between px-3 py-2">
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Todo</span>
          <button
            type="button"
            onClick={close}
            aria-label="メニューを閉じる"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-200 md:hidden dark:hover:bg-zinc-800"
          >
            <svg {...icon}>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label="メインメニュー" className="flex flex-col gap-1">
          <AddTaskButton
            projects={projects}
            defaultProjectId={defaultProjectId}
            onOpen={close}
            className={`${itemBase} font-medium text-blue-600 dark:text-blue-400`}
          >
            <svg {...icon}>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            タスクを追加
          </AddTaskButton>

          <NavLink href="/search" current={pathname === "/search"} onNavigate={close}>
            <svg {...icon}>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            検索
          </NavLink>

          <NavLink href="/inbox" current={pathname === "/inbox"} onNavigate={close}>
            <svg {...icon}>
              <path d="M4 13l2.5-7h11L20 13v5a1 1 0 01-1 1H5a1 1 0 01-1-1v-5z" />
              <path d="M4 13h4.5l1 2h5l1-2H20" />
            </svg>
            Inbox
          </NavLink>

          <NavLink href="/" current={pathname === "/"} onNavigate={close}>
            <svg {...icon}>
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d="M8.5 12.5l2.5 2.5 4.5-5" />
            </svg>
            タスク
          </NavLink>
        </nav>

        <div className="mt-4 flex items-center justify-between px-3">
          <h2 className="text-sm font-medium text-zinc-500">プロジェクト</h2>
          <CreateProjectButton
            onOpen={close}
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
          >
            <svg {...icon}>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </CreateProjectButton>
        </div>
        <nav aria-label="プロジェクト" className="flex flex-col gap-1">
          {projects.length === 0 ? (
            <p className="px-3 py-1 text-sm text-zinc-500">プロジェクトはありません</p>
          ) : (
            projects.map((p) => (
              <NavLink
                key={p.id}
                href={`/projects/${p.id}`}
                current={pathname === `/projects/${p.id}`}
                onNavigate={close}
              >
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {p.openCount > 0 && (
                  <span className="text-xs text-zinc-500">{p.openCount}</span>
                )}
              </NavLink>
            ))
          )}
        </nav>
      </aside>
    </>
  );
}
