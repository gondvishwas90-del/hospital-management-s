"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  LayoutGrid,
  Printer,
  Search,
  ShieldAlert,
} from "lucide-react";
import { MetricStrip } from "@/components/metrics/metric-strip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import {
  LAB_PACKAGES,
  LAB_REPORT_CATALOG,
} from "@/features/laboratory/services/laboratory.service";
import type { LabReportTile } from "@/features/laboratory/types/laboratory.types";
import { formatMoney } from "@/lib/utils";

export function LabReportsTab({
  onJumpDashboard,
  onToast,
}: {
  onJumpDashboard: () => void;
  onToast: (msg: string) => void;
}) {
  const { config, bills, labOrders, rejectedOrderIds, homeVisits } =
    useLaboratory();
  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<LabReportTile | null>(null);
  const [period, setPeriod] = useState("this-month");
  const [reportFilter, setReportFilter] = useState("");

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LAB_REPORT_CATALOG.filter(
      (r) => !q || `${r.title} ${r.description}`.toLowerCase().includes(q)
    );
  }, [search]);

  if (selected) {
    const labBills = bills.filter(
      (b) => b.status !== "Draft" && b.items.some((i) => i.category === "Lab")
    );

    const rows =
      selected.id === "package-sales"
        ? LAB_PACKAGES.map((p) => ({
            c1: p.name,
            c2: "1 sold",
            c3: money(p.price),
            c4: money(p.singleTotal),
            c5: money(p.singleTotal - p.price),
          }))
        : selected.id === "rejected-samples"
        ? rejectedOrderIds.map((r) => ({
            c1: r.orderNumber,
            c2: r.patientName,
            c3: r.testName,
            c4: r.reason,
            c5: "Recollect",
          }))
        : selected.id === "home-collection-reg"
        ? homeVisits.map((v) => ({
            c1: v.patientName,
            c2: v.mobile,
            c3: v.tests,
            c4: v.slot,
            c5: v.status,
          }))
        : selected.id === "lab-bills" || selected.id === "lab-collection"
        ? labBills.map((b) => ({
            c1: b.billNumber,
            c2: b.date,
            c3: b.patientName,
            c4: b.paymentMode,
            c5: money(b.netPayable),
          }))
        : labOrders.map((o) => ({
            c1: o.orderNumber,
            c2: o.patientName,
            c3: o.testName,
            c4: o.urgency,
            c5: o.status,
          }));

    const q = reportFilter.trim().toLowerCase();
    const visible = rows.filter(
      (r) => !q || `${r.c1} ${r.c2} ${r.c3} ${r.c4} ${r.c5}`.toLowerCase().includes(q)
    );

    const exportCsv = () => {
      const csv = [
        ["Col1", "Col2", "Col3", "Col4", "Value"].join(","),
        ...visible.map((r) =>
          [r.c1, r.c2, r.c3, r.c4, r.c5]
            .map((v) => `"${String(v).replaceAll('"', '""')}"`)
            .join(",")
        ),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selected.id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      onToast(`Exported ${selected.title} CSV`);
    };

    return (
      <div className="space-y-4">
        <div className="fy-hero flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-5 text-white">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              aria-label="Back to lab reports"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#b9e6cb]">
                Laboratory &middot; {selected.section}
              </div>
              <h1 className="text-xl font-bold">{selected.title}</h1>
              <p className="text-xs text-[#d6f5e3]">{selected.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={exportCsv}
              className="gap-1.5 rounded-xl"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Excel</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onToast(`Prepared PDF for ${selected.title}`)}
              className="gap-1.5 rounded-xl"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
              className="gap-1.5 rounded-xl"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {["today", "yesterday", "this-week", "this-month", "all-dates"].map(
              (p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-full px-3.5 py-1.5 font-semibold capitalize ${
                    period === p
                      ? "bg-[#e4f5eb] text-[#136c45] ring-1 ring-[#136c45]"
                      : "bg-card text-muted-foreground shadow-2xs"
                  }`}
                >
                  {p.replace("-", " ")}
                </button>
              )
            )}
          </div>
          <Input
            value={reportFilter}
            onChange={(e) => setReportFilter(e.target.value)}
            placeholder="Search in this report"
            className="max-w-xs"
          />
        </div>

        <MetricStrip
          items={[
            {
              id: "rec",
              label: "Records",
              value: visible.length,
              icon: <LayoutGrid className="h-4 w-4" />,
            },
            {
              id: "stat",
              label: "STAT orders",
              value: labOrders.filter((o) => o.urgency === "STAT").length,
              icon: <Clock className="h-4 w-4" />,
            },
            {
              id: "crit",
              label: "Critical alerts",
              value: labOrders.filter((o) => o.hasCritical).length,
              icon: <ShieldAlert className="h-4 w-4" />,
            },
            {
              id: "ver",
              label: "Verified",
              value: labOrders.filter((o) => o.status === "Verified").length,
              icon: <FlaskConical className="h-4 w-4" />,
            },
          ]}
        />

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold text-muted-foreground">
                <th className="py-2.5">Order / Item</th>
                <th className="py-2.5">Patient / Metric</th>
                <th className="py-2.5">Details</th>
                <th className="py-2.5">Priority / Mode</th>
                <th className="py-2.5 text-right">Status / Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {visible.map((r, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 font-semibold text-foreground">{r.c1}</td>
                  <td className="py-2.5">{r.c2}</td>
                  <td className="py-2.5">{r.c3}</td>
                  <td className="py-2.5 text-muted-foreground">{r.c4}</td>
                  <td className="py-2.5 text-right font-bold">{r.c5}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No records matching this report filter.
            </p>
          )}
        </div>
      </div>
    );
  }

  const sections: Array<LabReportTile["section"]> = [
    "Daily work",
    "Lab counter and money",
    "Special sections",
    "Everything",
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Reports</h1>
        <p className="text-xs text-muted-foreground">
          Every lab report and register in one place. Click a tile to open it.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find a report"
          className="pl-10"
        />
      </div>

      <div className="space-y-5">
        {sections.map((section) => {
          const tiles = filteredCatalog.filter((t) => t.section === section);
          if (tiles.length === 0) return null;
          return (
            <div key={section} className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#2f55c9]">
                {section}
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {tiles.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => {
                      if (tile.id === "dashboard") {
                        onJumpDashboard();
                      } else {
                        setSelected(tile);
                      }
                    }}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0e9fc] text-[#7a4bc9]">
                        <LayoutGrid className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-foreground">
                          {tile.title}
                        </div>
                        <div className="mt-0.5 text-xs text-muted-foreground">
                          {tile.description}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
