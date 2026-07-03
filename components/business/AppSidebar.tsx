"use client";

import {
  Briefcase,
  CheckSquare,
  LayoutDashboard,
  Receipt,
} from "lucide-react";

import { type AppView } from "@/lib/business/schema";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";

type AppSidebarProps = {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
};

const NAV_ITEMS: {
  view: AppView;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { view: "dashboard", label: "ダッシュボード", icon: LayoutDashboard },
  { view: "workspace", label: "会社・案件", icon: Briefcase },
  { view: "tasks", label: "タスク一覧", icon: CheckSquare },
  { view: "billing", label: "請求・入金", icon: Receipt },
];

const FUTURE_ITEMS = ["経費", "集計", "カレンダー"];

export function AppSidebar({ currentView, onNavigate }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex h-12 items-center px-3 group-data-[collapsible=icon]:justify-center group-data-[state=expanded]:px-5">
          <h1 className="truncate text-sm font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
            業務管理
          </h1>
        </div>
      </SidebarHeader>

      <SidebarContent className="py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-xs font-semibold tracking-wide text-sidebar-foreground/70">
            メニュー
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map(({ view, label, icon: Icon }) => (
                <SidebarMenuItem key={view}>
                  <SidebarMenuButton
                    isActive={currentView === view}
                    onClick={() => onNavigate(view)}
                    tooltip={label}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className="mx-2" />

        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel className="px-2 text-xs font-semibold tracking-wide text-sidebar-foreground/70">
            準備中の機能
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {FUTURE_ITEMS.map((label) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton disabled tooltip={`${label}（準備中）`}>
                    <span className="text-muted-foreground">{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
