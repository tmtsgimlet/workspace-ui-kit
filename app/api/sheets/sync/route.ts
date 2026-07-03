import { NextResponse } from "next/server";

import { businessDataSchema } from "@/lib/business/schema";
import {
  fetchBusinessDataFromSheets,
  getSheetsConnectionMode,
  isSheetsConfigured,
  writeBusinessDataToSheetProvider,
} from "@/lib/google/sheets-provider";
import { loadBusinessData } from "@/lib/google/load-business-data";

export async function GET() {
  try {
    if (!isSheetsConfigured()) {
      const fallback = await loadBusinessData();
      return NextResponse.json({
        data: fallback.data,
        source: "json" as const,
        configured: false,
        syncedAt: new Date().toISOString(),
        message:
          "Google スプレッドシート連携が未設定です。business.json を表示しています。",
      });
    }

    const data = await fetchBusinessDataFromSheets();
    return NextResponse.json({
      data,
      source: "sheets" as const,
      configured: true,
      mode: getSheetsConnectionMode(),
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "スプレッドシートの読み込みに失敗しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isSheetsConfigured()) {
      return NextResponse.json(
        { error: "Google スプレッドシート連携が未設定です。" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = businessDataSchema.safeParse(body.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: `書き込みデータが不正です: ${parsed.error.issues[0]?.message}`,
        },
        { status: 400 }
      );
    }

    await writeBusinessDataToSheetProvider(parsed.data);
    return NextResponse.json({
      ok: true,
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "スプレッドシートへの書き込みに失敗しました";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
