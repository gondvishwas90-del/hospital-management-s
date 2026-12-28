"use client";

import React, { useMemo } from "react";
import {
  AlertTriangle,
  Banknote,
  BedDouble,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  Clock,
  Package,
  PauseCircle,
  Receipt,
  RefreshCcw,
  ShieldAlert,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { computePharmacyDashboardSummary } from "@/features/pharmacy/services/pharmacy.service";
import type {
  PharmacyPurchaseSubTab,
  PharmacyScreenId,
  PharmacyStockSubTab,
  PharmacyTodaySubTab,
} from "@/features/pharmacy/types/pharmacy.types";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { PharmacyRxQueueItem } from "@/types/hms.types";

export function PharmacyDashboardTab({
  onJump,
  onSelectRx,
}: {
  onJump: (
    screen: PharmacyScreenId,
    opts?: {
      todayTab?: PharmacyTodaySubTab;
      purchaseTab?: PharmacyPurchaseSubTab;
      stockTab?: PharmacyStockSubTab;
    }
  ) => void;
  onSelectRx: (rx: PharmacyRxQueueItem) => void;
}) {
  const {
    config,
    bills,
    pharmacyRxQueue,
    wardPatients,
    pharmacyInventory,
    suppliers,
    heldBills,
    purchaseOrders,
    shortBook,
    activeStore,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const summary = useMemo(
    () =>
      computePharmacyDashboardSummary({
        todayIso: TODAY_ISO,
        bills,
        rxQueue: pharmacyRxQueue,
        wardPatients,
        inventory: pharmacyInventory,
        suppliers,
        heldCount: heldBills.length,
        shortBookCount: shortBook.length,
        pendingPoCount: purchaseOrders.filter(
          (po) => po.status !== "Received" && po.status !== "Closed" && po.status !== "Cancelled"
        ).length,
        storeFilter: activeStore,
      }),
    [
      activeStore,
      bills,
      heldBills.length,
      pharmacyInventory,
      pharmacyRxQueue,
      purchaseOrders,
      shortBook.length,
      suppliers,
      wardPatients,
    ]
  );

  // Last 7 days bar values from pharmacy bills
  const last7Days = useMemo(() => {
    const days: Array<{ label: string; amount: number; count: number; isToday: boolean }> = [];
    const base = new Date(`${TODAY_ISO}T12:00:00`);
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const matching = summary.pharmacyBills.filter((b) => b.date === iso);
      days.push({
        label: dayNames[d.getDay()],
        amount: matching.reduce((s, b) => s + b.netPayable, 0),
        count: matching.length,
        isToday: i === 0,
      });
    }
    return days;
  }, [summary.pharmacyBills]);

  const maxDayAmount = Math.max(1, ...last7Days.map((d) => d.amount));

  return (
    <div className="space-y-5">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-foreground">
            Pharmacy summary
          </h1>
          <p className="text-xs text-muted-foreground">
            Today at the counter, what is waiting and what needs ordering.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => onJump("new-sale")}
          className="gap-2 rounded-xl"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>New sale (F2)</span>
        </Button>
      </div>

      {/* Hero summary banner */}
      <div className="fy-hero relative overflow-hidden rounded-[20px] p-5">
        <div className="relative z-10 space-y-4">
          <div className="text-xs font-medium text-[#b9e6cb]">
            Today, {DISPLAY_DATE} &middot; {activeStore === "All" ? "All stores" : activeStore}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "today-bills" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <Banknote className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Sales today</div>
                <div className="text-lg font-bold text-white">
                  {money(summary.salesToday)}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "today-bills" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <Receipt className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Bills today</div>
                <div className="text-lg font-bold text-white">
                  {summary.billsTodayCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "rx-queue" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <ClipboardList className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Prescriptions waiting</div>
                <div className="text-lg font-bold text-white">
                  {summary.rxWaitingCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "held" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <PauseCircle className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Held bills</div>
                <div className="text-lg font-bold text-white">
                  {summary.heldCount}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "ward-indents" })}
              className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left transition hover:bg-white/14"
            >
              <BedDouble className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">IPD indents waiting</div>
                <div className="text-lg font-bold text-white">
                  {summary.indentsWaitingCount}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-left">
              <TrendingUp className="h-5 w-5 shrink-0 text-[#b9e6cb]" />
              <div>
                <div className="text-[11px] text-[#b9e6cb]">Margin today</div>
                <div className="text-lg font-bold text-white">
                  {money(summary.marginToday)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 operational KPI cards (2 rows x 3 cols) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            label: "Low stock",
            value: String(summary.lowStockCount),
            sub: "At or below reorder level",
            icon: <AlertTriangle className="h-4 w-4 text-[var(--fy-amber)]" />,
            boxBg: "bg-[var(--fy-amber-bg)]",
            onClick: () => onJump("stock", { stockTab: "reorder" }),
          },
          {
            label: "Expiring in 90 days",
            value: `${summary.nearExpiryCount} batches`,
            sub: "Check near-expiry list",
            icon: <Clock className="h-4 w-4 text-[var(--fy-amber)]" />,
            boxBg: "bg-[var(--fy-amber-bg)]",
            onClick: () => onJump("stock", { stockTab: "batch-expiry" }),
          },
          {
            label: "Expired stock",
            value: `${summary.expiredCount} batches`,
            sub: "Write off or return to supplier",
            icon: <CalendarClock className="h-4 w-4 text-[var(--fy-rose)]" />,
            boxBg: "bg-[var(--fy-rose-bg)]",
            onClick: () => onJump("stock", { stockTab: "batch-expiry" }),
          },
          {
            label: "Stock value (at cost)",
            value: money(summary.totalValuation),
            sub: activeStore === "All" ? "All stores" : activeStore,
            icon: <Package className="h-4 w-4 text-[#2f55c9]" />,
            boxBg: "bg-[#e8eefd]",
            onClick: () => onJump("stock", { stockTab: "stock-list" }),
          },
          {
            label: "Supplier dues",
            value: money(summary.totalSupplierDues),
            sub: `${suppliers.length} suppliers`,
            icon: <Truck className="h-4 w-4 text-[#7a4bc9]" />,
            boxBg: "bg-[#f0e9fc]",
            onClick: () => onJump("purchase", { purchaseTab: "supplier-dues" }),
          },
          {
            label: "Schedule H1 sales today",
            value: String(
              summary.pharmacyBills.filter((b) => b.date === TODAY_ISO).length > 0
                ? 1
                : 0
            ),
            sub: "Bills with H1 / X medicines",
            icon: <ShieldAlert className="h-4 w-4 text-[#a6457a]" />,
            boxBg: "bg-[#fbe9f2]",
            onClick: () => onJump("reports"),
          },
        ].map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={tile.onClick}
            className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tile.boxBg}`}
              >
                {tile.icon}
              </div>
              <div>
                <div className="text-xs font-medium text-muted-foreground">
                  {tile.label}
                </div>
                <div className="mt-0.5 text-xl font-bold text-foreground">
                  {tile.value}
                </div>
                <div className="text-[11px] text-muted-foreground">{tile.sub}</div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
      </div>

      {/* Purchasing 4-card strip */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-bold text-foreground">Purchasing</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Short book",
              value: `${summary.shortBookCount} items`,
              sub: "To order",
              icon: <ClipboardList className="h-4 w-4 text-[#2f55c9]" />,
              bg: "bg-[#e8eefd]",
              tab: "short-book" as PharmacyPurchaseSubTab,
            },
            {
              title: "Purchase orders pending",
              value: String(summary.pendingPoCount),
              sub: "Draft, sent or partly received",
              icon: <Package className="h-4 w-4 text-[var(--fy-text)]" />,
              bg: "bg-[var(--fy-soft)]",
              tab: "purchase-orders" as PharmacyPurchaseSubTab,
            },
            {
              title: "Supplier dues overdue",
              value: money(summary.overdueSupplierDues),
              sub:
                summary.overdueSupplierDues > 0
                  ? "Action needed"
                  : "Nothing past credit days",
              icon: <Wallet className="h-4 w-4 text-[var(--fy-rose)]" />,
              bg: "bg-[var(--fy-rose-bg)]",
              tab: "supplier-dues" as PharmacyPurchaseSubTab,
            },
            {
              title: "Near-expiry to return",
              value: `${summary.nearExpiryCount} batches`,
              sub: "Within 3 months",
              icon: <RefreshCcw className="h-4 w-4 text-[var(--fy-amber)]" />,
              bg: "bg-[var(--fy-amber-bg)]",
              tab: "expiry-returns" as PharmacyPurchaseSubTab,
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onJump("purchase", { purchaseTab: card.tab })}
              className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bg}`}
                >
                  {card.icon}
                </div>
                <div>
                  <div className="text-[11.5px] text-muted-foreground">
                    {card.title}
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {card.value}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {card.sub}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column row: Last 7 days chart + Prescriptions / IPD Indents */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
          <h3 className="text-base font-bold text-foreground">Last 7 days</h3>
          <p className="text-xs text-muted-foreground">
            Pharmacy sales each day (bars), bills below.
          </p>

          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-3 border-b border-border pb-3">
            {last7Days.map((day, idx) => {
              const heightPct = day.amount > 0 ? Math.max(18, Math.round((day.amount / maxDayAmount) * 100)) : 6;
              return (
                <div key={idx} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {day.amount > 0 ? money(day.amount) : "0"}
                  </span>
                  <div className="flex w-full max-w-[34px] flex-1 items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        day.amount > 0 ? "fy-primary" : "bg-muted"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] ${
                      day.isToday
                        ? "font-bold text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 grid grid-cols-7 gap-3 text-center text-[11px] font-semibold text-[var(--fy-text)]">
            {last7Days.map((day, idx) => (
              <span key={idx}>
                {day.count} {day.count === 1 ? "bill" : "bills"}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-5">
          {/* Prescriptions waiting */}
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Prescriptions waiting
                </h3>
                <p className="text-xs text-muted-foreground">
                  Click one to bill it
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJump("today", { todayTab: "rx-queue" })}
                className="text-xs font-semibold text-[#2f55c9] hover:underline"
              >
                Rx queue
              </button>
            </div>

            <div className="mt-3 divide-y divide-border/60">
              {summary.rxWaiting.slice(0, 5).map((rx) => (
                <button
                  key={rx.id}
                  type="button"
                  onClick={() => onSelectRx(rx)}
                  className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs transition hover:bg-muted/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`h-6 w-1 rounded-full ${
                        rx.status === "Partial"
                          ? "bg-[var(--fy-amber)]"
                          : "bg-[var(--fy-600)]"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-foreground">
                        {rx.patientName}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {rx.rxNumber} &middot; {rx.doctorName} &middot; {rx.items.length} item(s)
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 font-semibold text-[var(--fy-text)]">
                    <span
                      className={
                        rx.status === "Partial"
                          ? "text-[var(--fy-amber)]"
                          : "text-[var(--fy-text)]"
                      }
                    >
                      {rx.status === "Partial" ? "Partial" : "Waiting"}
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </button>
              ))}
              {summary.rxWaiting.length === 0 && (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No prescriptions waiting.
                </p>
              )}
            </div>
          </div>

          {/* IPD indents waiting */}
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  IPD indents waiting
                </h3>
                <p className="text-xs text-muted-foreground">
                  Urgent first &middot; click one to issue it
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJump("today", { todayTab: "ward-indents" })}
                className="text-xs font-semibold text-[#2f55c9] hover:underline"
              >
                Indent queue
              </button>
            </div>

            <div className="mt-3 divide-y divide-border/60">
              {summary.indentsWaiting.slice(0, 3).map((ind) => (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => onJump("today", { todayTab: "ward-indents" })}
                  className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs transition hover:bg-muted/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-6 w-1 rounded-full bg-[var(--fy-600)]" />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-foreground">
                        {ind.patientName} &middot; {ind.ward} &middot; Bed {ind.bed}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {ind.indentNumber ?? ind.id} &middot; {ind.medicineName} &middot; {ind.by}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </button>
              ))}
              {summary.indentsWaiting.length === 0 && (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  All ward indents are issued.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-column strip: Expired & near expiry | Low stock | Recent pharmacy bills */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">
              Expired &amp; near expiry
            </h3>
            <button
              type="button"
              onClick={() => onJump("stock", { stockTab: "batch-expiry" })}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              All batches
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/60 text-xs">
            {summary.nearOrExpired.slice(0, 4).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-foreground">
                    {b.medicineName}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    Batch {b.batchNo} &middot; Exp {b.expiryDate}
                  </div>
                </div>
                <span className="shrink-0 font-semibold text-[var(--fy-rose)]">
                  {b.expiryDate <= "2026-12" ? "Expired" : "Near expiry"}
                </span>
              </div>
            ))}
            {summary.nearOrExpired.length === 0 && (
              <p className="py-4 text-center text-muted-foreground">
                No expired or near-expiry batches.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Low stock</h3>
            <button
              type="button"
              onClick={() => onJump("stock", { stockTab: "reorder" })}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              Reorder list
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/60 text-xs">
            {summary.lowStock.slice(0, 4).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-foreground">{m.name}</div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    Reorder at {m.reorderLevel}
                  </div>
                </div>
                <span className="shrink-0 font-bold text-[var(--fy-rose)]">
                  {m.stock} {m.form}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">
              Recent pharmacy bills
            </h3>
            <button
              type="button"
              onClick={() => onJump("today", { todayTab: "today-bills" })}
              className="text-xs font-semibold text-[#2f55c9] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/60 text-xs">
            {summary.pharmacyBills.slice(0, 4).map((bill) => (
              <div key={bill.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-semibold text-foreground">
                    {bill.billNumber} &middot; {bill.patientName}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {bill.date} &middot; {bill.status}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1 font-bold text-[var(--fy-text)]">
                  <span>{money(bill.netPayable)}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            ))}
            {summary.pharmacyBills.length === 0 && (
              <p className="py-4 text-center text-muted-foreground">
                No pharmacy bills generated yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
