"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { enrichTask, getOpenTasks } from "@/lib/business/computed";
import { type BusinessData } from "@/lib/business/schema";

type TasksViewProps = {
  data: BusinessData;
};

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

function isOverdue(dueDate: string, today = new Date()): boolean {
  const due = new Date(`${dueDate}T00:00:00`);
  const startToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return due.getTime() < startToday.getTime();
}

function isToday(dueDate: string, today = new Date()): boolean {
  const due = new Date(`${dueDate}T00:00:00`);
  return (
    due.getFullYear() === today.getFullYear() &&
    due.getMonth() === today.getMonth() &&
    due.getDate() === today.getDate()
  );
}

export function TasksView({ data }: TasksViewProps) {
  const openTasks = getOpenTasks(data.tasks).sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate)
  );

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">タスク一覧</h2>
        <p className="text-sm text-muted-foreground">
          全会社・全案件を横断した未完了タスクです。
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle emphasis="prominent">
            未完了タスク（{openTasks.length}件）
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {openTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              未完了のタスクはありません。
            </p>
          ) : (
            openTasks.map((task) => {
              const { company, project } = enrichTask(
                task,
                data.companies,
                data.projects
              );
              const overdue = isOverdue(task.dueDate);
              const today = isToday(task.dueDate);

              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {company?.name}
                      {project ? ` / ${project.name}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{task.type}</Badge>
                    <Badge
                      variant={
                        overdue ? "destructive" : today ? "default" : "secondary"
                      }
                    >
                      {overdue ? "期限切れ" : today ? "今日" : "予定"}
                      {" · "}
                      {formatDate(task.dueDate)}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
