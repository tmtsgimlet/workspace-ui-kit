"use client";

import { CircleDot } from "lucide-react";

import { StatusBadge } from "@/components/business/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  getInProgressProjectsByCompany,
  getProjectsByCompany,
  getTasksForProject,
} from "@/lib/business/computed";
import {
  type BusinessData,
  type Company,
  type Project,
  type Task,
} from "@/lib/business/schema";
import { cn } from "@/lib/utils";

type WorkspaceViewProps = {
  data: BusinessData;
  selectedCompanyId: string;
  selectedProjectId: string;
  onSelectCompany: (companyId: string) => void;
  onSelectProject: (projectId: string) => void;
};

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

function ListItemButton({
  active,
  title,
  subtitle,
  inProgressCount = 0,
  onClick,
}: {
  active: boolean;
  title: string;
  subtitle?: string;
  inProgressCount?: number;
  onClick: () => void;
}) {
  const hasInProgress = inProgressCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left transition-colors",
        active ? "bg-accent text-accent-foreground" : "hover:bg-muted/60"
      )}
    >
      <span className="flex items-center gap-2">
        <span className="flex size-4 shrink-0 items-center justify-center">
          {hasInProgress ? (
            <CircleDot
              className="size-3.5 text-primary"
              aria-label={`進行中の案件 ${inProgressCount}件`}
            />
          ) : null}
        </span>
        <span className="truncate text-sm font-medium">{title}</span>
      </span>
      {subtitle ? (
        <span className="truncate pl-6 text-xs text-muted-foreground">
          {subtitle}
        </span>
      ) : null}
    </button>
  );
}

function CompanyPane({
  companies,
  projects,
  selectedCompanyId,
  onSelectCompany,
}: {
  companies: Company[];
  projects: Project[];
  selectedCompanyId: string;
  onSelectCompany: (companyId: string) => void;
}) {
  const activeCompanies = companies.filter((company) => company.active);
  const inactiveCompanies = companies.filter((company) => !company.active);

  return (
    <div className="flex h-full w-56 shrink-0 flex-col border-r border-border bg-canvas">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">
          会社一覧
        </h3>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1 p-2">
          {activeCompanies.map((company) => (
            <ListItemButton
              key={company.id}
              active={company.id === selectedCompanyId}
              title={company.name}
              subtitle={company.contactName}
              inProgressCount={
                getInProgressProjectsByCompany(projects, company.id).length
              }
              onClick={() => onSelectCompany(company.id)}
            />
          ))}
          {inactiveCompanies.length > 0 ? (
            <>
              <Separator className="my-2" />
              <p className="px-3 text-xs text-muted-foreground">契約終了</p>
              {inactiveCompanies.map((company) => (
                <ListItemButton
                  key={company.id}
                  active={company.id === selectedCompanyId}
                  title={company.name}
                  subtitle="契約終了"
                  inProgressCount={
                    getInProgressProjectsByCompany(projects, company.id).length
                  }
                  onClick={() => onSelectCompany(company.id)}
                />
              ))}
            </>
          ) : null}
        </div>
      </ScrollArea>
      <div className="flex items-center gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground">
        <CircleDot className="size-3 text-primary" aria-hidden />
        <span>進行中の案件あり</span>
      </div>
    </div>
  );
}

function ProjectPane({
  projects,
  selectedProjectId,
  onSelectProject,
}: {
  projects: Project[];
  selectedProjectId: string;
  onSelectProject: (projectId: string) => void;
}) {
  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-background">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">
          案件一覧
        </h3>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-1 p-2">
          {projects.length === 0 ? (
            <p className="px-3 py-6 text-sm text-muted-foreground">
              案件がありません。
            </p>
          ) : (
            projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project.id)}
                className={cn(
                  "flex flex-col gap-2 rounded-lg px-3 py-2 text-left transition-colors",
                  project.id === selectedProjectId
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-muted/60"
                )}
              >
                <span className="truncate text-sm font-medium">
                  {project.name}
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={project.status} />
                  <span className="text-xs text-muted-foreground">
                    納期 {formatDate(project.dueDate)}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function ProjectDetailPane({
  project,
  company,
}: {
  project: Project | undefined;
  company: Company | undefined;
}) {
  if (!project || !company) {
    return (
      <section className="flex min-w-0 flex-1 items-center justify-center bg-canvas text-sm text-muted-foreground">
        案件を選択してください。
      </section>
    );
  }

  return (
    <section className="min-w-0 flex-1 bg-canvas">
      <ScrollArea className="h-full">
        <div className="flex flex-col gap-4 p-4">
          <div className="flex flex-col gap-2 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">{project.name}</h2>
              <StatusBadge status={project.status} />
              <Badge variant="outline">優先度: {project.priority}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{company.name}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle emphasis="prominent">スケジュール</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <DetailRow label="開始日" value={formatDate(project.startDate)} />
              <Separator />
              <DetailRow label="納期" value={formatDate(project.dueDate)} />
            </CardContent>
          </Card>

          {project.description ? (
            <Card>
              <CardHeader>
                <CardTitle emphasis="prominent">業務内容</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
              </CardContent>
            </Card>
          ) : null}

          {project.memo ? (
            <Card>
              <CardHeader>
                <CardTitle emphasis="prominent">メモ</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{project.memo}</p>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle emphasis="prominent">契約情報（会社）</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              <DetailRow label="担当者" value={company.contactName} />
              <Separator />
              <DetailRow
                label="請求締日"
                value={`毎月${company.billingCloseDay}日`}
              />
              <Separator />
              <DetailRow
                label="入金予定"
                value={`請求後${company.paymentDueDays}日`}
              />
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </section>
  );
}

function TaskPane({ tasks }: { tasks: Task[] }) {
  const openTasks = tasks.filter((task) => !task.completed);

  return (
    <div className="flex h-full w-72 shrink-0 flex-col border-l border-border bg-background">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">
          タスク・リマインダー
        </h3>
      </div>
      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-2 p-3">
          {openTasks.length === 0 ? (
            <p className="px-1 py-6 text-sm text-muted-foreground">
              未完了のタスクはありません。
            </p>
          ) : (
            openTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-2 rounded-lg bg-muted/40 px-3 py-2.5"
              >
                <p className="text-sm font-medium">{task.title}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{task.type}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(task.dueDate)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export function WorkspaceView({
  data,
  selectedCompanyId,
  selectedProjectId,
  onSelectCompany,
  onSelectProject,
}: WorkspaceViewProps) {
  const company = data.companies.find((item) => item.id === selectedCompanyId);
  const projects = getProjectsByCompany(data.projects, selectedCompanyId);
  const project = data.projects.find((item) => item.id === selectedProjectId);
  const projectTasks = selectedProjectId
    ? getTasksForProject(data.tasks, selectedProjectId)
    : [];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border px-6 py-3">
        <p className="text-sm text-muted-foreground">
          左から会社 → 案件 → 詳細 → タスクの順に掘り下げて作業します。
        </p>
      </div>
      <div className="flex min-h-0 flex-1">
        <CompanyPane
          companies={data.companies}
          projects={data.projects}
          selectedCompanyId={selectedCompanyId}
          onSelectCompany={onSelectCompany}
        />
        <ProjectPane
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={onSelectProject}
        />
        <ProjectDetailPane project={project} company={company} />
        <TaskPane tasks={projectTasks} />
      </div>
    </div>
  );
}
