import {
  businessDataSchema,
  type BusinessData,
  type Company,
  type Invoice,
  type Project,
  type ProjectStatus,
  type Task,
  type TaskType,
} from "@/lib/business/schema";
import { SHEET_HEADERS } from "@/lib/google/sheets-config";
import {
  cellValue,
  parseBoolean,
  parseOptionalInteger,
  parseOptionalSheetDate,
  parseOptionalString,
  parseTaskCompleted,
  todayIsoDate,
} from "@/lib/google/sheets-parse";

type SheetRows = {
  companies: unknown[][];
  projects: unknown[][];
  tasks: unknown[][];
  invoices: unknown[][];
};

const DEFAULT_PROJECT_STATUS: ProjectStatus = "未着手";
const DEFAULT_TASK_TYPE: TaskType = "その他";

const PROJECT_STATUSES = new Set<ProjectStatus>([
  "未着手",
  "進行中",
  "確認待ち",
  "修正中",
  "納品済み",
  "請求待ち",
  "入金待ち",
  "完了",
]);

const TASK_TYPES = new Set<TaskType>([
  "連絡予定",
  "返信待ち",
  "打ち合わせ予定",
  "進捗確認予定",
  "請求書作成",
  "請求書送付",
  "入金確認",
  "その他",
]);

function parseProjectStatus(value: unknown): ProjectStatus {
  const text = cellValue(value) as ProjectStatus;
  return PROJECT_STATUSES.has(text) ? text : DEFAULT_PROJECT_STATUS;
}

function parsePriority(value: unknown): Project["priority"] {
  const text = cellValue(value);
  if (text === "高" || text === "中" || text === "低") return text;
  return "中";
}

function parseTaskType(value: unknown): TaskType {
  const text = cellValue(value) as TaskType;
  return TASK_TYPES.has(text) ? text : DEFAULT_TASK_TYPE;
}

function parsePaymentStatus(value: unknown): Invoice["paymentStatus"] {
  const text = cellValue(value);
  return text === "入金済み" ? "入金済み" : "未入金";
}

function parseCompanyRow(row: unknown[]): Company | null {
  const id = cellValue(row[0]);
  if (!id) return null;

  return {
    id,
    name: cellValue(row[1]) || "名称未設定",
    contactName: cellValue(row[2]) || "未設定",
    email: parseOptionalString(row[3]),
    phone: parseOptionalString(row[4]),
    contractStartDate: parseOptionalSheetDate(row[5]) ?? todayIsoDate(),
    billingCloseDay: Math.min(
      31,
      Math.max(1, parseOptionalInteger(row[6], 31))
    ),
    paymentDueDays: parseOptionalInteger(row[7], 30),
    memo: parseOptionalString(row[8]),
    active: parseBoolean(row[9], true),
  };
}

function parseProjectRow(row: unknown[]): Project | null {
  const id = cellValue(row[0]);
  if (!id) return null;

  const fallbackDate = todayIsoDate();
  return {
    id,
    companyId: cellValue(row[1]),
    name: cellValue(row[2]) || "案件名未設定",
    description: parseOptionalString(row[3]),
    startDate: parseOptionalSheetDate(row[4]) ?? fallbackDate,
    dueDate: parseOptionalSheetDate(row[5]) ?? fallbackDate,
    status: parseProjectStatus(row[6]),
    priority: parsePriority(row[7]),
    memo: parseOptionalString(row[8]),
  };
}

function parseTaskRow(row: unknown[]): Task | null {
  const id = cellValue(row[0]);
  if (!id) return null;

  return {
    id,
    companyId: cellValue(row[1]),
    projectId: parseOptionalString(row[2]),
    title: cellValue(row[3]) || "無題",
    dueDate: parseOptionalSheetDate(row[4]) ?? todayIsoDate(),
    type: parseTaskType(row[5]),
    completed: parseTaskCompleted(row[6]),
  };
}

function parseInvoiceRow(row: unknown[]): Invoice | null {
  const id = cellValue(row[0]);
  if (!id) return null;

  const amountText = cellValue(row[3]);
  const amount = amountText
    ? parseOptionalInteger(row[3], 0)
    : 0;
  if (amount <= 0) return null;

  const fallbackDate = todayIsoDate();
  return {
    id,
    companyId: cellValue(row[1]),
    projectId: cellValue(row[2]),
    amount,
    invoiceDate: parseOptionalSheetDate(row[4]) ?? fallbackDate,
    paymentDueDate: parseOptionalSheetDate(row[5]) ?? fallbackDate,
    paymentStatus: parsePaymentStatus(row[6]),
    paidDate: parseOptionalSheetDate(row[7]),
    invoiceNumber: parseOptionalString(row[8]),
  };
}

function compactMap<T>(items: unknown[][], parser: (row: unknown[]) => T | null): T[] {
  return items
    .slice(1)
    .map((row) => parser(row))
    .filter((item): item is T => item !== null);
}

export function rowsToBusinessData(rows: SheetRows): BusinessData {
  const companies = compactMap(rows.companies, parseCompanyRow);
  const projects = compactMap(rows.projects, parseProjectRow);
  const tasks = compactMap(rows.tasks, parseTaskRow);
  const invoices = compactMap(rows.invoices, parseInvoiceRow);

  const parsed = businessDataSchema.safeParse({
    companies,
    projects,
    tasks,
    invoices,
  });

  if (!parsed.success) {
    throw new Error(
      `スプレッドシートの内容がアプリの形式と一致しません: ${parsed.error.issues[0]?.message}`
    );
  }

  return parsed.data;
}

function boolToSheet(value: boolean): string {
  return value ? "はい" : "いいえ";
}

export function businessDataToRows(data: BusinessData): SheetRows {
  return {
    companies: [
      [...SHEET_HEADERS.companies],
      ...data.companies.map((company) => [
        company.id,
        company.name,
        company.contactName,
        company.email ?? "",
        company.phone ?? "",
        company.contractStartDate,
        company.billingCloseDay,
        company.paymentDueDays,
        company.memo ?? "",
        boolToSheet(company.active),
      ]),
    ],
    projects: [
      [...SHEET_HEADERS.projects],
      ...data.projects.map((project) => [
        project.id,
        project.companyId,
        project.name,
        project.description ?? "",
        project.startDate,
        project.dueDate,
        project.status,
        project.priority,
        project.memo ?? "",
      ]),
    ],
    tasks: [
      [...SHEET_HEADERS.tasks],
      ...data.tasks.map((task) => [
        task.id,
        task.companyId,
        task.projectId ?? "",
        task.title,
        task.dueDate,
        task.type,
        boolToSheet(task.completed),
      ]),
    ],
    invoices: [
      [...SHEET_HEADERS.invoices],
      ...data.invoices.map((invoice) => [
        invoice.id,
        invoice.companyId,
        invoice.projectId,
        invoice.amount,
        invoice.invoiceDate,
        invoice.paymentDueDate,
        invoice.paymentStatus,
        invoice.paidDate ?? "",
        invoice.invoiceNumber ?? "",
      ]),
    ],
  };
}

export function getTemplateRows(seed: BusinessData): SheetRows {
  return businessDataToRows(seed);
}
