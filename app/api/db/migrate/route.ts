import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

const statements = [
  `CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('work', 'learning')),
    memo TEXT,
    next_action TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    deadline DATE,
    is_important BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE tasks ADD COLUMN IF NOT EXISTS is_important BOOLEAN NOT NULL DEFAULT false`,
];

export async function POST() {
  const sql = getSql();

  for (const statement of statements) {
    await sql.query(statement);
  }

  return NextResponse.json({ ok: true, statementsRun: statements.length });
}
