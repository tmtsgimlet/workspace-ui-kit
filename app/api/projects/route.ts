import { NextResponse } from "next/server";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { categorySchema } from "@/lib/gallery/schema";

const requestSchema = z.object({
  category: categorySchema,
  name: z.string().trim().min(1),
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1),
        deadline: z.string().min(1).nullable(),
        isImportant: z.boolean(),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  const body = requestSchema.parse(await request.json());
  const sql = getSql();

  const existing = await sql`
    SELECT id FROM projects WHERE name = ${body.name} AND category = ${body.category}
  `;

  const projectId =
    existing.length > 0
      ? (existing[0].id as number)
      : ((
          await sql`
            INSERT INTO projects (name, category)
            VALUES (${body.name}, ${body.category})
            RETURNING id
          `
        )[0].id as number);

  for (const task of body.tasks) {
    await sql`
      INSERT INTO tasks (project_id, title, deadline, is_important)
      VALUES (${projectId}, ${task.title}, ${task.deadline}, ${task.isImportant})
    `;
  }

  await sql`UPDATE projects SET updated_at = now() WHERE id = ${projectId}`;

  return NextResponse.json({ ok: true, projectId });
}
