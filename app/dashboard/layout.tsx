"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PanelLeft, PanelLeftClose } from "lucide-react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/jobs": "Jobs",
  "/dashboard/resume": "Resume",
  "/dashboard/application-status": "Application Status",
  "/dashboard/profile": "Profile",
  "/dashboard/billing": "Billing",
  "/dashboard/settings": "Profile Settings",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  const pageTitle = pageTitles[pathname] ?? "Dashboard";

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar collapsed={collapsed} />
      <main className="flex flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b px-1">
          <Button
            variant="ghost"
            size="icon-xs"
            className="shrink-0"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
          </Button>
          <span className="text-base font-medium">{pageTitle}</span>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        <div className="flex-1 overflow-auto">{children}</div>
      </main>
    </div>
  );
}
