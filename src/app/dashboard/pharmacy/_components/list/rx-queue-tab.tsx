"use client";

import React, { useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Package,
  Pill,
  Printer,
} from "lucide-react";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { EmptyState } from "@/components/shared/empty-state";
import {
  FilterToolbar,
  type FilterPillOption,
} from "@/components/shared/filter-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { computePharmacyKpis } from "@/features/pharmacy/services/pharmacy.service";
import { formatMoney } from "@/lib/utils";
import type { PharmacyRxQueueItem } from "@/types/hms.types";

type RxFilter = "pending" | "dispensed" | "all";

export function RxQueueTab({
  onDispense,
  onOpenStock,
}: {
  onDispense: (rx: PharmacyRxQueueItem) => void;
  onOpenStock: () => void;
}) {
  const { config, pharmacyRxQueue, pharmacyInventory } = usePharmacy();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RxFilter>("pending");

  const stockKpis = useMemo(
    () => computePharmacyKpis(pharmacyInventory),
    [pharmacyInventory]
  );

  const pendingCount = pharmacyRxQueue.filter(
    (r) => r.status === "Pending" || r.status === "Partial"
  ).length;
  const dispensedCount = pharmacyRxQueue.filter((r) => r.status === "Dispensed").length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pharmacyRxQueue.filter((r) => {
      if (filter === "pending" && r.status !== "Pending" && r.status !== "Partial") {
        return false;
      }
      if (filter === "dispensed" && r.status !== "Dispensed") return false;
      if (!q) return true;
      return `${r.rxNumber} ${r.patientName} ${r.uhid} ${r.doctorName}`
        .toLowerCase()
        .includes(q);
    });
  }, [filter, pharmacyRxQueue, search]);

  const metrics: MetricStripItem[] = [
    {
      id: "pending",
      label: "Pending Rx",
      value: pendingCount,
      icon: <ClipboardList className="h-4 w-4 text-[var(--fy-amber)]" />,
      active: filter === "pending",
      onClick: () => setFilter("pending"),
    },
    {
      id: "dispensed",
      label: "Dispensed today",
      value: dispensedCount,
      icon: <CheckCircle2 className="h-4 w-4 text-[var(--fy-text)]" />,
      active: filter === "dispensed",
      onClick: () => setFilter("dispensed"),
    },
    {
      id: "low",
      label: "Low stock items",
      value: stockKpis.lowStockCount,
      icon: <Package className="h-4 w-4 text-[var(--fy-rose)]" />,
      onClick: onOpenStock,
    },
    {
      id: "exp",
      label: "Near expiry / expired",
      value: stockKpis.nearOrExpiredCount,
      icon: <Pill className="h-4 w-4 text-[var(--fy-amber)]" />,
      onClick: onOpenStock,
    },
  ];

  const pills: FilterPillOption<RxFilter>[] = [
    { id: "pending", label: "Pending", count: pendingCount },
    { id: "dispensed", label: "Dispensed", count: dispensedCount },
    { id: "all", label: "All", count: pharmacyRxQueue.length },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Prescription Queue"
        subtitle="Prescriptions confirmed by doctors · pick batches, check substitutes & generate pharmacy bills"
      />

      <MetricStrip items={metrics} />

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search Rx no., patient name, UHID or doctor..."
          pills={pills}
          activePill={filter}
          onPillChange={setFilter}
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Pill className="h-8 w-8 opacity-40" />}
            message="No prescriptions match the selected filter."
          />
        ) : (
          <div className="divide-y divide-border/70">
            {filtered.map((rx) => (
              <div
                key={rx.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-foreground">{rx.rxNumber}</span>
                    <span className="text-sm font-bold text-foreground">{rx.patientName}</span>
                    <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                      {rx.uhid}
                    </span>
                    <StatusBadge
                      label={rx.status}
                      tone={
                        rx.status === "Dispensed"
                          ? "green"
                          : rx.status === "Partial"
                          ? "amber"
                          : "purple"
                      }
                    />
                    {rx.hasScannedRx && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-semibold text-foreground">
                        <Camera className="h-3 w-3" />
                        Scanned Rx
                      </span>
                    )}
                  </div>

                  <div className="text-muted-foreground">
                    {rx.doctorName} ({rx.department}) · {rx.date} {rx.time} ·{" "}
                    {rx.items.map((i) => `${i.name} (${i.prescribedQty})`).join(", ")}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {rx.status === "Dispensed" ? (
                    <>
                      {rx.billNumber && (
                        <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 font-semibold text-[var(--fy-text)]">
                          {rx.billNumber} · {formatMoney(rx.paidAmount ?? 0, config.currencySymbol)}
                        </span>
                      )}
                      <Button variant="secondary" size="sm" onClick={() => window.print()}>
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print bill</span>
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={() => onDispense(rx)}>
                      <Pill className="h-3.5 w-3.5" />
                      <span>Dispense</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
