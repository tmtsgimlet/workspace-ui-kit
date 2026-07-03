"use client";

import { useRouter } from "next/navigation";
import { InlineTextareaField } from "@/components/primitives/InlineTextareaField";
import type { GalleryProject } from "@/lib/gallery/schema";

export function ProjectEditPane({
  project,
}: {
  project: GalleryProject | null;
}) {
  const router = useRouter();

  async function handleSave(
    projectId: number,
    field: "memo" | "nextAction",
    value: string
  ) {
    const res = await fetch(`/api/projects/${projectId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ field, value }),
    });
    if (!res.ok) throw new Error("保存に失敗しました");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3 overflow-hidden">
      <h2 className="px-1 text-sm font-semibold text-foreground">
        メモ・次のアクション
      </h2>
      {project === null ? (
        <p className="px-1 text-sm text-muted-foreground">
          左の一覧から案件を選択してください
        </p>
      ) : (
        // 案件を切り替えたら未保存の編集内容を残さず確実に再マウントするため key を付ける
        <div key={project.id} className="flex flex-col gap-4 px-1">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              メモ
            </span>
            <InlineTextareaField
              value={project.memo ?? ""}
              ariaLabel="メモ"
              onSave={(value) => handleSave(project.id, "memo", value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              次のアクション
            </span>
            <InlineTextareaField
              value={project.nextAction ?? ""}
              ariaLabel="次のアクション"
              onSave={(value) => handleSave(project.id, "nextAction", value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
