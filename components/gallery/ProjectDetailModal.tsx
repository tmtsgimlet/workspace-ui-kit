"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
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
  const router = useRouter();
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);

  async function handleDeleteTask(taskId: number) {
    if (!confirm("このタスクを削除しますか？")) return;

    setDeletingTaskId(taskId);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("削除に失敗しました");
      router.refresh();
    } finally {
      setDeletingTaskId(null);
    }
  }

  async function handleDeleteProject(projectId: number) {
    if (!confirm("この案件を削除しますか？中のタスクもすべて削除されます。"))
      return;

    setDeletingProject(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("削除に失敗しました");
      onOpenChange(false);
      router.refresh();
    } finally {
      setDeletingProject(false);
    }
  }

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
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-1 text-foreground">
                        {task.isImportant ? (
                          <StarIcon className="size-3.5 shrink-0 fill-current text-destructive" />
                        ) : null}
                        <span className="truncate">{task.title}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        <span className="text-muted-foreground">
                          {formatDeadline(task.deadline)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={deletingTaskId === task.id}
                          onClick={() => handleDeleteTask(task.id)}
                          aria-label="このタスクを削除"
                        >
                          <Trash2Icon />
                        </Button>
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

            <DialogFooter>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deletingProject}
                onClick={() => handleDeleteProject(project.id)}
              >
                <Trash2Icon />
                この案件を削除
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
