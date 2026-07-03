import { z } from "zod";

export const categorySchema = z.enum(["work", "learning"]);

export type Category = z.infer<typeof categorySchema>;

export const galleryTaskSchema = z.object({
  id: z.number(),
  projectId: z.number(),
  title: z.string(),
  deadline: z.string().nullable(),
  isImportant: z.boolean(),
  createdAt: z.string(),
});

export type GalleryTask = z.infer<typeof galleryTaskSchema>;

export const galleryProjectSchema = z.object({
  id: z.number(),
  name: z.string(),
  category: categorySchema,
  memo: z.string().nullable(),
  nextAction: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  tasks: z.array(galleryTaskSchema),
});

export type GalleryProject = z.infer<typeof galleryProjectSchema>;
