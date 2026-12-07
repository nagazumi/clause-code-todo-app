import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { parseIdOrNull } from "@/lib/ids";
import { getProject } from "@/lib/projects";
import { h1Class, mainClass } from "../../styles";
import { TodoList } from "../../todo-list";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  // params はここでは await しない（動的ルートなので、Suspense の外で待つとページ全体が止まる）。
  // プロジェクト名は DB から引くため、見出しも含めて Suspense の中で描画する
  return (
    <main className={mainClass}>
      <Suspense fallback={<p className="py-8 text-center text-zinc-500">読み込み中…</p>}>
        <ProjectView params={params} />
      </Suspense>
    </main>
  );
}

async function ProjectView({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const id = parseIdOrNull((await params).id);
  const project = id ? await getProject(id) : null;
  if (!project) notFound();

  return (
    <>
      <h1 className={`${h1Class} break-words`}>{project.name}</h1>
      <TodoList filter={{ kind: "project", id: project.id }} />
    </>
  );
}
