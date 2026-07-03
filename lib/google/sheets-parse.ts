export function cellValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

export function parseOptionalString(value: unknown): string | undefined {
  const text = cellValue(value);
  return text.length > 0 ? text : undefined;
}

export function parseRequiredString(value: unknown, label: string): string {
  const text = cellValue(value);
  if (!text) {
    throw new Error(`${label} が空です`);
  }
  return text;
}

export function parseInteger(value: unknown, label: string): number {
  const text = cellValue(value);
  if (!text) {
    throw new Error(`${label} が空です`);
  }
  const parsed = Number(text.replaceAll(",", ""));
  if (!Number.isFinite(parsed)) {
    throw new Error(`${label} が数値ではありません: ${text}`);
  }
  return Math.trunc(parsed);
}

export function parseBoolean(value: unknown, defaultValue = true): boolean {
  const text = cellValue(value).toLowerCase();
  if (!text) return defaultValue;
  if (["true", "1", "yes", "y", "はい", "契約中", "○", "◯"].includes(text)) {
    return true;
  }
  if (["false", "0", "no", "n", "いいえ", "終了", "×", "未"].includes(text)) {
    return false;
  }
  return defaultValue;
}

export function parseTaskCompleted(value: unknown): boolean {
  const text = cellValue(value).toLowerCase();
  if (!text) return false;
  return ["true", "1", "yes", "y", "はい", "完了", "済", "○", "◯"].includes(text);
}

/** Google スプレッドシートの日付セル（シリアル値 or 文字列）を YYYY-MM-DD に正規化 */
export function parseSheetDate(value: unknown, label: string): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    const utcDays = Math.floor(value - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    return formatDateParts(date);
  }

  const text = cellValue(value);
  if (!text) {
    throw new Error(`${label} が空です`);
  }

  const normalized = text
    .replaceAll("/", "-")
    .replaceAll(".", "-")
    .replace(/年/g, "-")
    .replace(/月/g, "-")
    .replace(/日/g, "");

  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) {
    throw new Error(`${label} の日付形式が不正です: ${text}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error(`${label} の日付が不正です: ${text}`);
  }

  return formatDateParts(date);
}

function formatDateParts(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isDataRow(row: unknown[] | undefined, idIndex = 0): boolean {
  if (!row || row.length === 0) return false;
  return cellValue(row[idIndex]).length > 0;
}

export function todayIsoDate(): string {
  const today = new Date();
  return formatDateParts(
    new Date(today.getFullYear(), today.getMonth(), today.getDate())
  );
}

/** 空欄のときは undefined を返す（エラーにしない） */
export function parseOptionalSheetDate(value: unknown): string | undefined {
  if (typeof value === "number" && Number.isFinite(value)) {
    const utcDays = Math.floor(value - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    return formatDateParts(date);
  }

  const text = cellValue(value);
  if (!text) return undefined;

  const normalized = text
    .replaceAll("/", "-")
    .replaceAll(".", "-")
    .replace(/年/g, "-")
    .replace(/月/g, "-")
    .replace(/日/g, "");

  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }

  return formatDateParts(date);
}

/** 空欄のときは defaultValue を返す */
export function parseOptionalInteger(
  value: unknown,
  defaultValue: number
): number {
  const text = cellValue(value);
  if (!text) return defaultValue;
  const parsed = Number(text.replaceAll(",", ""));
  if (!Number.isFinite(parsed)) return defaultValue;
  return Math.trunc(parsed);
}
