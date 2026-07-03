import { NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";

const patchSchema = z.object({
  field: z.enum(["memo", "nextAction"]),
  value: z.string(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = patchSchema.parse(await request.json());
  const sql = getSql();

  if (body.field === "memo") {
    await sql`UPDATE projects SET memo = ${body.value}, updated_at = now() WHERE id = ${Number(id)}`;
  } else {
    await sql`UPDATE projects SET next_action = ${body.value}, updated_at = now() WHERE id = ${Number(id)}`;
  }

  return NextResponse.json({ ok: true });
}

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
