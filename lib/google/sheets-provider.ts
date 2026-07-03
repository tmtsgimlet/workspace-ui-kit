import { type BusinessData } from "@/lib/business/schema";
import { fetchBusinessDataFromAppsScript, isAppsScriptConfigured } from "@/lib/google/apps-script-client";
import {
  fetchBusinessDataFromSheets as fetchViaServiceAccount,
  isServiceAccountConfigured,
  writeBusinessDataToSheets,
  ensureSheetTabsExist,
} from "@/lib/google/sheets-client";

export type SheetsConnectionMode = "apps-script" | "service-account" | "none";

export function getSheetsConnectionMode(): SheetsConnectionMode {
  if (isAppsScriptConfigured()) return "apps-script";
  if (isServiceAccountConfigured()) return "service-account";
  return "none";
}

export function isSheetsConfigured(): boolean {
  return getSheetsConnectionMode() !== "none";
}

export async function fetchBusinessDataFromSheets(): Promise<BusinessData> {
  const mode = getSheetsConnectionMode();
  if (mode === "apps-script") {
    return fetchBusinessDataFromAppsScript();
  }
  if (mode === "service-account") {
    return fetchViaServiceAccount();
  }
  throw new Error("スプレッドシート連携が未設定です。");
}

export async function writeBusinessDataToSheetProvider(
  data: BusinessData
): Promise<void> {
  if (!isServiceAccountConfigured()) {
    throw new Error(
      "書き込みはサービスアカウント方式のみ対応しています。読み取りは Apps Script で無料利用できます。"
    );
  }
  await writeBusinessDataToSheets(data);
}

export { ensureSheetTabsExist };
