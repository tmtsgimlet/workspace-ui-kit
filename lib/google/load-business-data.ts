import businessSeed from "@/data/business.json";
import { businessDataSchema, type BusinessData } from "@/lib/business/schema";
import {
  fetchBusinessDataFromSheets,
  isSheetsConfigured,
} from "@/lib/google/sheets-provider";

export type BusinessDataSource = "sheets" | "json";

export type LoadedBusinessData = {
  data: BusinessData;
  source: BusinessDataSource;
  syncWarning?: string;
};

export function loadSeedData(): BusinessData {
  const parsed = businessDataSchema.safeParse(businessSeed);
  if (!parsed.success) {
    throw new Error(
      `business.json: ${parsed.error.issues[0]?.message ?? "形式が正しくありません"}`
    );
  }
  return parsed.data;
}

export async function loadBusinessData(): Promise<LoadedBusinessData> {
  if (!isSheetsConfigured()) {
    return { data: loadSeedData(), source: "json" };
  }

  try {
    const data = await fetchBusinessDataFromSheets();
    return { data, source: "sheets" };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[sheets] 読み込みに失敗したため business.json にフォールバックします: ${message}`
    );
    return {
      data: loadSeedData(),
      source: "json",
      syncWarning: `スプレッドシートの内容を確認してください: ${message}`,
    };
  }
}
