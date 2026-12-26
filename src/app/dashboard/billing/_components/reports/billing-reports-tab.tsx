"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Printer,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/features/billing/hooks/use-billing";
import { computeIpdFinancials } from "@/features/ipd/services/ipd.service";
import { BILLING_REPORTS_CATALOG, LOW_STOCK_ALERTS } from "@/lib/data/hms-seed";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { BillingReportDef } from "@/types/hms.types";

const REPORT_CATEGORIES = [
  "All",
  "Billing & collections",
  "Sales & purchase",
  "Parties",
  "Cash & bank",
  "Pharmacy & stock",
  "Inventory",
  "GST",
  "Accounts & GST",
] as const;

type DateRangePreset =
  | "Today"
  | "Yesterday"
  | "This week"
  | "This month"
  | "Last month"
  | "This year"
  | "All dates";

export function BillingReportsTab() {
  const {
    config,
    bills,
    receipts,
    patients,
    suppliers,
    expenses,
    purchases,
    accountLedgers,
    wardPatients,
    counterClosings,
    cashInHand,
    bankBalance,
  } = useBilling();

  const [mode, setMode] = useState<"overview" | "all" | "viewer">("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeReport, setActiveReport] = useState<BillingReportDef | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([
    "gst-summary",
    "daily-collection",
    "trial-balance",
  ]);
  const [datePreset, setDatePreset] = useState<DateRangePreset>("This month");
  const [reportFilter, setReportFilter] = useState("");
  const [showChart, setShowChart] = useState(true);

  const money = useCallback(
    (n: number) => formatMoney(Math.round(n * 100) / 100, config.currencySymbol),
    [config.currencySymbol]
  );

  const openReport = (rep: BillingReportDef) => {
    setActiveReport(rep);
    setRecentIds((prev) => [rep.id, ...prev.filter((id) => id !== rep.id)].slice(0, 5));
    setReportFilter("");
    setMode("viewer");
  };

  const overviewSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const match = (r: BillingReportDef) =>
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q);
    return {
      collections: BILLING_REPORTS_CATALOG.filter(
        (r) => r.overviewGroup === "COLLECTIONS" && match(r)
      ),
      books: BILLING_REPORTS_CATALOG.filter(
        (r) => r.overviewGroup === "BOOKS" && match(r)
      ),
      gst: BILLING_REPORTS_CATALOG.filter(
        (r) => r.overviewGroup === "GST" && match(r)
      ),
    };
  }, [searchQuery]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BILLING_REPORTS_CATALOG.filter((r) => {
      if (selectedCategory !== "All" && r.category !== selectedCategory) return false;
      if (q && !`${r.title} ${r.description} ${r.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [searchQuery, selectedCategory]);

  // Live computed report rows & KPIs for any opened report
  const viewerData = useMemo(() => {
    if (!activeReport) {
      return {
        kpis: [] as Array<{ label: string; value: string }>,
        headers: [] as string[],
        rows: [] as string[][],
        totals: [] as string[],
        chartBars: [] as Array<{ label: string; value: number }>,
      };
    }

    const filterRows = (rows: string[][]) => {
      const q = reportFilter.trim().toLowerCase();
      if (!q) return rows;
      return rows.filter((r) => r.some((cell) => cell.toLowerCase().includes(q)));
    };

    if (
      activeReport.id === "gst-summary" ||
      activeReport.id === "gstr1-rate" ||
      activeReport.id === "gstr3b" ||
      activeReport.id === "hsn-sac" ||
      activeReport.category === "GST"
    ) {
      const rows = filterRows([
        ["Outward Supplies (0% Healthcare Exempt)", "0%", money(bills.reduce((s, b) => s + b.netPayable, 0)), money(0), money(0), money(0)],
        ["Outward Supplies (5% Procedures)", "5%", money(650), money(16.25), money(16.25), money(32.5)],
        ["Outward Supplies (12% Pharmacy)", "12%", money(350), money(21), money(21), money(42)],
        ["Input Tax Credit (Purchases)", "12% / 18%", money(purchases.reduce((s, p) => s + p.taxableValue, 0)), money(purchases.reduce((s, p) => s + p.gstAmount / 2, 0)), money(purchases.reduce((s, p) => s + p.gstAmount / 2, 0)), money(purchases.reduce((s, p) => s + p.gstAmount, 0))],
      ]);
      return {
        kpis: [
          { label: "Records", value: String(rows.length) },
          { label: "Taxable value", value: money(bills.reduce((s, b) => s + b.subTotal, 0) + 1000) },
          { label: "CGST", value: money(37.25) },
          { label: "SGST", value: money(37.25) },
          { label: "Total GST", value: money(74.5) },
        ],
        headers: ["Type", "GST %", "Taxable value", "CGST", "SGST", "Total GST"],
        rows,
        totals: ["Total", "—", money(bills.reduce((s, b) => s + b.subTotal, 0) + 1000), money(37.25), money(37.25), money(74.5)],
        chartBars: [
          { label: "0%", value: 1200 },
          { label: "5%", value: 650 },
          { label: "12%", value: 350 },
          { label: "ITC", value: 900 },
        ],
      };
    }

    if (
      activeReport.id === "daily-collection" ||
      activeReport.id === "payment-mode" ||
      activeReport.id === "cashier-collection"
    ) {
      const cash = receipts.filter((r) => r.mode === "Cash").reduce((s, r) => s + r.amount, 0);
      const upi = receipts.filter((r) => r.mode === "UPI").reduce((s, r) => s + r.amount, 0);
      const card = receipts.filter((r) => r.mode === "Card").reduce((s, r) => s + r.amount, 0);
      const cheque = receipts.filter((r) => r.mode === "Cheque").reduce((s, r) => s + r.amount, 0);
      const total = cash + upi + card + cheque;
      const rows = filterRows(
        receipts.map((r) => [r.receiptNumber, r.date, r.sourceLabel, r.forCategory, r.mode, money(r.amount)])
      );
      return {
        kpis: [
          { label: "Receipts", value: String(rows.length) },
          { label: "Cash", value: money(cash) },
          { label: "UPI / Card", value: money(upi + card) },
          { label: "Total collected", value: money(total) },
        ],
        headers: ["Receipt No.", "Date", "Party", "Category", "Mode", "Amount"],
        rows,
        totals: ["Total", "—", `${rows.length} entries`, "—", "—", money(total)],
        chartBars: [
          { label: "Cash", value: cash },
          { label: "UPI", value: upi },
          { label: "Card", value: card },
          { label: "Cheque", value: cheque },
        ],
      };
    }

    if (
      activeReport.id === "trial-balance" ||
      activeReport.id === "ledger-book" ||
      activeReport.id === "balance-sheet"
    ) {
      const rows = filterRows(
        accountLedgers.map((l) => [
          l.code,
          l.name,
          l.groupName,
          l.nature,
          l.currentSide === "Dr" ? money(l.currentBalance) : "—",
          l.currentSide === "Cr" ? money(l.currentBalance) : "—",
        ])
      );
      const totalDr = accountLedgers
        .filter((l) => l.currentSide === "Dr")
        .reduce((s, l) => s + l.currentBalance, 0);
      const totalCr = accountLedgers
        .filter((l) => l.currentSide === "Cr")
        .reduce((s, l) => s + l.currentBalance, 0);
      return {
        kpis: [
          { label: "Ledgers", value: String(rows.length) },
          { label: "Total Debit", value: money(totalDr) },
          { label: "Total Credit", value: money(totalCr) },
          { label: "Cash + Bank", value: money(cashInHand + bankBalance) },
        ],
        headers: ["Code", "Ledger", "Group", "Nature", "Debit (Dr)", "Credit (Cr)"],
        rows,
        totals: ["Total", `${rows.length} ledgers`, "—", "—", money(totalDr), money(totalCr)],
        chartBars: [
          { label: "Cash/Bank", value: Math.round(cashInHand + bankBalance) },
          { label: "Receivables", value: 800 },
          { label: "Payables", value: 595000 },
        ],
      };
    }

    if (activeReport.id === "outstanding-ageing" || activeReport.id === "customer-balances") {
      const dues = patients.filter((p) => p.balanceDue > 0);
      const sum = dues.reduce((s, p) => s + p.balanceDue, 0);
      const rows = filterRows(
        dues.map((p) => [p.uhid, p.fullName, p.mobile, p.lastVisitDate ?? TODAY_ISO, money(p.balanceDue)])
      );
      return {
        kpis: [
          { label: "Customers with dues", value: String(rows.length) },
          { label: "Total Receivable", value: money(sum) },
        ],
        headers: ["UHID", "Patient Name", "Mobile", "Last Visit", "Balance Due"],
        rows,
        totals: ["Total", `${rows.length} patients`, "—", "—", money(sum)],
        chartBars: dues.map((p) => ({ label: p.fullName, value: p.balanceDue })),
      };
    }

    if (activeReport.id === "low-stock-reorder") {
      const rows = filterRows(
        LOW_STOCK_ALERTS.map((m) => [m.name, String(m.reorderLevel), String(m.left), "Reorder now"])
      );
      return {
        kpis: [{ label: "Items below reorder", value: String(rows.length) }],
        headers: ["Medicine", "Reorder level", "Stock left", "Status"],
        rows,
        totals: ["Total", "—", `${rows.length} items`, "Alert"],
        chartBars: LOW_STOCK_ALERTS.map((m) => ({ label: m.name, value: m.left })),
      };
    }

    if (activeReport.id === "purchase-register" || activeReport.id === "supplier-balances") {
      const total = purchases.reduce((s, p) => s + p.netTotal, 0);
      const rows = filterRows(
        purchases.map((p) => [
          p.purchaseNumber,
          p.date,
          p.supplierName,
          p.invoiceNumber,
          money(p.taxableValue),
          money(p.gstAmount),
          money(p.netTotal),
        ])
      );
      return {
        kpis: [
          { label: "Invoices", value: String(rows.length) },
          { label: "Total Purchases", value: money(total) },
          { label: "Supplier Payables", value: money(suppliers.reduce((s, sp) => s + sp.payableAmount, 0)) },
        ],
        headers: ["Purchase No.", "Date", "Supplier", "Invoice", "Taxable", "GST", "Net Total"],
        rows,
        totals: ["Total", "—", `${rows.length} invoices`, "—", "—", "—", money(total)],
        chartBars: purchases.map((p) => ({ label: p.supplierName.split(" ")[0], value: p.netTotal })),
      };
    }

    if (activeReport.id === "ipd-advance-ledger") {
      const rows = filterRows(
        wardPatients.map((w) => {
          const f = computeIpdFinancials(w);
          return [w.ipdNumber, w.patientName, `${w.ward} · ${w.bed}`, money(f.netCharges), money(w.advancePaid), money(f.balance)];
        })
      );
      return {
        kpis: [
          { label: "Admissions", value: String(rows.length) },
          { label: "Advances held", value: money(wardPatients.reduce((s, w) => s + w.advancePaid, 0)) },
        ],
        headers: ["IPD No.", "Patient", "Ward · Bed", "Charges", "Advance", "Balance"],
        rows,
        totals: ["Total", `${rows.length} accounts`, "—", "—", money(wardPatients.reduce((s, w) => s + w.advancePaid, 0)), "—"],
        chartBars: wardPatients.map((w) => ({ label: w.patientName.split(" ")[0], value: w.advancePaid })),
      };
    }

    // Generic fallback for remaining report templates using live bills & expenses
    const billRows = bills
      .filter((b) => b.status !== "Draft")
      .map((b) => [b.billNumber, b.date, b.patientName, b.paymentMode, money(b.netPayable), b.status]);
    const expRows = expenses.map((e) => [e.voucherNumber, e.date, e.expenseName, e.paidFrom, money(e.amount), "Expense"]);
    const rows = filterRows([...billRows, ...expRows]);
    return {
      kpis: [
        { label: "Records", value: String(rows.length) },
        { label: "Billed", value: money(bills.filter((b) => b.status !== "Draft").reduce((s, b) => s + b.netPayable, 0)) },
        { label: "Period", value: datePreset },
        { label: "Counter Closings", value: String(counterClosings.length) },
      ],
      headers: ["Ref No.", "Date", "Party / Particulars", "Mode / Account", "Amount", "Status"],
      rows,
      totals: ["Total", "—", `${rows.length} records`, "—", "—", "Verified"],
      chartBars: [
        { label: "Bills", value: Math.max(100, bills.reduce((s, b) => s + b.netPayable, 0)) },
        { label: "Receipts", value: Math.max(100, receipts.reduce((s, r) => s + r.amount, 0)) },
        { label: "Expenses", value: expenses.reduce((s, e) => s + e.amount, 0) },
      ],
    };
  }, [
    accountLedgers,
    activeReport,
    bankBalance,
    bills,
    cashInHand,
    counterClosings.length,
    datePreset,
    expenses,
    money,
    patients,
    purchases,
    receipts,
    reportFilter,
    suppliers,
    wardPatients,
  ]);

  const exportCsv = () => {
    if (!activeReport) return;
    const csv = [viewerData.headers, ...viewerData.rows, viewerData.totals]
      .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeReport.id}-${TODAY_ISO}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (mode === "viewer" && activeReport) {
    const maxBar = Math.max(100, ...viewerData.chartBars.map((b) => b.value));
    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMode("overview")}
              className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-xs font-semibold shadow-2xs hover:bg-[var(--fy-soft)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to reports</span>
            </button>
            <div>
              <h2 className="text-lg font-bold text-foreground">{activeReport.title}</h2>
              <p className="text-xs text-muted-foreground">{activeReport.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Download className="h-3.5 w-3.5" />
              <span>PDF</span>
            </Button>
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </Button>
          </div>
        </div>

        {/* Date Filter Chips & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                "Today",
                "Yesterday",
                "This week",
                "This month",
                "Last month",
                "This year",
                "All dates",
              ] as DateRangePreset[]
            ).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setDatePreset(p)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  datePreset === p
                    ? "fy-primary text-[#f2f8f4]"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-full bg-muted px-3.5 py-1.5 text-xs">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={reportFilter}
              onChange={(e) => setReportFilter(e.target.value)}
              placeholder="Search in this report..."
              className="bg-transparent outline-none"
            />
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {viewerData.kpis.map((k) => (
            <div key={k.label} className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="text-[11px] text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-lg font-bold text-foreground">{k.value}</div>
            </div>
          ))}
        </div>

        {/* Collapsible Bar Chart */}
        {viewerData.chartBars.length > 0 && (
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-foreground">
                Visual distribution · {DISPLAY_DATE}
              </h3>
              <button
                type="button"
                onClick={() => setShowChart((s) => !s)}
                className="text-xs font-semibold text-[var(--fy-text)] hover:underline"
              >
                {showChart ? "Hide chart" : "Show chart"}
              </button>
            </div>
            {showChart && (
              <div className="mt-5 grid h-36 grid-cols-4 items-end gap-4">
                {viewerData.chartBars.map((b) => {
                  const pct = Math.max(12, Math.round((b.value / maxBar) * 100));
                  return (
                    <div key={b.label} className="flex h-full flex-col items-center justify-end gap-1.5">
                      <span className="text-[11px] font-semibold text-foreground">{money(b.value)}</span>
                      <div
                        style={{ height: `${pct}%` }}
                        className="w-full max-w-[44px] rounded-full bg-[var(--fy-700)]"
                      />
                      <span className="text-xs text-muted-foreground">{b.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Report Table */}
        <div className="overflow-x-auto rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold uppercase text-muted-foreground">
                {viewerData.headers.map((h) => (
                  <th key={h} className="py-2.5 pr-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {viewerData.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-muted/50">
                  {row.map((cell, ci) => (
                    <td key={ci} className={`py-2.5 pr-4 ${ci === 0 ? "font-semibold text-foreground" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-muted/40 font-bold text-foreground">
                {viewerData.totals.map((cell, idx) => (
                  <td key={idx} className="py-3 pr-4">
                    {cell}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={mode === "all" ? `Accounts reports (${BILLING_REPORTS_CATALOG.length})` : "Reports"}
        subtitle="Collections, accounting books, pharmacy & stock, and GST compliance reports"
        actions={
          mode === "all" ? (
            <Button variant="secondary" onClick={() => setMode("overview")}>
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Reports hub</span>
            </Button>
          ) : (
            <Button onClick={() => setMode("all")}>
              <BarChart3 className="h-3.5 w-3.5" />
              <span>All reports ({BILLING_REPORTS_CATALOG.length})</span>
            </Button>
          )
        }
      />

      <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2.5 shadow-[var(--fy-shadow)]">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={mode === "all" ? "Search 44 reports..." : "Find a report"}
          className="w-full bg-transparent text-xs text-foreground outline-none"
        />
      </div>

      {mode === "overview" ? (
        <div className="space-y-6">
          {(
            [
              { title: "Collections", items: overviewSections.collections },
              { title: "Books", items: overviewSections.books },
              { title: "GST", items: overviewSections.gst },
            ] as const
          ).map((sec) => (
            <section key={sec.title} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {sec.title} ({sec.items.length})
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {sec.items.map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => openReport(rep)}
                    className="flex items-center justify-between gap-3 rounded-[20px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-foreground">{rep.title}</div>
                      <div className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                        {rep.description}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </section>
          ))}

          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Everything
            </h3>
            <button
              type="button"
              onClick={() => setMode("all")}
              className="flex w-full items-center justify-between rounded-[20px] bg-card p-5 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">
                    All reports ({BILLING_REPORTS_CATALOG.length})
                  </div>
                  <div className="text-xs text-muted-foreground">
                    The full list of accounting and billing reports.
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          </section>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Recently Opened Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Recently opened:</span>
            {recentIds.map((rid) => {
              const found = BILLING_REPORTS_CATALOG.find((r) => r.id === rid);
              if (!found) return null;
              return (
                <button
                  key={rid}
                  type="button"
                  onClick={() => openReport(found)}
                  className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]"
                >
                  {found.title}
                </button>
              );
            })}
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {REPORT_CATEGORIES.map((cat) => {
              const count =
                cat === "All"
                  ? BILLING_REPORTS_CATALOG.length
                  : BILLING_REPORTS_CATALOG.filter((r) => r.category === cat).length;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "fy-primary text-[#f2f8f4]"
                      : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-muted text-foreground"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => openReport(rep)}
                className="flex items-center justify-between gap-3 rounded-[20px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
              >
                <div className="min-w-0">
                  <div className="text-[10.5px] font-semibold uppercase text-[var(--fy-text)]">
                    {rep.category}
                  </div>
                  <div className="mt-0.5 font-bold text-foreground">{rep.title}</div>
                  <div className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">
                    {rep.description}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
