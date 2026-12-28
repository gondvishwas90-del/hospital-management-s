"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  LayoutGrid,
  Package,
  Printer,
  Receipt,
  RefreshCcw,
  Search,
  Wallet,
} from "lucide-react";
import { MetricStrip } from "@/components/metrics/metric-strip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import {
  computePharmacyKpis,
  PHARMACY_REPORT_CATALOG,
} from "@/features/pharmacy/services/pharmacy.service";
import type { PharmacyReportTile } from "@/features/pharmacy/types/pharmacy.types";
import { formatMoney } from "@/lib/utils";

export function PharmacyReportsTab({
  onJumpDashboard,
  onToast,
}: {
  onJumpDashboard: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    bills,
    pharmacyInventory,
    pharmacyReturns,
    purchaseInvoices,
    stockMovements,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] = useState<PharmacyReportTile | null>(
    null
  );
  const [period, setPeriod] = useState("this-month");
  const [reportFilter, setReportFilter] = useState("");

  const kpis = useMemo(
    () => computePharmacyKpis(pharmacyInventory),
    [pharmacyInventory]
  );

  const pharmacyBills = useMemo(
    () =>
      bills.filter(
        (b) =>
          b.status !== "Draft" &&
          b.items.some((it) => it.category === "Pharmacy")
      ),
    [bills]
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PHARMACY_REPORT_CATALOG.filter(
      (r) => !q || `${r.title} ${r.description}`.toLowerCase().includes(q)
    );
  }, [search]);

  if (selectedReport) {
    const totalSales = pharmacyBills.reduce((s, b) => s + b.netPayable, 0);
    const totalPaid = pharmacyBills.reduce((s, b) => s + b.amountReceived, 0);
    const totalDisc = pharmacyBills.reduce((s, b) => s + b.discountAmount, 0);

    const rows =
      selectedReport.id === "purchase-register" ||
      selectedReport.id === "supplier-wise-purchases"
        ? purchaseInvoices.map((p) => ({
            c1: p.date,
            c2: p.purchaseNo,
            c3: p.supplierName,
            c4: p.store,
            c5: `${p.itemsCount} item(s)`,
            c6: money(p.netAmount),
          }))
        : selectedReport.id === "stock-valuation" ||
          selectedReport.id === "low-stock-reorder" ||
          selectedReport.id === "near-expiry-expired"
        ? pharmacyInventory
            .filter((m) =>
              selectedReport.id === "low-stock-reorder"
                ? m.stock <= m.reorderLevel
                : true
            )
            .map((m) => ({
              c1: m.name,
              c2: m.generic,
              c3: `${m.stock} ${m.form}`,
              c4: money(m.purchaseRate),
              c5: money(m.mrp),
              c6: money(m.stock * m.purchaseRate),
            }))
        : selectedReport.id === "stock-movement"
        ? stockMovements.map((mv) => ({
            c1: mv.date,
            c2: mv.productName,
            c3: mv.batchNo,
            c4: mv.store,
            c5: mv.type,
            c6: mv.inQty > 0 ? `+${mv.inQty}` : `-${mv.outQty}`,
          }))
        : selectedReport.id === "sale-return-register"
        ? pharmacyReturns.map((r) => ({
            c1: r.date,
            c2: r.returnNumber,
            c3: r.partyName,
            c4: r.source,
            c5: `${r.medicineName} × ${r.qty}`,
            c6: money(r.refundAmount),
          }))
        : pharmacyBills.map((b) => ({
            c1: b.date,
            c2: b.billNumber,
            c3: b.patientName,
            c4: b.encounterLabel ?? "Counter",
            c5: `${b.items.length} item(s)`,
            c6: money(b.netPayable),
          }));

    const q = reportFilter.trim().toLowerCase();
    const visibleRows = rows.filter(
      (r) =>
        !q || `${r.c1} ${r.c2} ${r.c3} ${r.c4} ${r.c5}`.toLowerCase().includes(q)
    );

    const handleCsvExport = () => {
      const csv = [
        ["Col1", "Col2", "Col3", "Col4", "Col5", "Value"].join(","),
        ...visibleRows.map((r) =>
          [r.c1, r.c2, r.c3, r.c4, r.c5, r.c6]
            .map((v) => `"${String(v).replaceAll('"', '""')}"`)
            .join(",")
        ),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedReport.id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      onToast(`Exported ${selectedReport.title} CSV`);
    };

    return (
      <div className="space-y-4">
        <div className="fy-hero flex flex-wrap items-center justify-between gap-3 rounded-[20px] p-5 text-white">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedReport(null)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
              aria-label="Back to reports"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#b3f6ff]">
                {selectedReport.section}
              </div>
              <h1 className="text-xl font-bold">{selectedReport.title}</h1>
              <p className="text-xs text-[#eaf8ff]">{selectedReport.description}</p>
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
              onClick={() => onToast(`Prepared PDF for ${selectedReport.title}`)}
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
                      ? "bg-[#fdf3e2] text-[#b06d0a] ring-1 ring-[#e8a317]"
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
              value: visibleRows.length,
              icon: <Receipt className="h-4 w-4" />,
            },
            {
              id: "val",
              label: "Sales / Stock value",
              value:
                selectedReport.id.includes("stock") ||
                selectedReport.id.includes("reorder")
                  ? money(kpis.totalValuation)
                  : money(totalSales),
              icon: <Package className="h-4 w-4" />,
            },
            {
              id: "paid",
              label: "Paid",
              value: money(totalPaid),
              icon: <Wallet className="h-4 w-4" />,
            },
            {
              id: "disc",
              label: "Discount",
              value: money(totalDisc),
              icon: <Receipt className="h-4 w-4" />,
            },
            {
              id: "ret",
              label: "Returns",
              value: pharmacyReturns.length,
              icon: <RefreshCcw className="h-4 w-4" />,
            },
          ]}
        />

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold text-muted-foreground">
                <th className="py-2.5">Date / Item</th>
                <th className="py-2.5">Ref / Salt</th>
                <th className="py-2.5">Party / Qty</th>
                <th className="py-2.5">Store / Rate</th>
                <th className="py-2.5">Summary</th>
                <th className="py-2.5 text-right">Amount / Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {visibleRows.map((row, i) => (
                <tr key={i}>
                  <td className="py-2.5 font-semibold text-foreground">{row.c1}</td>
                  <td className="py-2.5">{row.c2}</td>
                  <td className="py-2.5">{row.c3}</td>
                  <td className="py-2.5">{row.c4}</td>
                  <td className="py-2.5 text-muted-foreground">{row.c5}</td>
                  <td className="py-2.5 text-right font-bold text-foreground">
                    {row.c6}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleRows.length === 0 && (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching records in this report.
            </p>
          )}
        </div>
      </div>
    );
  }

  const sections: Array<PharmacyReportTile["section"]> = [
    "Summary",
    "Sales & Purchase",
    "Pharmacy & Stock",
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Pharmacy reports</h1>
        <p className="text-xs text-muted-foreground">
          Every pharmacy, stock, purchase and GST report in one place. Click a tile to view, filter and export.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reports"
          className="pl-10"
        />
      </div>

      <div className="space-y-5">
        {sections.map((section) => {
          const tiles = filteredCatalog.filter((t) => t.section === section);
          if (tiles.length === 0) return null;
          return (
            <div key={section} className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--fy-text)]">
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
                        setSelectedReport(tile);
                      }
                    }}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:ring-1 hover:ring-[var(--fy-400)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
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
