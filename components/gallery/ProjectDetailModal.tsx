import { StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { categoryLabel, formatDeadline } from "@/lib/gallery/format";
import type { GalleryProject } from "@/lib/gallery/schema";

export function ProjectDetailModal({
  project,
  onOpenChange,
}: {
  project: GalleryProject | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={project !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        {project ? (
          <>
            <DialogHeader>
              <DialogTitle>{project.name}</DialogTitle>
              <Badge variant={project.category} className="w-fit">
                {categoryLabel[project.category]}
              </Badge>
            </DialogHeader>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">
                タスク
              </span>
              {project.tasks.length === 0 ? (
                <p className="text-sm text-muted-foreground">タスクなし</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {project.tasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-baseline justify-between gap-2 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-1 text-foreground">
                        {task.isImportant ? (
                          <StarIcon className="size-3.5 shrink-0 fill-current text-destructive" />
                        ) : null}
                        <span className="truncate">{task.title}</span>
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {formatDeadline(task.deadline)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Separator />

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">メモ</span>
              <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                {project.memo || "メモはありません"}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">
                次のアクション
              </span>
              <p className="text-sm text-muted-foreground">
                {project.nextAction || "未設定"}
              </p>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
