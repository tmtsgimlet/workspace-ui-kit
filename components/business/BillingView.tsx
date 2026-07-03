"use client";

import { StatusBadge } from "@/components/business/StatusBadge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  getOverdueInvoices,
  getUnbilledProjects,
  getUnpaidInvoices,
} from "@/lib/business/computed";
import { type BusinessData } from "@/lib/business/schema";

type BillingViewProps = {
  data: BusinessData;
};

function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
  }).format(amount);
}

export function BillingView({ data }: BillingViewProps) {
  const unbilledProjects = getUnbilledProjects(data.projects, data.invoices);
  const unpaidInvoices = getUnpaidInvoices(data.invoices);
  const overdueInvoices = getOverdueInvoices(data.invoices);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">請求・入金</h2>
        <p className="text-sm text-muted-foreground">
          未請求の案件と、請求レコード単位の入金状況を管理します。
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>未請求</CardTitle>
            <CardDescription>納品済み・請求待ちで請求未作成</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {unbilledProjects.length}件
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>未入金</CardTitle>
            <CardDescription>入金確認が必要な請求</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums">
              {unpaidInvoices.length}件
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>入金遅延</CardTitle>
            <CardDescription>入金予定日を過ぎた請求</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold tabular-nums text-destructive">
              {overdueInvoices.length}件
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle emphasis="prominent">未請求一覧</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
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
                  className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {company?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={project.status} />
                    <span className="text-sm text-muted-foreground">
                      納期 {formatDate(project.dueDate)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle emphasis="prominent">請求一覧</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {data.invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              請求レコードはありません。
            </p>
          ) : (
            data.invoices.map((invoice) => {
              const company = data.companies.find(
                (item) => item.id === invoice.companyId
              );
              const project = data.projects.find(
                (item) => item.id === invoice.projectId
              );
              const isOverdue = overdueInvoices.some(
                (item) => item.id === invoice.id
              );

              return (
                <div
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-lg border border-border p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium">{project?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {company?.name}
                      </p>
                    </div>
                    <p className="text-lg font-semibold tabular-nums">
                      {formatCurrency(invoice.amount)}
                    </p>
                  </div>
                  <Separator />
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                      請求日 {formatDate(invoice.invoiceDate)}
                    </span>
                    <span className="text-muted-foreground">
                      入金予定 {formatDate(invoice.paymentDueDate)}
                    </span>
                    {invoice.invoiceNumber ? (
                      <Badge variant="outline">No. {invoice.invoiceNumber}</Badge>
                    ) : null}
                    <Badge
                      variant={
                        invoice.paymentStatus === "入金済み"
                          ? "secondary"
                          : isOverdue
                            ? "destructive"
                            : "outline"
                      }
                    >
                      {invoice.paymentStatus}
                      {isOverdue && invoice.paymentStatus === "未入金"
                        ? "（遅延）"
                        : ""}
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
