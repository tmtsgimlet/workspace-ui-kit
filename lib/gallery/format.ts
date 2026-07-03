import { format } from "date-fns";
import { ja } from "date-fns/locale";

export function formatDeadline(deadline: string | null): string {
  if (!deadline) return "期限なし";
  return format(new Date(deadline), "M/d(E)", { locale: ja });
}

export const categoryLabel = {
  work: "仕事",
  learning: "学習・プライベート",
} as const;
