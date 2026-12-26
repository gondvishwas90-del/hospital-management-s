"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { BillingScreenId, MoneyInOutTab } from "@/features/billing/types/billing.types";
import { BillingDashboardTab } from "../dashboard/billing-dashboard-tab";
import { MoneyInOutTabView } from "../form/money-inout-tab";
import { NewBillTab } from "../form/new-bill-tab";
import { MoreBillingViews } from "../list/bills-views";
import { SalesPurchaseStockViews } from "../list/sales-purchase-views";
import { TodayTab } from "../list/today-tab";
import { BillingReportsTab } from "../reports/billing-reports-tab";
import { BillingSetupTab } from "../setup/billing-setup-tab";
import { BillingShell } from "./billing-shell";

export function BillingModule() {
  const [screen, setScreen] = useState<BillingScreenId>("dashboard");
  const [moneyTab, setMoneyTab] = useState<MoneyInOutTab>("receipt");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleJump = (nextScreen: BillingScreenId, subTab?: MoneyInOutTab) => {
    setScreen(nextScreen);
    if (subTab) setMoneyTab(subTab);
  };

  return (
    <BillingShell
      activeScreen={screen}
      onSelectScreen={setScreen}
      onQuickJump={handleJump}
    >
      {screen === "dashboard" ? (
        <BillingDashboardTab onJump={handleJump} />
      ) : screen === "today" ? (
        <TodayTab
          onOpenNewBill={() => setScreen("new-bill")}
          onToast={showToast}
        />
      ) : screen === "new-bill" ? (
        <NewBillTab onToast={showToast} />
      ) : screen === "money-inout" ? (
        <MoneyInOutTabView
          activeTab={moneyTab}
          onChangeTab={setMoneyTab}
          onToast={showToast}
        />
      ) : screen === "reports" ? (
        <BillingReportsTab />
      ) : screen === "setup" ? (
        <BillingSetupTab onToast={showToast} />
      ) : screen === "all-bills" ||
        screen === "ipd-billing" ||
        screen === "outstanding" ? (
        <MoreBillingViews
          screen={screen}
          onOpenNewBill={() => setScreen("new-bill")}
          onToast={showToast}
        />
      ) : (
        <SalesPurchaseStockViews
          screen={screen}
          onSelectScreen={setScreen}
          onToast={showToast}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </BillingShell>
  );
}
