import { type ProjectStatus } from "@/lib/business/schema";

/** 会社一覧の印を付ける「進行中」案件のステータス（未着手・完了は除く） */
export const IN_PROGRESS_STATUSES: ProjectStatus[] = [
  "進行中",
  "確認待ち",
  "修正中",
  "納品済み",
  "請求待ち",
  "入金待ち",
];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  未着手: "未着手",
  進行中: "進行中",
  確認待ち: "確認待ち",
  修正中: "修正中",
  納品済み: "納品済み",
  請求待ち: "請求待ち",
  入金待ち: "入金待ち",
  完了: "完了",
};

export const UNBILLED_STATUSES: ProjectStatus[] = ["納品済み", "請求待ち"];
