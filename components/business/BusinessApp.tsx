"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { AppSidebar } from "@/components/business/AppSidebar";
import { BillingView } from "@/components/business/BillingView";
import { DashboardView } from "@/components/business/DashboardView";
import { SheetSyncBar } from "@/components/business/SheetSyncBar";
import { TasksView } from "@/components/business/TasksView";
import { WorkspaceView } from "@/components/business/WorkspaceView";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getProjectsByCompany } from "@/lib/business/computed";
import { type AppView, type BusinessData } from "@/lib/business/schema";
import { type BusinessDataSource } from "@/lib/google/load-business-data";
import { type SheetsConnectionMode } from "@/lib/google/sheets-provider";

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: "ダッシュボード",
  workspace: "会社・案件",
  tasks: "タスク一覧",
  billing: "請求・入金",
};

const AUTO_SYNC_MS = 60_000;

type SyncResponse = {
  data: BusinessData;
  source: BusinessDataSource;
  configured: boolean;
  mode?: SheetsConnectionMode;
  syncedAt: string;
  error?: string;
  message?: string;
};

type BusinessAppProps = {
  initialData: BusinessData;
  initialSource: BusinessDataSource;
  initialSyncWarning?: string;
  sheetsConfigured: boolean;
  connectionMode: SheetsConnectionMode;
};

export function BusinessApp({
  initialData,
  initialSource,
  initialSyncWarning,
  sheetsConfigured,
  connectionMode,
}: BusinessAppProps) {
  const [data, setData] = useState(initialData);
  const [source, setSource] = useState<BusinessDataSource>(initialSource);
  const [configured, setConfigured] = useState(sheetsConfigured);
  const [mode, setMode] = useState<SheetsConnectionMode>(connectionMode);
  const [syncedAt, setSyncedAt] = useState<string | null>(new Date().toISOString());
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(
    initialSyncWarning ?? null
  );
  const [currentView, setCurrentView] = useState<AppView>("dashboard");
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    initialData.companies.find((company) => company.active)?.id ??
      initialData.companies[0]?.id ??
      ""
  );
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const firstCompanyId =
      initialData.companies.find((company) => company.active)?.id ??
      initialData.companies[0]?.id ??
      "";
    return getProjectsByCompany(initialData.projects, firstCompanyId)[0]?.id ?? "";
  });

  const refreshFromSheets = useCallback(async () => {
    setSyncing(true);
    setSyncError(null);

    try {
      const response = await fetch("/api/sheets/sync", { cache: "no-store" });
      const json = (await response.json()) as SyncResponse & { error?: string };

      if (!response.ok) {
        throw new Error(json.error ?? "同期に失敗しました");
      }

      setData(json.data);
      setSource(json.source);
      setConfigured(json.configured);
      if (json.mode) setMode(json.mode);
      setSyncedAt(json.syncedAt);
      if (json.message && json.source === "json") {
        setSyncError(json.message);
      }
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : "同期に失敗しました"
      );
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (!configured) return;
    const timer = window.setInterval(() => {
      void refreshFromSheets();
    }, AUTO_SYNC_MS);
    return () => window.clearInterval(timer);
  }, [configured, refreshFromSheets]);

  const breadcrumbDetail = useMemo(() => {
    if (currentView !== "workspace") return null;
    const company = data.companies.find((item) => item.id === selectedCompanyId);
    const project = data.projects.find((item) => item.id === selectedProjectId);
    return [company?.name, project?.name].filter(Boolean).join(" / ");
  }, [currentView, data.companies, data.projects, selectedCompanyId, selectedProjectId]);

  const handleSelectCompany = (companyId: string) => {
    setSelectedCompanyId(companyId);
    const firstProject = getProjectsByCompany(data.projects, companyId)[0];
    setSelectedProjectId(firstProject?.id ?? "");
  };

  return (
    <SidebarProvider defaultOpen className="h-svh min-h-0">
      <AppSidebar currentView={currentView} onNavigate={setCurrentView} />
      <SidebarInset className="min-h-0">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">
                  {VIEW_TITLES[currentView]}
                  {breadcrumbDetail ? ` — ${breadcrumbDetail}` : ""}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <SheetSyncBar
          source={source}
          configured={configured}
          connectionMode={mode}
          syncedAt={syncedAt}
          syncing={syncing}
          error={syncError}
          onRefresh={() => void refreshFromSheets()}
        />

        <main className="min-h-0 flex-1 overflow-auto bg-canvas">
          {currentView === "dashboard" ? (
            <DashboardView data={data} onNavigate={setCurrentView} />
          ) : null}
          {currentView === "workspace" ? (
            <WorkspaceView
              data={data}
              selectedCompanyId={selectedCompanyId}
              selectedProjectId={selectedProjectId}
              onSelectCompany={handleSelectCompany}
              onSelectProject={setSelectedProjectId}
            />
          ) : null}
          {currentView === "tasks" ? <TasksView data={data} /> : null}
          {currentView === "billing" ? <BillingView data={data} /> : null}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
