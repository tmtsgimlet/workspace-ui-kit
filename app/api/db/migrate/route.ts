import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST() {
  const schemaPath = path.join(process.cwd(), "scripts/db/schema.sql");
  const schema = await readFile(schemaPath, "utf-8");

  const statements = schema
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.query(statement);
  }

  return NextResponse.json({ ok: true, statementsRun: statements.length });
}
