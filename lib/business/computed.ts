import { IN_PROGRESS_STATUSES, UNBILLED_STATUSES } from "@/lib/business/labels";
import {
  type BusinessData,
  type Company,
  type Invoice,
  type Project,
  type Task,
} from "@/lib/business/schema";

function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00`);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBeforeDay(a: Date, b: Date): boolean {
  const startA = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const startB = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return startA.getTime() < startB.getTime();
}

export function getCompanyMap(companies: Company[]): Map<string, Company> {
  return new Map(companies.map((company) => [company.id, company]));
}

export function getProjectsByCompany(
  projects: Project[],
  companyId: string
): Project[] {
  return projects.filter((project) => project.companyId === companyId);
}

export function getInProgressProjectsByCompany(
  projects: Project[],
  companyId: string
): Project[] {
  return getProjectsByCompany(projects, companyId).filter((project) =>
    IN_PROGRESS_STATUSES.includes(project.status)
  );
}

export function companyHasInProgressProjects(
  projects: Project[],
  companyId: string
): boolean {
  return getInProgressProjectsByCompany(projects, companyId).length > 0;
}

export function getTasksForProject(tasks: Task[], projectId: string): Task[] {
  return tasks.filter((task) => task.projectId === projectId);
}

export function getOpenTasks(tasks: Task[]): Task[] {
  return tasks.filter((task) => !task.completed);
}

export function getTodayTasks(tasks: Task[], today = new Date()): Task[] {
  return getOpenTasks(tasks).filter((task) =>
    isSameDay(parseDate(task.dueDate), today)
  );
}

export function getOverdueTasks(tasks: Task[], today = new Date()): Task[] {
  return getOpenTasks(tasks).filter((task) =>
    isBeforeDay(parseDate(task.dueDate), today)
  );
}

export function getUnbilledProjects(
  projects: Project[],
  invoices: Invoice[]
): Project[] {
  const invoicedProjectIds = new Set(invoices.map((invoice) => invoice.projectId));
  return projects.filter(
    (project) =>
      UNBILLED_STATUSES.includes(project.status) &&
      !invoicedProjectIds.has(project.id)
  );
}

export function getUnpaidInvoices(invoices: Invoice[]): Invoice[] {
  return invoices.filter((invoice) => invoice.paymentStatus === "未入金");
}

export function getOverdueInvoices(
  invoices: Invoice[],
  today = new Date()
): Invoice[] {
  return getUnpaidInvoices(invoices).filter((invoice) =>
    isBeforeDay(parseDate(invoice.paymentDueDate), today)
  );
}

export function enrichTask(
  task: Task,
  companies: Company[],
  projects: Project[]
) {
  const company = companies.find((item) => item.id === task.companyId);
  const project = task.projectId
    ? projects.find((item) => item.id === task.projectId)
    : undefined;
  return { task, company, project };
}

export function enrichProject(
  project: Project,
  company: Company | undefined,
  tasks: Task[]
) {
  return {
    project,
    company,
    openTaskCount: getTasksForProject(tasks, project.id).filter(
      (task) => !task.completed
    ).length,
  };
}

export function getDashboardCounts(data: BusinessData, today = new Date()) {
  return {
    todayCount: getTodayTasks(data.tasks, today).length,
    overdueCount: getOverdueTasks(data.tasks, today).length,
    unbilledCount: getUnbilledProjects(data.projects, data.invoices).length,
    unpaidCount: getUnpaidInvoices(data.invoices).length,
    overdueInvoiceCount: getOverdueInvoices(data.invoices, today).length,
  };
}
