"use client";

import React, { useMemo } from "react";
import {
  BedDouble,
  ChevronRight,
  PauseCircle,
  Pill,
  Receipt,
  ShoppingCart,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import type { PharmacyTodaySubTab } from "@/features/pharmacy/types/pharmacy.types";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { PharmacyRxQueueItem } from "@/types/hms.types";
import { RxQueueTab } from "./rx-queue-tab";
import { PharmacyIndentsTab } from "./ward-indents-tab";

export function TodayPharmacyTab({
  subTab,
  onChangeSubTab,
  onOpenNewSale,
  onOpenStock,
  onDispense,
  onToast,
}: {
  subTab: PharmacyTodaySubTab;
  onChangeSubTab: (tab: PharmacyTodaySubTab) => void;
  onOpenNewSale: () => void;
  onOpenStock: () => void;
  onDispense: (rx: PharmacyRxQueueItem) => void;
  onToast: (msg: string) => void;
}) {
  const { config, bills, heldBills } = usePharmacy();
  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const todayBills = useMemo(
    () =>
      bills.filter(
        (b) =>
          b.date === TODAY_ISO &&
          b.status !== "Draft" &&
          b.items.some((i) => i.category === "Pharmacy")
      ),
    [bills]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "rx-queue" as const, label: "Rx queue", icon: Pill },
            { id: "ward-indents" as const, label: "IPD indents", icon: BedDouble },
            {
              id: "today-bills" as const,
              label: `Today's bills (${todayBills.length})`,
              icon: Receipt,
            },
            {
              id: "held" as const,
              label: `Held bills (${heldBills.length})`,
              icon: PauseCircle,
            },
          ].map((pill) => {
            const Icon = pill.icon;
            const active = subTab === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onChangeSubTab(pill.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[var(--fy-soft)] text-[var(--fy-text)] ring-1 ring-[var(--fy-400)]"
                    : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>

        <Button type="button" onClick={onOpenNewSale} className="gap-2 rounded-xl">
          <ShoppingCart className="h-4 w-4" />
          <span>New sale</span>
        </Button>
      </div>

      {subTab === "rx-queue" ? (
        <RxQueueTab onDispense={onDispense} onOpenStock={onOpenStock} />
      ) : subTab === "ward-indents" ? (
        <PharmacyIndentsTab onToast={onToast} />
      ) : subTab === "today-bills" ? (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <h2 className="text-base font-bold text-foreground">
            Today&apos;s pharmacy bills
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Counter bills and dispensed prescriptions logged today.
          </p>
          <div className="mt-4 divide-y divide-border/70">
            {todayBills.map((bill) => (
              <div
                key={bill.id}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">
                      {bill.billNumber}
                    </span>
                    <StatusBadge
                      label={bill.status}
                      tone={bill.status === "Paid" ? "green" : "amber"}
                    />
                  </div>
                  <div className="mt-0.5 text-muted-foreground">
                    {bill.patientName} &middot; {bill.items.length} item(s) &middot;{" "}
                    {bill.paymentMode ?? "Cash"}
                  </div>
                </div>
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <span>{money(bill.netPayable)}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            ))}
            {todayBills.length === 0 && (
              <EmptyState
                icon={<Receipt className="h-8 w-8 opacity-40" />}
                message="No pharmacy bills created today yet."
              />
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <h2 className="text-base font-bold text-foreground">Held bills</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Carts parked with F4 at the counter — click New sale (F5) to recall.
          </p>
          <div className="mt-4 divide-y divide-border/70">
            {heldBills.map((hb) => (
              <div
                key={hb.id}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-foreground">{hb.label}</div>
                  <div className="text-muted-foreground">
                    {hb.patientName} &middot; Held at {hb.time}
                  </div>
                </div>
                <Button type="button" size="sm" onClick={onOpenNewSale}>
                  Open POS
                </Button>
              </div>
            ))}
            {heldBills.length === 0 && (
              <EmptyState
                icon={<PauseCircle className="h-8 w-8 opacity-40" />}
                message="No bills are currently held."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
