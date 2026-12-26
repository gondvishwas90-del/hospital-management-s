"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Package,
  Pill,
  RefreshCcw,
  Send,
  ShoppingCart,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import type { PharmacyTabId } from "@/features/pharmacy/types/pharmacy.types";
import type { PharmacyRxQueueItem } from "@/types/hms.types";
import { DispenseRxModal } from "../form/dispense-rx-modal";
import { CounterAndReturnsTab } from "../list/counter-sale-tab";
import { RxQueueTab } from "../list/rx-queue-tab";
import { StockBatchesTab } from "../list/stock-batches-tab";
import { PharmacyIndentsTab } from "../list/ward-indents-tab";

export function PharmacyModule() {
  const [activeTab, setActiveTab] = useState<PharmacyTabId>("rx-queue");
  const [dispenseTarget, setDispenseTarget] = useState<PharmacyRxQueueItem | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const tabTitles: Record<PharmacyTabId, string> = {
    "rx-queue": "Pending Rx",
    "ward-indents": "Ward Indents",
    "counter-sale": "Counter Sale",
    stock: "Stock & Batches",
    returns: "Returns",
  };

  return (
    <HmsShell
      pageTitle="Medical / Pharmacy"
      breadcrumbTrail={`Medical / Pharmacy / ${tabTitles[activeTab]}`}
      activeNav="pharmacy"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <SegmentedTabs
          id="hms-pharmacy-tabs"
          label="Pharmacy workspace tabs"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { id: "rx-queue", label: "Pending Rx", icon: <Pill className="h-3.5 w-3.5" /> },
            { id: "ward-indents", label: "Ward Indents", icon: <Send className="h-3.5 w-3.5" /> },
            { id: "counter-sale", label: "Counter Sale", icon: <ShoppingCart className="h-3.5 w-3.5" /> },
            { id: "stock", label: "Stock & Batches", icon: <Package className="h-3.5 w-3.5" /> },
            { id: "returns", label: "Returns", icon: <RefreshCcw className="h-3.5 w-3.5" /> },
          ]}
        />

        {activeTab === "rx-queue" ? (
          <RxQueueTab
            onDispense={setDispenseTarget}
            onOpenStock={() => setActiveTab("stock")}
          />
        ) : activeTab === "ward-indents" ? (
          <PharmacyIndentsTab onToast={showToast} />
        ) : activeTab === "stock" ? (
          <StockBatchesTab onToast={showToast} />
        ) : (
          <CounterAndReturnsTab mode={activeTab} onToast={showToast} />
        )}
      </div>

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
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)] lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </HmsShell>
  );
}
