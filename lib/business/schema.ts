import { z } from "zod";

export const projectStatusSchema = z.enum([
  "未着手",
  "進行中",
  "確認待ち",
  "修正中",
  "納品済み",
  "請求待ち",
  "入金待ち",
  "完了",
]);

export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const taskTypeSchema = z.enum([
  "連絡予定",
  "返信待ち",
  "打ち合わせ予定",
  "進捗確認予定",
  "請求書作成",
  "請求書送付",
  "入金確認",
  "その他",
]);

export type TaskType = z.infer<typeof taskTypeSchema>;

export const paymentStatusSchema = z.enum(["未入金", "入金済み"]);

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const companySchema = z.object({
  id: z.string(),
  name: z.string(),
  contactName: z.string(),
  email: z.string().optional(),
  phone: z.string().optional(),
  contractStartDate: z.string(),
  billingCloseDay: z.number().int().min(1).max(31),
  paymentDueDays: z.number().int().min(0),
  memo: z.string().optional(),
  active: z.boolean().default(true),
});

export type Company = z.infer<typeof companySchema>;

export const projectSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  startDate: z.string(),
  dueDate: z.string(),
  status: projectStatusSchema,
  priority: z.enum(["高", "中", "低"]),
  memo: z.string().optional(),
});

export type Project = z.infer<typeof projectSchema>;

export const taskSchema = z.object({
  id: z.string(),
  title: z.string(),
  dueDate: z.string(),
  type: taskTypeSchema,
  companyId: z.string(),
  projectId: z.string().optional(),
  completed: z.boolean().default(false),
});

export type Task = z.infer<typeof taskSchema>;

export const invoiceSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  projectId: z.string(),
  amount: z.number().int().positive(),
  invoiceDate: z.string(),
  paymentDueDate: z.string(),
  paymentStatus: paymentStatusSchema,
  paidDate: z.string().optional(),
  invoiceNumber: z.string().optional(),
});

export type Invoice = z.infer<typeof invoiceSchema>;

export const businessDataSchema = z.object({
  companies: z.array(companySchema),
  projects: z.array(projectSchema),
  tasks: z.array(taskSchema),
  invoices: z.array(invoiceSchema),
});

export type BusinessData = z.infer<typeof businessDataSchema>;

export type AppView = "dashboard" | "workspace" | "tasks" | "billing";
