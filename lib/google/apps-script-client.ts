import { type BusinessData } from "@/lib/business/schema";
import { rowsToBusinessData } from "@/lib/google/sheets-mapper";

type AppsScriptPayload = {
  companies?: unknown[][];
  projects?: unknown[][];
  tasks?: unknown[][];
  invoices?: unknown[][];
  error?: string;
};

export function isAppsScriptConfigured(): boolean {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL?.trim() ?? "";
  if (!url) return false;
  if (url.includes("xxxxx")) return false;
  return (
    url.startsWith("https://script.google.com/macros/s/") && url.endsWith("/exec")
  );
}

export async function fetchBusinessDataFromAppsScript(): Promise<BusinessData> {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL;
  if (!url) {
    throw new Error("GOOGLE_APPS_SCRIPT_URL が未設定です。");
  }

  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(
      `Apps Script からの取得に失敗しました（HTTP ${response.status}）`
    );
  }

  const rawText = await response.text();
  if (rawText.trimStart().startsWith("<")) {
    throw new Error(
      "Apps Script がログイン画面を返しました。デプロイの「アクセスできるユーザー」を「全員」に変更して、再デプロイしてください。"
    );
  }

  const payload = JSON.parse(rawText) as AppsScriptPayload;
  if (payload.error) {
    throw new Error(payload.error);
  }

  return rowsToBusinessData({
    companies: payload.companies ?? [],
    projects: payload.projects ?? [],
    tasks: payload.tasks ?? [],
    invoices: payload.invoices ?? [],
  });
}
