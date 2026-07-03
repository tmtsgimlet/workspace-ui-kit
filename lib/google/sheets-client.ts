import { google } from "googleapis";

import { type BusinessData } from "@/lib/business/schema";
import { SHEET_TABS } from "@/lib/google/sheets-config";
import {
  businessDataToRows,
  rowsToBusinessData,
} from "@/lib/google/sheets-mapper";

type SheetsEnv = {
  spreadsheetId: string;
  clientEmail: string;
  privateKey: string;
};

export function isServiceAccountConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

function getSheetsEnv(): SheetsEnv {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n"
  );

  if (!spreadsheetId || !clientEmail || !privateKey) {
    throw new Error(
      "Google スプレッドシート連携の環境変数が未設定です。.env.local を確認してください。"
    );
  }

  return { spreadsheetId, clientEmail, privateKey };
}

async function getSheetsApi() {
  const { clientEmail, privateKey } = getSheetsEnv();
  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

async function readTab(sheets: ReturnType<typeof google.sheets>, tabName: string) {
  const { spreadsheetId } = getSheetsEnv();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${tabName}!A:Z`,
  });

  return (response.data.values ?? []) as unknown[][];
}

async function writeTab(
  sheets: ReturnType<typeof google.sheets>,
  tabName: string,
  values: unknown[][]
) {
  const { spreadsheetId } = getSheetsEnv();
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${tabName}!A:Z`,
  });
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${tabName}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });
}

export async function fetchBusinessDataFromSheets(): Promise<BusinessData> {
  const sheets = await getSheetsApi();
  const [companies, projects, tasks, invoices] = await Promise.all([
    readTab(sheets, SHEET_TABS.companies),
    readTab(sheets, SHEET_TABS.projects),
    readTab(sheets, SHEET_TABS.tasks),
    readTab(sheets, SHEET_TABS.invoices),
  ]);

  return rowsToBusinessData({ companies, projects, tasks, invoices });
}

export async function writeBusinessDataToSheets(data: BusinessData): Promise<void> {
  const sheets = await getSheetsApi();
  const rows = businessDataToRows(data);

  await Promise.all([
    writeTab(sheets, SHEET_TABS.companies, rows.companies),
    writeTab(sheets, SHEET_TABS.projects, rows.projects),
    writeTab(sheets, SHEET_TABS.tasks, rows.tasks),
    writeTab(sheets, SHEET_TABS.invoices, rows.invoices),
  ]);
}

export async function ensureSheetTabsExist(): Promise<void> {
  const sheets = await getSheetsApi();
  const { spreadsheetId } = getSheetsEnv();
  const metadata = await sheets.spreadsheets.get({ spreadsheetId });
  const existing = new Set(
    metadata.data.sheets?.map((sheet) => sheet.properties?.title).filter(Boolean)
  );

  const requests = Object.values(SHEET_TABS)
    .filter((title) => !existing.has(title))
    .map((title) => ({
      addSheet: {
        properties: { title },
      },
    }));

  if (requests.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests },
    });
  }
}
