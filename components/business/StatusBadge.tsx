import { Badge } from "@/components/ui/badge";
import { type ProjectStatus } from "@/lib/business/schema";

const STATUS_VARIANT: Record<
  ProjectStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  未着手: "outline",
  進行中: "default",
  確認待ち: "secondary",
  修正中: "destructive",
  納品済み: "secondary",
  請求待ち: "default",
  入金待ち: "secondary",
  完了: "outline",
};

type StatusBadgeProps = {
  status: ProjectStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return <Badge variant={STATUS_VARIANT[status]}>{status}</Badge>;
}
