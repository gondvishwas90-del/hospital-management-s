"use client";

import React, { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BedDouble,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  IndianRupee,
  Landmark,
  Package,
  Pill,
  Printer,
  Receipt,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { MetricStrip } from "@/components/metrics/metric-strip";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { computeIpdFinancials } from "@/features/ipd/services/ipd.service";
import { useHospitalReports } from "@/features/reports/hooks/use-hospital-reports";
import {
  ALL_HOSPITAL_REPORTS,
  REPORT_CATEGORIES,
} from "@/features/reports/services/reports.service";
import type {
  HospitalReportCardDef,
  HospitalReportCategoryMeta,
  ReportCategoryId,
} from "@/features/reports/types/reports.types";
import { RECENT_ACTIVITY } from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";

const CATEGORY_ICONS: Record<
  HospitalReportCategoryMeta["id"],
  React.ComponentType<{ className?: string }>
> = {
  "patients-opd": Users,
  "billing-collections": IndianRupee,
  "sales-purchase": Receipt,
  parties: Users,
  "cash-bank": Landmark,
  "ipd-beds": BedDouble,
  laboratory: FlaskConical,
  "pharmacy-stock": Pill,
  "pharmacy-registers": ClipboardList,
  inventory: Package,
  gst: Building2,
  "accounts-gst": FileText,
  administration: ShieldAlert,
  "charts-trends": TrendingUp,
};

const TONE_CLASSES: Record<
  HospitalReportCategoryMeta["tone"],
  { pill: string; cardBorder: string; iconBg: string; link: string }
> = {
  blue: {
    pill: "bg-[#e8eefd] text-[#2f55c9]",
    cardBorder: "hover:border-[#2f55c9]",
    iconBg: "bg-[#e8eefd] text-[#2f55c9]",
    link: "text-[#2f55c9]",
  },
  green: {
    pill: "bg-[#e4f5eb] text-[#136c45]",
    cardBorder: "hover:border-[#136c45]",
    iconBg: "bg-[#e4f5eb] text-[#136c45]",
    link: "text-[#136c45]",
  },
  purple: {
    pill: "bg-[#f0e9fc] text-[#7a4bc9]",
    cardBorder: "hover:border-[#7a4bc9]",
    iconBg: "bg-[#f0e9fc] text-[#7a4bc9]",
    link: "text-[#7a4bc9]",
  },
  amber: {
    pill: "bg-[#fdf3e2] text-[#b06d0a]",
    cardBorder: "hover:border-[#b06d0a]",
    iconBg: "bg-[#fdf3e2] text-[#b06d0a]",
    link: "text-[#b06d0a]",
  },
  slate: {
    pill: "bg-muted text-foreground",
    cardBorder: "hover:border-foreground/40",
    iconBg: "bg-muted text-foreground",
    link: "text-foreground",
  },
  rose: {
    pill: "bg-[#fdeceb] text-[#c23b3b]",
    cardBorder: "hover:border-[#c23b3b]",
    iconBg: "bg-[#fdeceb] text-[#c23b3b]",
    link: "text-[#c23b3b]",
  },
};

export function ReportsModule() {
  const {
    config,
    patients,
    appointments,
    encounters,
    wardPatients,
    labOrders,
    pharmacyRxQueue,
    pharmacyInventory,
    bills,
    receipts,
    expenses,
    collectionToday,
    doctorsCatalog,
  } = useHospitalReports();

  const money = useCallback(
    (n: number) =>
      formatMoney(Math.round(n * 100) / 100, config.currencySymbol),
    [config.currencySymbol]
  );

  const [selectedCategory, setSelectedCategory] =
    useState<ReportCategoryId>("all");
  const [search, setSearch] = useState("");
  const [activeReport, setActiveReport] = useState<HospitalReportCardDef | null>(
    null
  );
  const [period, setPeriod] = useState("this-month");
  const [tableFilter, setTableFilter] = useState("");

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_HOSPITAL_REPORTS.filter((rep) => {
      if (selectedCategory !== "all" && rep.categoryId !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return `${rep.title} ${rep.description} ${rep.categoryLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [search, selectedCategory]);

  const activeRows = useMemo(() => {
    if (!activeReport) return [];
    if (activeReport.categoryId === "patients-opd") {
      if (activeReport.id === "pt-reg") {
        return patients.map((p) => ({
          c1: p.uhid,
          c2: p.fullName,
          c3: `${p.ageYears}Y · ${p.gender}`,
          c4: p.mobile,
          c5: `${p.visitsCount} visits`,
          c6: money(p.balanceDue),
        }));
      }
      if (activeReport.id === "appts-reg" || activeReport.id === "noshows") {
        return appointments.map((a) => ({
          c1: a.date,
          c2: a.timeSlot,
          c3: `${a.patientName} (${a.uhid})`,
          c4: a.doctorName,
          c5: a.department,
          c6: a.status,
        }));
      }
      if (activeReport.id === "doc-opd" || activeReport.id === "dept-opd") {
        return doctorsCatalog.map((d) => {
          const list = encounters.filter((e) => e.doctorId === d.id);
          return {
            c1: d.name,
            c2: d.department,
            c3: `${list.length} visits`,
            c4: `${list.filter((x) => x.status === "completed").length} completed`,
            c5: money(d.consultationFee),
            c6: money(list.filter((x) => x.paid).reduce((s, x) => s + x.fee, 0)),
          };
        });
      }
      return encounters.map((e) => ({
        c1: e.tokenNumber,
        c2: `${e.patientName} (${e.uhid})`,
        c3: e.doctorName,
        c4: e.department,
        c5: e.status,
        c6: money(e.fee),
      }));
    }

    if (
      activeReport.categoryId === "billing-collections" ||
      activeReport.categoryId === "sales-purchase" ||
      activeReport.categoryId === "gst"
    ) {
      if (activeReport.id === "daily-coll" || activeReport.id === "mode-coll") {
        return receipts.map((rc) => ({
          c1: rc.receiptNumber,
          c2: rc.date,
          c3: rc.sourceLabel,
          c4: rc.forCategory,
          c5: rc.mode,
          c6: money(rc.amount),
        }));
      }
      return bills.map((b) => ({
        c1: b.billNumber,
        c2: b.date,
        c3: `${b.patientName} (${b.uhid})`,
        c4: b.paymentMode,
        c5: b.status,
        c6: money(b.netPayable),
      }));
    }

    if (activeReport.categoryId === "ipd-beds") {
      return wardPatients.map((w) => {
        const fin = computeIpdFinancials(w);
        return {
          c1: `${w.ward} · Bed ${w.bed}`,
          c2: `${w.patientName} (${w.uhid})`,
          c3: w.doctorName,
          c4: w.admittedAt,
          c5: w.status,
          c6: money(fin.grossCharges),
        };
      });
    }

    if (activeReport.categoryId === "laboratory") {
      return labOrders.map((o) => ({
        c1: o.orderNumber,
        c2: o.patientName,
        c3: o.testName,
        c4: o.doctorName,
        c5: o.urgency,
        c6: o.status,
      }));
    }

    if (
      activeReport.categoryId === "pharmacy-stock" ||
      activeReport.categoryId === "pharmacy-registers" ||
      activeReport.categoryId === "inventory"
    ) {
      if (activeReport.id === "ph-doc-sales") {
        return pharmacyRxQueue.map((rx) => ({
          c1: rx.rxNumber,
          c2: rx.patientName,
          c3: rx.doctorName,
          c4: rx.department,
          c5: `${rx.items.length} item(s)`,
          c6: rx.status,
        }));
      }
      return pharmacyInventory.map((m) => ({
        c1: m.name,
        c2: m.generic,
        c3: `HSN ${m.hsn}`,
        c4: `${m.stock} ${m.form}`,
        c5: money(m.mrp),
        c6: money(m.stock * m.purchaseRate),
      }));
    }

    if (
      activeReport.categoryId === "accounts-gst" ||
      activeReport.categoryId === "cash-bank"
    ) {
      return expenses.map((ex) => ({
        c1: ex.voucherNumber,
        c2: ex.date,
        c3: ex.expenseName,
        c4: ex.category,
        c5: ex.paidFrom,
        c6: money(ex.amount),
      }));
    }

    if (activeReport.categoryId === "parties") {
      return patients.map((p) => ({
        c1: p.uhid,
        c2: p.fullName,
        c3: p.mobile,
        c4: p.lastVisitDate ?? "—",
        c5: p.balanceDue > 0 ? "Receivable" : "Settled",
        c6: money(p.balanceDue),
      }));
    }

    return RECENT_ACTIVITY.map((a) => ({
      c1: a.timestamp,
      c2: a.action,
      c3: a.module,
      c4: a.actor,
      c5: a.detail ?? "—",
      c6: "Logged",
    }));
  }, [
    activeReport,
    appointments,
    bills,
    doctorsCatalog,
    encounters,
    expenses,
    labOrders,
    money,
    patients,
    pharmacyInventory,
    pharmacyRxQueue,
    receipts,
    wardPatients,
  ]);

  if (activeReport) {
    const q = tableFilter.trim().toLowerCase();
    const visible = activeRows.filter(
      (r) =>
        !q || `${r.c1} ${r.c2} ${r.c3} ${r.c4} ${r.c5}`.toLowerCase().includes(q)
    );

    const handleCsvExport = () => {
      const csv = [
        ["Reference", "Subject", "Detail", "Context", "Status", "Value"].join(","),
        ...visible.map((r) =>
          [r.c1, r.c2, r.c3, r.c4, r.c5, r.c6]
            .map((v) => `"${String(v).replaceAll('"', '""')}"`)
            .join(",")
        ),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeReport.id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <HmsShell
        pageTitle="Reports"
        breadcrumbTrail={`Home / Reports / ${activeReport.title}`}
        activeNav="reports"
      >
        <div className="mx-auto max-w-[1440px] space-y-4">
          <div className="fy-hero flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-5 text-white">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
                aria-label="Back to reports catalog"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#b9e6cb]">
                  {activeReport.categoryLabel} &middot; {activeReport.modeTag}
                </div>
                <h1 className="text-xl font-bold">{activeReport.title}</h1>
                <p className="text-xs text-[#d6f5e3]">
                  {activeReport.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleCsvExport}
                className="gap-1.5 rounded-xl"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Excel</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
                className="gap-1.5 rounded-xl"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / PDF</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {[
                "today",
                "yesterday",
                "this-week",
                "this-month",
                "last-month",
                "this-year",
                "all-dates",
              ].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3.5 py-1.5 font-semibold capitalize ${
                    period === p
                      ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                      : "bg-card text-muted-foreground shadow-2xs"
                  }`}
                >
                  {p.replace("-", " ")}
                </button>
              ))}
            </div>
            <Input
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              placeholder="Search in this report"
              className="max-w-xs"
            />
          </div>

          <MetricStrip
            items={[
              {
                id: "cnt",
                label: "Records",
                value: visible.length,
                icon: <BarChart3 className="h-4 w-4" />,
              },
              {
                id: "pts",
                label: "Total Patients",
                value: patients.length,
                icon: <Users className="h-4 w-4" />,
              },
              {
                id: "col",
                label: "Today Collection",
                value: money(collectionToday),
                icon: <IndianRupee className="h-4 w-4" />,
              },
            ]}
          />

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-semibold text-muted-foreground">
                  <th className="py-2.5">Reference</th>
                  <th className="py-2.5">Subject</th>
                  <th className="py-2.5">Detail</th>
                  <th className="py-2.5">Context</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Amount / Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {visible.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-semibold text-foreground">
                      {row.c1}
                    </td>
                    <td className="py-2.5">{row.c2}</td>
                    <td className="py-2.5">{row.c3}</td>
                    <td className="py-2.5 text-muted-foreground">{row.c4}</td>
                    <td className="py-2.5">
                      <StatusBadge label={row.c5} tone="slate" />
                    </td>
                    <td className="py-2.5 text-right font-bold text-foreground">
                      {row.c6}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No matching rows in this report.
              </p>
            )}
          </div>
        </div>
      </HmsShell>
    );
  }

  return (
    <HmsShell pageTitle="Reports" breadcrumbTrail="Home / Reports" activeNav="reports">
      <div className="mx-auto max-w-[1440px] space-y-5">
        {/* Top Title + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.02em] text-foreground">
              Reports
            </h1>
            <p className="text-xs text-muted-foreground">
              {ALL_HOSPITAL_REPORTS.length} reports. Click a card to view, filter and export to Excel or PDF.
            </p>
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reports"
              className="pl-10"
            />
          </div>
        </div>

        {/* Category Pill Filter Strip */}
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
              selectedCategory === "all"
                ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
            }`}
          >
            <span>All</span>
            <span className="font-bold">{ALL_HOSPITAL_REPORTS.length}</span>
          </button>

          {REPORT_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const count = ALL_HOSPITAL_REPORTS.filter(
              (r) => r.categoryId === cat.id
            ).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
                  active
                    ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                    : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
                <span className="opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Category Sections + 4-col Report Cards */}
        <div className="space-y-7">
          {REPORT_CATEGORIES.map((cat) => {
            const list = filteredReports.filter((r) => r.categoryId === cat.id);
            if (list.length === 0) return null;
            const Icon = CATEGORY_ICONS[cat.id];
            const tone = TONE_CLASSES[cat.tone];

            return (
              <section key={cat.id} className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${tone.iconBg}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <h2 className="text-sm font-bold text-foreground">
                    {cat.label}
                  </h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tone.pill}`}
                  >
                    {list.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {list.map((rep) => (
                    <button
                      key={rep.id}
                      type="button"
                      onClick={() => setActiveReport(rep)}
                      className={`flex flex-col justify-between rounded-[18px] border border-transparent bg-card p-4 text-left shadow-[var(--fy-shadow)] transition ${tone.cardBorder}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone.iconBg}`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.pill}`}
                          >
                            {rep.modeTag}
                          </span>
                        </div>
                        <div className="mt-3 text-sm font-bold text-foreground">
                          {rep.title}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {rep.description}
                        </p>
                      </div>

                      <div
                        className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${tone.link}`}
                      >
                        <span>Open report</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </HmsShell>
  );
}
