"use client";

import React, { useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  LayoutGrid,
  Package,
  Pill,
  Plus,
  RefreshCcw,
  ShoppingCart,
  SlidersHorizontal,
  Store,
  Truck,
} from "lucide-react";
import {
  ModuleWorkspaceShell,
  type WorkspaceNavItem,
} from "@/components/shared/module-workspace-shell";
import {
  PharmacyWorkspaceProvider,
  usePharmacy,
} from "@/features/pharmacy/hooks/use-pharmacy";
import { PHARMACY_STORES_LIST } from "@/features/pharmacy/services/pharmacy.service";
import type {
  PharmacyPurchaseSubTab,
  PharmacyReturnsSubTab,
  PharmacyScreenId,
  PharmacyStockSubTab,
  PharmacyTodaySubTab,
} from "@/features/pharmacy/types/pharmacy.types";
import type { PharmacyRxQueueItem, PharmacyStore } from "@/types/hms.types";
import { PharmacyDashboardTab } from "../dashboard/pharmacy-dashboard-tab";
import { DispenseRxModal } from "../form/dispense-rx-modal";
import { NewSalePos } from "../form/new-sale-pos";
import { PurchaseTab } from "../list/purchase-tab";
import { ReturnsTab } from "../list/returns-tab";
import { StockTab } from "../list/stock-tab";
import { TodayPharmacyTab } from "../list/today-pharmacy-tab";
import { PharmacyReportsTab } from "../reports/pharmacy-reports-tab";
import { PharmacySetupTab } from "../setup/pharmacy-setup-tab";

const PHARMACY_NAV: WorkspaceNavItem<PharmacyScreenId>[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "new-sale", label: "New sale", icon: ShoppingCart },
  { id: "returns", label: "Returns", icon: RefreshCcw },
  { id: "purchase", label: "Purchase", icon: Truck },
  { id: "stock", label: "Stock", icon: Package },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "setup", label: "Setup", icon: SlidersHorizontal },
];

const SCREEN_TITLES: Record<PharmacyScreenId, string> = {
  dashboard: "Dashboard",
  today: "Today",
  "new-sale": "New sale",
  returns: "Returns",
  purchase: "Purchase",
  stock: "Stock",
  reports: "Reports",
  setup: "Setup",
};

function PharmacyWorkspaceContent() {
  const { activeStore, setActiveStore } = usePharmacy();
  const [screen, setScreen] = useState<PharmacyScreenId>("dashboard");
  const [todaySubTab, setTodaySubTab] =
    useState<PharmacyTodaySubTab>("rx-queue");
  const [returnsSubTab, setReturnsSubTab] =
    useState<PharmacyReturnsSubTab>("sale-return");
  const [purchaseSubTab, setPurchaseSubTab] =
    useState<PharmacyPurchaseSubTab>("purchase-entry");
  const [stockSubTab, setStockSubTab] =
    useState<PharmacyStockSubTab>("stock-list");
  const [dispenseTarget, setDispenseTarget] =
    useState<PharmacyRxQueueItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleJump = (
    nextScreen: PharmacyScreenId,
    opts?: {
      todayTab?: PharmacyTodaySubTab;
      returnsTab?: PharmacyReturnsSubTab;
      purchaseTab?: PharmacyPurchaseSubTab;
      stockTab?: PharmacyStockSubTab;
    }
  ) => {
    setScreen(nextScreen);
    if (opts?.todayTab) setTodaySubTab(opts.todayTab);
    if (opts?.returnsTab) setReturnsSubTab(opts.returnsTab);
    if (opts?.purchaseTab) setPurchaseSubTab(opts.purchaseTab);
    if (opts?.stockTab) setStockSubTab(opts.stockTab);
  };

  return (
    <ModuleWorkspaceShell
      moduleTitle="Pharmacy"
      breadcrumbModule="Pharmacy"
      screenTitle={SCREEN_TITLES[screen]}
      breadcrumbScreen={screen === "dashboard" ? "Overview" : SCREEN_TITLES[screen]}
      brandIcon={<Pill className="h-5 w-5" />}
      navItems={PHARMACY_NAV}
      activeScreen={screen}
      onSelectScreen={setScreen}
      autoCollapseOnScreens={["new-sale"]}
      topActions={
        <>
          <button
            type="button"
            onClick={() => handleJump("new-sale")}
            className="hidden h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)] sm:flex"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New sale</span>
          </button>
          <button
            type="button"
            onClick={() =>
              handleJump("purchase", { purchaseTab: "purchase-entry" })
            }
            className="hidden h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)] sm:flex"
          >
            <Truck className="h-3.5 w-3.5" />
            <span>Purchase</span>
          </button>
          <label className="flex h-9 items-center gap-1.5 rounded-full bg-[#e4f5eb] px-3 text-xs font-semibold text-[#136c45] shadow-2xs">
            <Store className="h-3.5 w-3.5 shrink-0" />
            <select
              value={activeStore}
              onChange={(e) =>
                setActiveStore(e.target.value as PharmacyStore | "All")
              }
              aria-label="Active pharmacy store"
              className="bg-transparent pr-1 text-xs font-semibold outline-none"
            >
              <option value="All">All stores</option>
              {PHARMACY_STORES_LIST.map((store) => (
                <option key={store} value={store}>
                  {store}
                </option>
              ))}
            </select>
          </label>
        </>
      }
    >
      {screen === "dashboard" ? (
        <PharmacyDashboardTab
          onJump={handleJump}
          onSelectRx={(rx) => setDispenseTarget(rx)}
        />
      ) : screen === "today" ? (
        <TodayPharmacyTab
          subTab={todaySubTab}
          onChangeSubTab={setTodaySubTab}
          onOpenNewSale={() => handleJump("new-sale")}
          onOpenStock={() => handleJump("stock", { stockTab: "stock-list" })}
          onDispense={setDispenseTarget}
          onToast={showToast}
        />
      ) : screen === "new-sale" ? (
        <NewSalePos
          onToast={showToast}
          onOpenShortBook={() =>
            handleJump("purchase", { purchaseTab: "short-book" })
          }
          onOpenBills={() => handleJump("today", { todayTab: "today-bills" })}
        />
      ) : screen === "returns" ? (
        <ReturnsTab
          subTab={returnsSubTab}
          onChangeSubTab={setReturnsSubTab}
          onToast={showToast}
        />
      ) : screen === "purchase" ? (
        <PurchaseTab
          subTab={purchaseSubTab}
          onChangeSubTab={setPurchaseSubTab}
          onToast={showToast}
        />
      ) : screen === "stock" ? (
        <StockTab
          subTab={stockSubTab}
          onChangeSubTab={setStockSubTab}
          onOpenPurchase={() =>
            handleJump("purchase", { purchaseTab: "purchase-entry" })
          }
          onToast={showToast}
        />
      ) : screen === "reports" ? (
        <PharmacyReportsTab
          onJumpDashboard={() => handleJump("dashboard")}
          onToast={showToast}
        />
      ) : (
        <PharmacySetupTab onJump={handleJump} onToast={showToast} />
      )}

      {dispenseTarget && (
        <DispenseRxModal
          rx={dispenseTarget}
          onClose={() => setDispenseTarget(null)}
          onDispensed={(billNo, ptName) =>
            showToast(
              `Dispensed medicines for ${ptName}${billNo ? ` (${billNo})` : ""}`
            )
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

export function PharmacyModule() {
  return (
    <PharmacyWorkspaceProvider>
      <PharmacyWorkspaceContent />
    </PharmacyWorkspaceProvider>
  );
}
