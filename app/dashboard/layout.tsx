"use client";

import { useState, useEffect } from "react";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { OnboardingDialog } from "@/components/onboarding-dialog";
import { Button } from "@/components/ui/button";
import { PanelLeft, PanelLeftClose } from "lucide-react";
import { usePathname } from "next/navigation";
import { checkProfileComplete } from "@/lib/actions/profile";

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
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const status = await checkProfileComplete();
        setShowOnboarding(!status.hasResume && !status.hasProfile);
      } catch {
        setShowOnboarding(false);
      } finally {
        setLoading(false);
      }
    }
    checkOnboarding();
  }, []);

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
      {!loading && (
        <OnboardingDialog
          open={showOnboarding}
          onClose={() => setShowOnboarding(false)}
        />
      )}
    </div>
  );
}
