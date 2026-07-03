import { neon } from "@neondatabase/serverless";

// ビルド時のモジュール読み込みでは DATABASE_URL が無くても失敗しないよう、
// 実際にクエリを呼び出すタイミングまで接続の作成を遅延させる。
export function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL が設定されていません。Vercelの環境変数、または .env.local に Neon の接続文字列を設定してください。"
    );
  }
  return neon(process.env.DATABASE_URL);
}
