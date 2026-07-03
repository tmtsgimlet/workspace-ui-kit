"use client";

import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { type BusinessDataSource } from "@/lib/google/load-business-data";
import { type SheetsConnectionMode } from "@/lib/google/sheets-provider";

type SheetSyncBarProps = {
  source: BusinessDataSource;
  configured: boolean;
  connectionMode: SheetsConnectionMode;
  syncedAt: string | null;
  syncing: boolean;
  error: string | null;
  onRefresh: () => void;
};

function formatSyncedAt(value: string | null): string {
  if (!value) return "未取得";
  const date = new Date(value);
  return `${date.getHours().toString().padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}:${date.getSeconds().toString().padStart(2, "0")}`;
}

const MODE_LABELS: Record<SheetsConnectionMode, string> = {
  "apps-script": "スプレッドシート連携（無料）",
  "service-account": "スプレッドシート連携（API）",
  none: "JSON 表示中",
};

export function SheetSyncBar({
  source,
  configured,
  connectionMode,
  syncedAt,
  syncing,
  error,
  onRefresh,
}: SheetSyncBarProps) {
  const badgeLabel =
    source === "sheets" ? MODE_LABELS[connectionMode] : MODE_LABELS.none;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background px-4 py-2">
      <Badge variant={source === "sheets" ? "default" : "secondary"}>
        {badgeLabel}
      </Badge>
      <span className="text-xs text-muted-foreground">
        最終同期: {formatSyncedAt(syncedAt)}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={syncing}
      >
        <RefreshCw className={syncing ? "animate-spin" : ""} />
        再読み込み
      </Button>
      {!configured ? (
        <span className="text-xs text-muted-foreground">
          .env.local の GOOGLE_APPS_SCRIPT_URL に、デプロイ画面の本物の URL を貼ってください（xxxxx は例です）
        </span>
      ) : null}
      {error ? (
        <span className="text-xs text-destructive">{error}</span>
      ) : null}
    </div>
  );
}
