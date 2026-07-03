import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sql = getSql();

  // tasks は ON DELETE CASCADE で自動的に削除される
  await sql`DELETE FROM projects WHERE id = ${Number(id)}`;

  return NextResponse.json({ ok: true });
}
