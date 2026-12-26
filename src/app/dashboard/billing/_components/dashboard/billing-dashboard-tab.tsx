"use client";

import React, { useMemo } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  ChevronRight,
  CreditCard,
  FilePlus2,
  Landmark,
  Package,
  Receipt,
  RefreshCcw,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { useBilling } from "@/features/billing/hooks/use-billing";
import { computeAccountsDashboardMetrics } from "@/features/billing/services/billing.service";
import type { BillingScreenId, MoneyInOutTab } from "@/features/billing/types/billing.types";
import { INITIAL_ACCOUNTS_LEDGER } from "@/lib/data/hms-seed";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";

export function BillingDashboardTab({
  onJump,
}: {
  onJump: (screen: BillingScreenId, subTab?: MoneyInOutTab) => void;
}) {
  const {
    config,
    bills,
    receipts,
    encounters,
    patients,
    suppliers,
    expenses,
    cashInHand,
    bankBalance,
  } = useBilling();

  const metrics = useMemo(
    () =>
      computeAccountsDashboardMetrics({
        bills,
        receipts,
        encounters,
        patients,
        suppliers,
        expenses,
        todayIso: TODAY_ISO,
      }),
    [bills, encounters, expenses, patients, receipts, suppliers]
  );

  const money = (n: number) => formatMoney(Math.round(n * 100) / 100, config.currencySymbol);
  const maxBar = Math.max(700, ...metrics.daySeries.map((d) => d.billed));

  const balanceCards: Array<{
    label: string;
    value: string;
    sub?: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      label: "Cash in hand",
      value: `${money(cashInHand)} Cr`,
      icon: Wallet,
      onClick: () => onJump("money-inout", "receipt"),
    },
    {
      label: "Bank balance",
      value: `${money(bankBalance)} Cr`,
      icon: Landmark,
      onClick: () => onJump("money-inout", "advanced"),
    },
    {
      label: "Receivable (patients)",
      value: money(metrics.totalDueFromPatients),
      icon: Users,
      onClick: () => onJump("outstanding"),
    },
    {
      label: "Advances held",
      value: money(INITIAL_ACCOUNTS_LEDGER.advancesHeld),
      icon: CreditCard,
      onClick: () => onJump("ipd-billing"),
    },
    {
      label: "Payable (suppliers)",
      value: money(metrics.totalPayableSuppliers),
      icon: ShoppingCart,
      onClick: () => onJump("money-inout", "payment"),
    },
    {
      label: "Stock value (at cost)",
      value: money(INITIAL_ACCOUNTS_LEDGER.stockValueAtCost),
      icon: Package,
      onClick: () => onJump("sales-purchase"),
    },
    {
      label: "GST payable this month",
      value: `${money(INITIAL_ACCOUNTS_LEDGER.gstCredit)} credit`,
      sub: "Output GST less input credit",
      icon: TrendingUp,
      onClick: () => onJump("reports"),
    },
    {
      label: "Refunds to approve",
      value: String(INITIAL_ACCOUNTS_LEDGER.refundsToApprove),
      icon: RefreshCcw,
      onClick: () => onJump("money-inout", "receipt"),
    },
  ];

  const quickActions: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    { label: "New bill", icon: FilePlus2, onClick: () => onJump("new-bill") },
    { label: "Sale", icon: ShoppingCart, onClick: () => onJump("sales-purchase") },
    { label: "Receipt", icon: Receipt, onClick: () => onJump("money-inout", "receipt") },
    { label: "Payment", icon: CreditCard, onClick: () => onJump("money-inout", "payment") },
    { label: "Expense", icon: Wallet, onClick: () => onJump("money-inout", "expense") },
    { label: "Purchase", icon: Package, onClick: () => onJump("sales-purchase") },
    { label: "Contra", icon: ArrowLeftRight, onClick: () => onJump("money-inout", "advanced") },
    { label: "Journal", icon: BookOpen, onClick: () => onJump("money-inout", "advanced") },
    { label: "Transfer", icon: RefreshCcw, onClick: () => onJump("ipd-billing") },
    { label: "Reports", icon: BarChart3, onClick: () => onJump("reports") },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title="Accounts summary"
        subtitle="Money in, money out, what is owed and what is in stock."
      />

      {/* Hero Today Banner */}
      <div className="fy-hero relative overflow-hidden rounded-[22px] p-5 text-white">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#b9e6cb]">
          Today, {DISPLAY_DATE}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Billed today", value: money(metrics.billedToday) },
            { label: "Collected today", value: money(metrics.collectedToday) },
            { label: "Due from patients", value: money(metrics.totalDueFromPatients) },
            { label: "Income this month", value: money(metrics.incomeThisMonth) },
            { label: "Profit this month", value: money(metrics.profitThisMonth) },
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-xs"
            >
              <div className="text-[11px] text-white/80">{tile.label}</div>
              <div className="mt-1 text-lg font-bold leading-tight">{tile.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 8 Clickable Balance KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {balanceCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="fy-focus flex items-center justify-between gap-3 rounded-[20px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11.5px] font-medium text-muted-foreground">
                    {card.label}
                  </div>
                  <div className="truncate text-base font-bold text-foreground">
                    {card.value}
                  </div>
                  {card.sub && (
                    <div className="truncate text-[10.5px] text-muted-foreground">
                      {card.sub}
                    </div>
                  )}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          );
        })}
      </div>

      {/* Middle Row: Last 7 days & Quick actions */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
          <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
            Last 7 days
          </h3>
          <p className="text-xs text-muted-foreground">
            Billed each day (bars). Collection shown below each day.
          </p>

          <div className="mt-6 grid h-44 grid-cols-7 items-end gap-3">
            {metrics.daySeries.map((d) => {
              const pct =
                d.billed > 0
                  ? Math.max(22, Math.round((d.billed / maxBar) * 100))
                  : 12;
              return (
                <div key={d.day} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-semibold text-foreground">
                    {d.billed > 0 ? d.billed : ""}
                  </span>
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full max-w-[38px] rounded-full transition-all ${
                      d.billed > 0 ? "bg-[var(--fy-700)]" : "fy-hatch"
                    }`}
                  />
                  <div className="text-center">
                    <div className="text-xs font-semibold text-foreground">{d.day}</div>
                    <div className="text-[10.5px] font-semibold text-[var(--fy-text)]">
                      {money(d.collected)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
          <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
            Quick actions
          </h3>
          <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-5 xl:grid-cols-3">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={act.onClick}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-muted px-2 py-3 text-center text-[11.5px] font-semibold text-foreground transition hover:bg-[var(--fy-soft)] hover:text-[var(--fy-text)]"
                >
                  <Icon className="h-4 w-4 text-[var(--fy-mark)]" />
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom 3 Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Highest Patient Dues */}
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Highest patient dues</h3>
            <button
              type="button"
              onClick={() => onJump("outstanding")}
              className="text-xs font-semibold text-[var(--fy-text)] hover:underline"
            >
              All customers
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/70 text-xs">
            {metrics.patientDuesList.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-semibold text-foreground">{p.fullName}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {p.uhid} · {p.mobile}
                  </div>
                </div>
                <span className="font-bold text-[var(--fy-amber)]">
                  {money(p.balanceDue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Payable to Suppliers */}
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Payable to suppliers</h3>
            <button
              type="button"
              onClick={() => onJump("money-inout", "payment")}
              className="text-xs font-semibold text-[var(--fy-text)] hover:underline"
            >
              Pay
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/70 text-xs">
            {suppliers.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-semibold text-foreground">{s.name}</div>
                  <div className="text-[11px] text-muted-foreground">{s.category}</div>
                </div>
                <span className="font-bold text-[var(--fy-rose)]">
                  {money(s.payableAmount)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Entries */}
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Recent entries</h3>
            <button
              type="button"
              onClick={() => onJump("today")}
              className="text-xs font-semibold text-[var(--fy-text)] hover:underline"
            >
              Day book
            </button>
          </div>
          <div className="mt-3 divide-y divide-border/70 text-xs">
            {receipts.slice(0, 5).map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2.5">
                <div className="min-w-0 pr-2">
                  <div className="truncate font-semibold text-foreground">
                    Receipt · {r.receiptNumber}
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {r.date} · {r.sourceLabel}
                  </div>
                </div>
                <span className="shrink-0 font-bold text-[var(--fy-text)]">
                  {money(r.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
