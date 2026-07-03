"use client";

import { useState } from "react";
import { ProjectListPane } from "@/components/gallery/panes/ProjectListPane";
import { TaskListPane } from "@/components/gallery/panes/TaskListPane";
import { TaskDetailPane } from "@/components/gallery/panes/TaskDetailPane";
import { ProjectEditPane } from "@/components/gallery/panes/ProjectEditPane";
import type { GalleryProject } from "@/lib/gallery/schema";

export function ProjectWorkspace({ projects }: { projects: GalleryProject[] }) {
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    null
  );
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? null;
  const selectedTask =
    selectedProject?.tasks.find((task) => task.id === selectedTaskId) ?? null;

  function handleSelectProject(projectId: number) {
    setSelectedProjectId(projectId);
    setSelectedTaskId(null);
  }

  return (
    <div className="grid h-[70vh] min-h-[420px] grid-cols-[220px_260px_1fr_320px] gap-0 overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10">
      <div className="flex min-h-0 flex-col overflow-hidden border-r border-border p-3">
        <ProjectListPane
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelect={handleSelectProject}
        />
      </div>
      <div className="flex min-h-0 flex-col overflow-hidden border-r border-border p-3">
        <TaskListPane
          project={selectedProject}
          selectedTaskId={selectedTaskId}
          onSelectTask={setSelectedTaskId}
        />
      </div>
      <div className="flex min-h-0 flex-col overflow-hidden border-r border-border p-3">
        <TaskDetailPane task={selectedTask} />
      </div>
      <div className="flex min-h-0 flex-col overflow-hidden p-3">
        <ProjectEditPane project={selectedProject} />
      </div>
    </div>
  );
}
