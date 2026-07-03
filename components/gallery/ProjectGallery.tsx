"use client";

import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { categoryLabel } from "@/lib/gallery/format";
import type { GalleryProject } from "@/lib/gallery/schema";
import { AddProjectDialog } from "@/components/gallery/AddProjectDialog";
import { ProjectCard } from "@/components/gallery/ProjectCard";
import { ProjectDetailModal } from "@/components/gallery/ProjectDetailModal";

function ProjectSection({
  category,
  projects,
  onSelect,
}: {
  category: "work" | "learning";
  projects: GalleryProject[];
  onSelect: (projectId: number) => void;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-foreground">
        {categoryLabel[category]}
      </h2>
      {projects.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          まだ案件・テーマが登録されていません
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={() => onSelect(project.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ProjectGallery({ projects }: { projects: GalleryProject[] }) {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );

  // projects は router.refresh() のたびに親(サーバーコンポーネント)から
  // 最新化されて渡される。id だけを状態に持ち、都度ここから探すことで
  // モーダル表示中でも常に最新のタスク一覧を反映できる。
  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? null;

  const workProjects = projects.filter((project) => project.category === "work");
  const learningProjects = projects.filter(
    (project) => project.category === "learning"
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-end">
        <AddProjectDialog projects={projects} />
      </div>

      <ProjectSection
        category="work"
        projects={workProjects}
        onSelect={setSelectedProjectId}
      />

      <Separator />

      <ProjectSection
        category="learning"
        projects={learningProjects}
        onSelect={setSelectedProjectId}
      />

      <ProjectDetailModal
        project={selectedProject}
        onOpenChange={(open) => {
          if (!open) setSelectedProjectId(null);
        }}
      />
    </div>
  );
}
