import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL が設定されていません。.env.local に Neon の接続文字列を設定してください。"
  );
}

export const sql = neon(process.env.DATABASE_URL);
