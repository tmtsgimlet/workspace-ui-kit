import { ProjectGallery } from "@/components/gallery/ProjectGallery";
import { getProjectsWithTasks } from "@/lib/gallery/queries";

// DBの最新データを毎回取得したいため、ビルド時の静的プリレンダーを無効化する
export const dynamic = "force-dynamic";

export default async function Page() {
  const projects = await getProjectsWithTasks();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">
        案件・学習 一元管理ギャラリー
      </h1>
      <ProjectGallery projects={projects} />
    </main>
  );
}
