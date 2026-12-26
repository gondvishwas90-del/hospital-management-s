"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  CheckCircle2,
  History,
  IndianRupee,
  Lock,
  Receipt,
  RefreshCcw,
  Search,
} from "lucide-react";
import { AppDrawer } from "@/components/shared/app-drawer";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/features/billing/hooks/use-billing";
import { computeIpdFinancials } from "@/features/ipd/services/ipd.service";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";

export function TodayTab({
  onOpenNewBill,
  onToast,
}: {
  onOpenNewBill: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    bills,
    receipts,
    wardPatients,
    counterClosings,
    recordPatientReceipt,
    closeCashCounter,
  } = useBilling();

  const [searchQuery, setSearchQuery] = useState("");
  const [closingOpen, setClosingOpen] = useState(false);

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const q = searchQuery.trim().toLowerCase();

  const billsToCollect = useMemo(
    () =>
      bills.filter((b) => {
        if (b.status === "Draft" || b.status === "Paid") return false;
        if (!q) return true;
        return `${b.patientName} ${b.uhid} ${b.billNumber} ${b.mobile}`
          .toLowerCase()
          .includes(q);
      }),
    [bills, q]
  );

  const ipdToSettle = useMemo(
    () =>
      wardPatients.filter((w) => {
        if (w.status !== "Active") return false;
        if (!q) return true;
        return `${w.patientName} ${w.uhid} ${w.ipdNumber} ${w.bed}`
          .toLowerCase()
          .includes(q);
      }),
    [q, wardPatients]
  );

  const todayReceipts = useMemo(
    () => receipts.filter((r) => r.date === TODAY_ISO && r.kind === "patient"),
    [receipts]
  );
  const cashSum = todayReceipts
    .filter((r) => r.mode === "Cash")
    .reduce((s, r) => s + r.amount, 0);
  const digitalSum = todayReceipts
    .filter((r) => r.mode !== "Cash")
    .reduce((s, r) => s + r.amount, 0);
  const totalCounter = cashSum + digitalSum;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={`Cash desk, ${DISPLAY_DATE}`}
        subtitle="Collections queue, IPD settlement desk, refund approvals & cashier counter"
        actions={<Button onClick={onOpenNewBill}>New bill</Button>}
      />

      {/* Search + 4 Summary Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-[260px] flex-1 items-center gap-2.5 rounded-full bg-card px-4 py-2.5 shadow-[var(--fy-shadow)]">
          <Search className="h-4 w-4 text-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a patient (name, UHID, mobile) or a bill number"
            className="w-full bg-transparent text-xs text-foreground outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-card px-3.5 py-2 shadow-2xs">
            To collect: <strong>{billsToCollect.length}</strong>
          </span>
          <span className="rounded-full bg-card px-3.5 py-2 shadow-2xs">
            IPD: <strong>{ipdToSettle.length}</strong>
          </span>
          <span className="rounded-full bg-card px-3.5 py-2 shadow-2xs">
            Refunds: <strong>0</strong>
          </span>
          <span className="rounded-full bg-[var(--fy-soft)] px-3.5 py-2 text-[var(--fy-text)]">
            I collected: <strong>{money(totalCounter)}</strong>
          </span>
        </div>
      </div>

      {/* 4-Column Cash Desk Board */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Column 1: Bills to collect */}
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Bills to collect</h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">
              {billsToCollect.length}
            </span>
          </div>

          {billsToCollect.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-7 w-7 opacity-40" />}
              message="No pending bills to collect."
            />
          ) : (
            <div className="space-y-3">
              {billsToCollect.map((b) => {
                const due = Math.max(0, b.netPayable - b.amountReceived);
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-border bg-muted/40 p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-foreground">{b.patientName}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {b.uhid} · {b.billNumber}
                        </div>
                      </div>
                      <span className="font-bold text-[var(--fy-rose)]">{money(due)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <StatusBadge label={b.status} tone="amber" />
                      <Button
                        size="sm"
                        onClick={() => {
                          recordPatientReceipt({
                            patientId: b.patientId,
                            amount: due,
                            mode: "Cash",
                            forCategory: b.items[0]?.category ?? "Consultation",
                            narration: `Cash desk ${b.billNumber}`,
                          });
                          onToast(`Collected ${money(due)} from ${b.patientName}`);
                        }}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Collect</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Column 2: IPD final bill / discharge */}
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">IPD final bill / discharge</h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">
              {ipdToSettle.length}
            </span>
          </div>

          <div className="space-y-3">
            {ipdToSettle.map((w) => {
              const bal = computeIpdFinancials(w).balance;
              return (
                <div
                  key={w.id}
                  className="rounded-2xl border border-border bg-muted/40 p-3.5 text-xs space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-foreground">{w.patientName}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {w.ipdNumber} · {w.ward} {w.bed}
                      </div>
                    </div>
                    <span className="font-bold text-foreground">{money(bal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <StatusBadge label={`Day ${w.dayNumber}`} tone="blue" />
                    <Link href="/dashboard/ipd">
                      <Button variant="secondary" size="sm">
                        <BedDouble className="h-3 w-3" />
                        <span>Settle</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 3: Refunds awaiting approval */}
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Refunds awaiting approval</h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">0</span>
          </div>
          <EmptyState
            icon={<RefreshCcw className="h-7 w-7 opacity-40" />}
            message="No refunds awaiting approval."
          />
        </div>

        {/* Column 4: My counter today */}
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">My counter today</h3>
            <button
              type="button"
              onClick={() => setClosingOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--fy-text)] hover:underline"
            >
              <History className="h-3.5 w-3.5" />
              <span>Closing history</span>
            </button>
          </div>

          <div className="space-y-2.5 rounded-2xl bg-muted p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cash</span>
              <span className="font-semibold text-foreground">{money(cashSum)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">UPI / Card / Cheque</span>
              <span className="font-semibold text-foreground">{money(digitalSum)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2.5 text-sm font-bold text-foreground">
              <span>Total · {todayReceipts.length} receipt(s)</span>
              <span className="text-[var(--fy-text)]">{money(totalCounter)}</span>
            </div>
          </div>

          <Button
            className="w-full"
            onClick={() => {
              const cls = closeCashCounter();
              onToast(`Counter closed (${money(cls.totalCollected)} verified)`);
            }}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Close counter</span>
          </Button>

          <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <IndianRupee className="h-3 w-3" />
            <span>{counterClosings.length} closing(s) logged</span>
          </div>
        </div>
      </div>

      <AppDrawer
        open={closingOpen}
        onClose={() => setClosingOpen(false)}
        title="Counter closing history"
        subtitle="Verified cashier shift handovers"
      >
        {counterClosings.length === 0 ? (
          <EmptyState
            icon={<History className="h-7 w-7 opacity-40" />}
            message="No counter closings recorded yet."
          />
        ) : (
          <div className="space-y-3 text-xs">
            {counterClosings.map((c) => (
              <div key={c.id} className="rounded-2xl border border-border p-3.5">
                <div className="flex justify-between font-bold text-foreground">
                  <span>{c.closedAt}</span>
                  <span className="text-[var(--fy-text)]">{money(c.totalCollected)}</span>
                </div>
                <div className="mt-1 text-muted-foreground">
                  {c.closedBy} · {c.receiptCount} receipt(s) · Cash {money(c.cashCollected)} · Digital{" "}
                  {money(c.digitalCollected)}
                </div>
              </div>
            ))}
          </div>
        )}
      </AppDrawer>
    </div>
  );
}
