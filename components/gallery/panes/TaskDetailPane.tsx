import { StarIcon } from "lucide-react";
import { formatDeadline } from "@/lib/gallery/format";
import type { GalleryTask } from "@/lib/gallery/schema";

export function TaskDetailPane({ task }: { task: GalleryTask | null }) {
  return (
    <div className="flex flex-col gap-3 overflow-hidden">
      <h2 className="px-1 text-sm font-semibold text-foreground">
        タスク詳細
      </h2>
      {task === null ? (
        <p className="px-1 text-sm text-muted-foreground">
          中央の一覧からタスクを選択してください
        </p>
      ) : (
        <div className="flex flex-col gap-4 px-1">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              タイトル
            </span>
            <span className="flex items-center gap-1.5 text-sm text-foreground">
              {task.isImportant ? (
                <StarIcon className="size-4 shrink-0 fill-current text-destructive" />
              ) : null}
              {task.title}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              期限
            </span>
            <span className="text-sm text-foreground">
              {formatDeadline(task.deadline)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              重要度
            </span>
            <span className="text-sm text-foreground">
              {task.isImportant ? "重要" : "通常"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
