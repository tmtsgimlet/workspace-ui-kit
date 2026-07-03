import { getSql } from "@/lib/db";
import { galleryProjectSchema, type GalleryProject } from "@/lib/gallery/schema";

function toIso(value: string | Date | null): string | null {
  if (value === null) return null;
  return value instanceof Date ? value.toISOString() : value;
}

export async function getProjectsWithTasks(): Promise<GalleryProject[]> {
  const sql = getSql();
  const [projectRows, taskRows] = await Promise.all([
    sql`
      SELECT id, name, category, memo, next_action, created_at, updated_at
      FROM projects
      ORDER BY created_at ASC
    `,
    sql`
      SELECT id, project_id, title, deadline, is_important, created_at
      FROM tasks
      ORDER BY deadline ASC NULLS LAST
    `,
  ]);

  const tasksByProjectId = new Map<number, typeof taskRows>();
  for (const task of taskRows) {
    const list = tasksByProjectId.get(task.project_id as number) ?? [];
    list.push(task);
    tasksByProjectId.set(task.project_id as number, list);
  }

  return projectRows.map((project) =>
    galleryProjectSchema.parse({
      id: project.id,
      name: project.name,
      category: project.category,
      memo: project.memo,
      nextAction: project.next_action,
      createdAt: toIso(project.created_at as string | Date),
      updatedAt: toIso(project.updated_at as string | Date),
      tasks: (tasksByProjectId.get(project.id as number) ?? []).map((task) => ({
        id: task.id,
        projectId: task.project_id,
        title: task.title,
        deadline: toIso(task.deadline as string | Date | null),
        isImportant: task.is_important as boolean,
        createdAt: toIso(task.created_at as string | Date),
      })),
    })
  );
}
