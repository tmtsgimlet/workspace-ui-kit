// 業務管理ツール用 Google Apps Script（無料・Google Cloud 不要）
//
// 手順:
// 1. スプレッドシート → 拡張機能 → Apps Script
// 2. 既存のコードをすべて削除して、このファイルを丸ごと貼り付け
// 3. setupTemplate を実行（タブとヘッダーを作成）
// 4. デプロイ → 新しいデプロイ → ウェブアプリ
//    実行ユーザー: 自分 / アクセス: 自分のみ
// 5. URL を .env.local の GOOGLE_APPS_SCRIPT_URL に設定

var TAB_COMPANIES = "会社";
var TAB_PROJECTS = "案件";
var TAB_TASKS = "タスク";
var TAB_INVOICES = "請求";

function doGet() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var payload = {
      companies: getSheetRows_(ss, TAB_COMPANIES),
      projects: getSheetRows_(ss, TAB_PROJECTS),
      tasks: getSheetRows_(ss, TAB_TASKS),
      invoices: getSheetRows_(ss, TAB_INVOICES)
    };
    return jsonResponse_(payload);
  } catch (error) {
    return jsonResponse_({ error: String(error) });
  }
}

function setupTemplate() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, TAB_COMPANIES, [
    "id", "会社名", "担当者名", "メール", "電話",
    "契約開始日", "請求締日", "入金予定日数", "メモ", "契約中"
  ]);
  ensureSheet_(ss, TAB_PROJECTS, [
    "id", "会社id", "案件名", "業務内容", "開始日",
    "納期", "ステータス", "優先度", "メモ"
  ]);
  ensureSheet_(ss, TAB_TASKS, [
    "id", "会社id", "案件id", "タイトル", "期限", "種類", "完了"
  ]);
  ensureSheet_(ss, TAB_INVOICES, [
    "id", "会社id", "案件id", "請求金額", "請求日",
    "入金予定日", "入金ステータス", "入金日", "請求書番号"
  ]);
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }

  sheet.clear();
  sheet.clearFormats();

  var numCols = headers.length;
  var headerRange = sheet.getRange(1, 1, 1, numCols);
  headerRange.setValues([headers]);
  headerRange.setBackground("#f3f3f3");
  headerRange.setFontColor("#000000");
  headerRange.setFontWeight("bold");
  headerRange.setWrap(false);

  sheet.setRowHeights(1, 1, 21);
  sheet.setColumnWidths(1, numCols, 120);
  sheet.setFrozenRows(1);
}

function repairSheets() {
  setupTemplate();
}

function getSheetRows_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    throw new Error("シート「" + name + "」がありません。setupTemplate を実行してください。");
  }
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow === 0 || lastCol === 0) {
    return [];
  }
  return sheet.getRange(1, 1, lastRow, lastCol).getValues();
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
