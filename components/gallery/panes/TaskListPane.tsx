"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDeadline } from "@/lib/gallery/format";
import type { GalleryProject } from "@/lib/gallery/schema";

export function TaskListPane({
  project,
  selectedTaskId,
  onSelectTask,
}: {
  project: GalleryProject | null;
  selectedTaskId: number | null;
  onSelectTask: (taskId: number) => void;
}) {
  const router = useRouter();
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);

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

  return (
    <div className="flex flex-col gap-3 overflow-hidden">
      <h2 className="px-1 text-sm font-semibold text-foreground">タスク</h2>
      {project === null ? (
        <p className="px-1 text-sm text-muted-foreground">
          左の一覧から案件を選択してください
        </p>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-1 pr-2">
            {project.tasks.length === 0 ? (
              <p className="px-1 text-sm text-muted-foreground">
                タスクなし
              </p>
            ) : (
              project.tasks.map((task) => (
                <div
                  key={task.id}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                    task.id === selectedTaskId
                      ? "bg-muted text-foreground"
                      : "text-foreground hover:bg-muted/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTask(task.id)}
                    className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                  >
                    <span className="flex min-w-0 items-center gap-1">
                      {task.isImportant ? (
                        <StarIcon className="size-3.5 shrink-0 fill-current text-destructive" />
                      ) : null}
                      <span className="truncate">{task.title}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {formatDeadline(task.deadline)}
                    </span>
                  </button>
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
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
