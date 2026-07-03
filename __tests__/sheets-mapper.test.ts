import { describe, expect, it } from "vitest";

import { rowsToBusinessData } from "@/lib/google/sheets-mapper";

describe("rowsToBusinessData lenient parsing", () => {
  it("accepts company row with many empty cells", () => {
    const data = rowsToBusinessData({
      companies: [
        ["id", "会社名", "担当者名", "メール", "電話", "契約開始日", "請求締日", "入金予定日数", "メモ", "契約中"],
        ["co-1", "テスト株式会社", "", "", "", "", "", "", "", ""],
      ],
      projects: [["id"]],
      tasks: [["id"]],
      invoices: [["id"]],
    });

    expect(data.companies).toHaveLength(1);
    expect(data.companies[0]?.name).toBe("テスト株式会社");
    expect(data.companies[0]?.contactName).toBe("未設定");
    expect(data.companies[0]?.billingCloseDay).toBe(31);
  });

  it("skips rows without id", () => {
    const data = rowsToBusinessData({
      companies: [
        ["id", "会社名", "担当者名", "メール", "電話", "契約開始日", "請求締日", "入金予定日数", "メモ", "契約中"],
        ["", "空行", "", "", "", "", "", "", "", ""],
        ["co-2", "株式会社B", "", "", "", "", "", "", "", ""],
      ],
      projects: [["id"]],
      tasks: [["id"]],
      invoices: [["id"]],
    });

    expect(data.companies).toHaveLength(1);
    expect(data.companies[0]?.id).toBe("co-2");
  });
});
