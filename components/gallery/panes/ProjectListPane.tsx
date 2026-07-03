import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { categoryLabel } from "@/lib/gallery/format";
import type { Category, GalleryProject } from "@/lib/gallery/schema";

function ProjectListSection({
  category,
  projects,
  selectedProjectId,
  onSelect,
}: {
  category: Category;
  projects: GalleryProject[];
  selectedProjectId: number | null;
  onSelect: (projectId: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="px-1 text-xs font-medium text-muted-foreground">
        {categoryLabel[category]}
      </span>
      {projects.map((project) => (
        <button
          key={project.id}
          type="button"
          onClick={() => onSelect(project.id)}
          className={`flex flex-col items-start gap-1 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
            project.id === selectedProjectId
              ? "bg-muted text-foreground"
              : "text-foreground hover:bg-muted/50"
          }`}
        >
          <span className="truncate">{project.name}</span>
          <Badge variant={category} size="xs">
            {project.tasks.length}件
          </Badge>
        </button>
      ))}
    </div>
  );
}

export function ProjectListPane({
  projects,
  selectedProjectId,
  onSelect,
}: {
  projects: GalleryProject[];
  selectedProjectId: number | null;
  onSelect: (projectId: number) => void;
}) {
  const workProjects = projects.filter((project) => project.category === "work");
  const learningProjects = projects.filter(
    (project) => project.category === "learning"
  );

  return (
    <div className="flex flex-col gap-3 overflow-hidden">
      <h2 className="px-1 text-sm font-semibold text-foreground">案件一覧</h2>
      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-4 pr-2">
          <ProjectListSection
            category="work"
            projects={workProjects}
            selectedProjectId={selectedProjectId}
            onSelect={onSelect}
          />
          <ProjectListSection
            category="learning"
            projects={learningProjects}
            selectedProjectId={selectedProjectId}
            onSelect={onSelect}
          />
        </div>
      </ScrollArea>
    </div>
  );
}
