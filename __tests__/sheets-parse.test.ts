import { describe, expect, it } from "vitest";

import {
  parseBoolean,
  parseSheetDate,
  parseTaskCompleted,
} from "@/lib/google/sheets-parse";

describe("sheets-parse", () => {
  it("parses sheet serial date", () => {
    expect(parseSheetDate(45292, "テスト")).toBe("2024-01-01");
  });

  it("parses slash date", () => {
    expect(parseSheetDate("2026/6/5", "テスト")).toBe("2026-06-05");
  });

  it("parses boolean for contract active column", () => {
    expect(parseBoolean("はい")).toBe(true);
    expect(parseBoolean("終了")).toBe(false);
  });

  it("parses task completed column", () => {
    expect(parseTaskCompleted("完了")).toBe(true);
    expect(parseTaskCompleted("")).toBe(false);
  });
});
