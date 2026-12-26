"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, IndianRupee, Receipt, Wallet } from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/features/billing/hooks/use-billing";
import { DISPLAY_FULL_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { AccountReceiptRecord, PatientBillRecord } from "@/types/hms.types";

export function TodayTab({
  onOpenNewBill,
  onToast,
}: {
  onOpenNewBill: () => void;
  onToast: (msg: string) => void;
}) {
  const { config, bills, receipts, recordPatientReceipt } = useBilling();
  const [view, setView] = useState<"bills" | "receipts">("bills");

  const todayBills = useMemo(
    () => bills.filter((b) => b.date === TODAY_ISO && b.status !== "Draft"),
    [bills]
  );
  const todayReceipts = useMemo(
    () => receipts.filter((r) => r.date === TODAY_ISO),
    [receipts]
  );

  const billedSum = todayBills.reduce((s, b) => s + b.netPayable, 0);
  const collectedSum = todayReceipts.reduce((s, r) => s + r.amount, 0);
  const dueSum = todayBills.reduce(
    (s, b) => s + Math.max(0, b.netPayable - b.amountReceived),
    0
  );

  const money = (n: number) => formatMoney(n, config.currencySymbol);

  const metricItems: MetricStripItem[] = [
    {
      id: "billed",
      label: "Billed today",
      value: money(billedSum),
      icon: <Receipt className="h-4 w-4" />,
      active: view === "bills",
      onClick: () => setView("bills"),
    },
    {
      id: "collected",
      label: "Collected today",
      value: money(collectedSum),
      icon: <IndianRupee className="h-4 w-4 text-[var(--fy-text)]" />,
      active: view === "receipts",
      onClick: () => setView("receipts"),
    },
    {
      id: "due",
      label: "Pending due today",
      value: money(dueSum),
      icon: <Wallet className="h-4 w-4 text-[var(--fy-amber)]" />,
      onClick: () => setView("bills"),
    },
    {
      id: "count",
      label: "Receipts issued",
      value: todayReceipts.length,
      icon: <CalendarDays className="h-4 w-4" />,
      onClick: () => setView("receipts"),
    },
  ];

  const billColumns: AppTableColumn<PatientBillRecord>[] = [
    {
      key: "no",
      header: "Bill No.",
      render: (b) => <span className="font-bold text-foreground">{b.billNumber}</span>,
    },
    {
      key: "patient",
      header: "Patient",
      render: (b) => (
        <div>
          <div className="font-semibold text-foreground">{b.patientName}</div>
          <div className="text-[11px] text-muted-foreground">{b.uhid}</div>
        </div>
      ),
    },
    {
      key: "net",
      header: "Net Payable",
      render: (b) => money(b.netPayable),
    },
    {
      key: "paid",
      header: "Paid",
      render: (b) => money(b.amountReceived),
    },
    {
      key: "status",
      header: "Status",
      render: (b) => (
        <StatusBadge
          label={b.status}
          tone={b.status === "Paid" ? "green" : b.status === "Partial" ? "amber" : "red"}
        />
      ),
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      render: (b) => {
        const due = Math.max(0, b.netPayable - b.amountReceived);
        return due > 0 ? (
          <Button
            size="sm"
            onClick={() => {
              recordPatientReceipt({
                patientId: b.patientId,
                amount: due,
                mode: "Cash",
                forCategory: b.items[0]?.category ?? "Consultation",
                narration: `Settled ${b.billNumber}`,
              });
              onToast(`Collected ${money(due)} against ${b.billNumber}`);
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Collect {money(due)}</span>
          </Button>
        ) : (
          <span className="text-muted-foreground">Settled</span>
        );
      },
    },
  ];

  const receiptColumns: AppTableColumn<AccountReceiptRecord>[] = [
    {
      key: "no",
      header: "Receipt",
      render: (r) => <span className="font-bold text-foreground">{r.receiptNumber}</span>,
    },
    { key: "source", header: "From", render: (r) => r.sourceLabel },
    { key: "for", header: "For", render: (r) => r.forCategory },
    { key: "mode", header: "Mode", render: (r) => r.mode },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      render: (r) => <span className="font-bold text-[var(--fy-text)]">{money(r.amount)}</span>,
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title="Today — Day Book"
        subtitle={DISPLAY_FULL_DATE}
        actions={<Button onClick={onOpenNewBill}>New bill</Button>}
      />

      <MetricStrip items={metricItems} />

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("bills")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              view === "bills" ? "fy-primary text-[#f2f8f4]" : "bg-muted text-muted-foreground"
            }`}
          >
            Today&apos;s bills ({todayBills.length})
          </button>
          <button
            type="button"
            onClick={() => setView("receipts")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              view === "receipts" ? "fy-primary text-[#f2f8f4]" : "bg-muted text-muted-foreground"
            }`}
          >
            Today&apos;s receipts ({todayReceipts.length})
          </button>
        </div>

        {view === "bills" ? (
          <AppTable
            data={todayBills}
            columns={billColumns}
            rowKey={(b) => b.id}
            minWidthClass="min-w-[640px]"
            emptyMessage="No bills created today yet."
          />
        ) : (
          <AppTable
            data={todayReceipts}
            columns={receiptColumns}
            rowKey={(r) => r.id}
            minWidthClass="min-w-[560px]"
            emptyMessage="No receipts recorded today yet."
          />
        )}
      </div>
    </div>
  );
}
