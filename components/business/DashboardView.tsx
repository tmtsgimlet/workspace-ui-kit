"use client";

import { AlertTriangle, CalendarCheck, FileText } from "lucide-react";

import { StatusBadge } from "@/components/business/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  enrichTask,
  getOverdueTasks,
  getTodayTasks,
  getUnbilledProjects,
} from "@/lib/business/computed";
import { type AppView, type BusinessData } from "@/lib/business/schema";

type DashboardViewProps = {
  data: BusinessData;
  onNavigate: (view: AppView) => void;
};

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function DashboardView({ data, onNavigate }: DashboardViewProps) {
  const todayTasks = getTodayTasks(data.tasks);
  const overdueTasks = getOverdueTasks(data.tasks);
  const unbilledProjects = getUnbilledProjects(data.projects, data.invoices);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">ダッシュボード</h2>
        <p className="text-sm text-muted-foreground">
          今日やること・期限切れ・未請求をまとめて確認できます。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => onNavigate("tasks")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="size-4 text-primary" />
              今日やること
            </CardTitle>
            <CardDescription>期限が今日のタスク</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {todayTasks.length}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                件
              </span>
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => onNavigate("tasks")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-destructive" />
              期限切れタスク
            </CardTitle>
            <CardDescription>対応が遅れているタスク</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-destructive">
              {overdueTasks.length}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                件
              </span>
            </p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition-colors hover:bg-muted/30"
          onClick={() => onNavigate("billing")}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              未請求の案件
            </CardTitle>
            <CardDescription>納品済み・請求待ちで請求未作成</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {unbilledProjects.length}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                件
              </span>
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle emphasis="prominent">今日やること</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("tasks")}
            >
              すべて見る
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {todayTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                今日期限のタスクはありません。
              </p>
            ) : (
              todayTasks.map((task) => {
                const { company, project } = enrichTask(
                  task,
                  data.companies,
                  data.projects
                );
                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-1 rounded-lg border border-border p-3"
                  >
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {company?.name}
                      {project ? ` / ${project.name}` : ""}
                    </p>
                    <Badge variant="outline">{task.type}</Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle emphasis="prominent">期限切れ</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("tasks")}
            >
              すべて見る
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {overdueTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                期限切れのタスクはありません。
              </p>
            ) : (
              overdueTasks.map((task) => {
                const { company } = enrichTask(
                  task,
                  data.companies,
                  data.projects
                );
                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-1 rounded-lg border border-destructive/30 bg-destructive/5 p-3"
                  >
                    <p className="font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {company?.name} · 期限 {formatDate(task.dueDate)}
                    </p>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle emphasis="prominent">未請求の案件</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate("billing")}
            >
              請求・入金へ
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {unbilledProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                未請求の案件はありません。
              </p>
            ) : (
              unbilledProjects.map((project) => {
                const company = data.companies.find(
                  (item) => item.id === project.companyId
                );
                return (
                  <div
                    key={project.id}
                    className="flex flex-col gap-2 rounded-lg border border-border p-3"
                  >
                    <p className="font-medium">{project.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {company?.name}
                    </p>
                    <StatusBadge status={project.status} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
