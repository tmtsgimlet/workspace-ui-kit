import { NextResponse } from "next/server";

import { loadSeedData } from "@/lib/google/load-business-data";
import {
  getSheetsConnectionMode,
  isSheetsConfigured,
  writeBusinessDataToSheetProvider,
} from "@/lib/google/sheets-provider";
import {
  ensureSheetTabsExist,
  isServiceAccountConfigured,
} from "@/lib/google/sheets-client";
export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "初期化 API は開発環境でのみ利用できます。" },
      { status: 403 }
    );
  }

  if (!isSheetsConfigured()) {
    return NextResponse.json(
      { error: "Google スプレッドシート連携が未設定です。" },
      { status: 400 }
    );
  }

  if (!isServiceAccountConfigured()) {
    return NextResponse.json(
      {
        error:
          "Apps Script 方式では seed API は使えません。スプレッドシートの Apps Script で setupTemplate を実行してください。",
      },
      { status: 400 }
    );
  }

  try {
    const seed = loadSeedData();
    await ensureSheetTabsExist();
    await writeBusinessDataToSheetProvider(seed);
    return NextResponse.json({
      ok: true,
      mode: getSheetsConnectionMode(),
      message:
        "スプレッドシートにタブ（会社・案件・タスク・請求）とサンプルデータを書き込みました。",
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "スプレッドシートの初期化に失敗しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
