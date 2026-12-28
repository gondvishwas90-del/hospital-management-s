"use client";

import React, { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Droplets,
  FilePlus2,
  FlaskConical,
  Home,
  LayoutGrid,
  Microscope,
  QrCode,
  RefreshCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import {
  ModuleWorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/shared/module-workspace-shell";
import { LaboratoryWorkspaceProvider } from "@/features/laboratory/hooks/use-laboratory";
import type {
  LabResultsSubTab,
  LabScreenId,
  LabTodaySubTab,
} from "@/features/laboratory/types/laboratory.types";
import type { LabOrderRecord } from "@/types/hms.types";
import { LabDashboardTab } from "../dashboard/lab-dashboard-tab";
import { CriticalCallModal, LabResultEntryModal } from "../form/lab-modals";
import { NewLabBillTab } from "../form/new-lab-bill-tab";
import { LabMoreViews } from "../list/lab-more-views";
import { LabResultsTab } from "../list/lab-results-tab";
import { LabTodayTab } from "../list/lab-today-tab";
import { LabReportsTab } from "../reports/lab-reports-tab";
import { LabSetupTab } from "../setup/lab-setup-tab";

const LAB_NAV: WorkspaceNavItem<LabScreenId>[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "new-bill", label: "New lab bill", icon: FilePlus2 },
  { id: "results", label: "Results", icon: FlaskConical },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "setup", label: "Setup", icon: SlidersHorizontal },
];

const LAB_MORE_NAV: WorkspaceNavItem<LabScreenId>[] = [
  { id: "histopathology", label: "Histopathology", icon: Microscope },
  { id: "home-collection", label: "Home collection", icon: Home },
  { id: "my-visits", label: "My visits today", icon: UserCheck },
  { id: "rejected", label: "Rejected / recollect", icon: RefreshCcw },
  { id: "critical-results", label: "Critical results", icon: ShieldAlert },
  { id: "verify-report", label: "Verify a report", icon: ShieldCheck },
  { id: "report-delivery", label: "Report delivery", icon: Send },
];

const SCREEN_TITLES: Record<LabScreenId, string> = {
  dashboard: "Dashboard",
  today: "Today",
  "new-bill": "New lab bill",
  results: "Results",
  reports: "Reports",
  setup: "Setup",
  histopathology: "Histopathology",
  "home-collection": "Home collection",
  "my-visits": "My visits today",
  rejected: "Rejected / recollect",
  "critical-results": "Critical results",
  "verify-report": "Verify a report",
  "report-delivery": "Report delivery",
};

function LaboratoryWorkspaceContent() {
  const [screen, setScreen] = useState<LabScreenId>("dashboard");
  const [todaySubTab, setTodaySubTab] = useState<LabTodaySubTab>("collect");
  const [resultsSubTab, setResultsSubTab] = useState<LabResultsSubTab>("enter");
  const [entryTarget, setEntryTarget] = useState<LabOrderRecord | null>(null);
  const [criticalTarget, setCriticalTarget] = useState<LabOrderRecord | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleJump = (
    next: LabScreenId,
    opts?: { todayTab?: LabTodaySubTab; resultsTab?: LabResultsSubTab }
  ) => {
    setScreen(next);
    if (opts?.todayTab) setTodaySubTab(opts.todayTab);
    if (opts?.resultsTab) setResultsSubTab(opts.resultsTab);
  };

  return (
    <ModuleWorkspaceShell
      moduleTitle="Laboratory"
      breadcrumbModule="Laboratory"
      screenTitle={SCREEN_TITLES[screen]}
      breadcrumbScreen={
        screen === "dashboard" ? "Overview" : SCREEN_TITLES[screen]
      }
      brandIcon={<FlaskConical className="h-5 w-5" />}
      navItems={LAB_NAV}
      moreItems={LAB_MORE_NAV}
      activeScreen={screen}
      onSelectScreen={setScreen}
      autoCollapseOnScreens={["new-bill"]}
      topActions={
        <>
          <button
            type="button"
            onClick={() => handleJump("today", { todayTab: "collect" })}
            className="hidden h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)] sm:flex"
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Collect</span>
          </button>
          <button
            type="button"
            onClick={() => handleJump("today", { todayTab: "receive" })}
            className="hidden h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)] sm:flex"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Receive</span>
          </button>
        </>
      }
    >
      {screen === "dashboard" ? (
        <LabDashboardTab onJump={handleJump} onOpenEntry={setEntryTarget} />
      ) : screen === "today" ? (
        <LabTodayTab
          subTab={todaySubTab}
          onChangeSubTab={setTodaySubTab}
          onToast={showToast}
        />
      ) : screen === "new-bill" ? (
        <NewLabBillTab
          onToast={showToast}
          onCreated={() => handleJump("today", { todayTab: "collect" })}
        />
      ) : screen === "results" ? (
        <LabResultsTab
          subTab={resultsSubTab}
          onChangeSubTab={setResultsSubTab}
          onOpenEntry={setEntryTarget}
          onOpenCriticalCall={setCriticalTarget}
          onToast={showToast}
        />
      ) : screen === "reports" ? (
        <LabReportsTab
          onJumpDashboard={() => handleJump("dashboard")}
          onToast={showToast}
        />
      ) : screen === "setup" ? (
        <LabSetupTab onToast={showToast} />
      ) : (
        <LabMoreViews
          screen={screen}
          onOpenCriticalCall={setCriticalTarget}
          onToast={showToast}
        />
      )}

      {entryTarget && (
        <LabResultEntryModal
          order={entryTarget}
          onClose={() => setEntryTarget(null)}
          onSaved={(orderNo) =>
            showToast(`Submitted results for ${orderNo} to approval queue`)
          }
        />
      )}

      {criticalTarget && (
        <CriticalCallModal
          order={criticalTarget}
          onClose={() => setCriticalTarget(null)}
          onLogged={(to) =>
            showToast(`Critical alert call logged for ${to}`)
          }
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#b3f6ff]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </ModuleWorkspaceShell>
  );
}

export function LaboratoryModule() {
  return (
    <LaboratoryWorkspaceProvider>
      <LaboratoryWorkspaceContent />
    </LaboratoryWorkspaceProvider>
  );
}
