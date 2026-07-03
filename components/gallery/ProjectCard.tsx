import { StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { categoryLabel, formatDeadline } from "@/lib/gallery/format";
import type { GalleryProject } from "@/lib/gallery/schema";

export function ProjectCard({
  project,
  onSelect,
}: {
  project: GalleryProject;
  onSelect: () => void;
}) {
  const previewTasks = project.tasks.slice(0, 3);

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      className="cursor-pointer text-left transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <CardHeader>
        <CardTitle emphasis="hero">{project.name}</CardTitle>
        <Badge variant={project.category}>{categoryLabel[project.category]}</Badge>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-1.5">
          {previewTasks.length === 0 ? (
            <li className="text-sm text-muted-foreground">タスクなし</li>
          ) : (
            previewTasks.map((task) => (
              <li
                key={task.id}
                className="flex items-baseline justify-between gap-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-1 truncate text-foreground">
                  {task.isImportant ? (
                    <StarIcon className="size-3.5 shrink-0 fill-current text-destructive" />
                  ) : null}
                  <span className="truncate">{task.title}</span>
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {formatDeadline(task.deadline)}
                </span>
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
