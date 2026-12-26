"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, PackagePlus, Plus, RefreshCcw } from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { AppFormModal } from "@/components/shared/app-form-modal";
import {
  FilterToolbar,
  type FilterPillOption,
} from "@/components/shared/filter-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import {
  computePharmacyKpis,
  isBatchExpiredOrNear,
} from "@/features/pharmacy/services/pharmacy.service";
import type { StockViewFilter } from "@/features/pharmacy/types/pharmacy.types";
import { formatMoney } from "@/lib/utils";
import type { PharmacyMedicineItem, PharmacyStore } from "@/types/hms.types";

export function StockBatchesTab({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const {
    config,
    pharmacyInventory,
    addMedicineBatch,
    adjustMedicineStock,
  } = usePharmacy();

  const [filter, setFilter] = useState<StockViewFilter>("all");
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState<"All" | PharmacyStore>("All");
  const [addBatchOpen, setAddBatchOpen] = useState(false);

  const [batchMedId, setBatchMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [batchNo, setBatchNo] = useState("");
  const [batchExpiry, setBatchExpiry] = useState("2028-06");
  const [batchStore, setBatchStore] = useState<PharmacyStore>("Main Pharmacy");
  const [batchMrp, setBatchMrp] = useState("100");
  const [batchRate, setBatchRate] = useState("72");
  const [batchQty, setBatchQty] = useState("50");

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const kpis = useMemo(
    () => computePharmacyKpis(pharmacyInventory),
    [pharmacyInventory]
  );

  const filteredMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pharmacyInventory.filter((m) => {
      if (filter === "low-stock" && m.stock > m.reorderLevel) return false;
      if (filter === "expiry") {
        const hasNear = m.batches.some((b) => isBatchExpiredOrNear(b.expiryDate) !== "ok");
        if (!hasNear) return false;
      }
      if (storeFilter !== "All") {
        if (!m.batches.some((b) => b.store === storeFilter)) return false;
      }
      if (q && !`${m.name} ${m.generic} ${m.hsn}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filter, pharmacyInventory, search, storeFilter]);

  const metrics: MetricStripItem[] = [
    {
      id: "total",
      label: "Total medicines",
      value: kpis.totalMedicines,
      icon: <PackagePlus className="h-4 w-4" />,
      active: filter === "all",
      onClick: () => setFilter("all"),
    },
    {
      id: "low",
      label: "Low / out of stock",
      value: kpis.lowStockCount,
      icon: <AlertTriangle className="h-4 w-4 text-[var(--fy-rose)]" />,
      active: filter === "low-stock",
      onClick: () => setFilter("low-stock"),
    },
    {
      id: "exp",
      label: "Near expiry / expired",
      value: kpis.nearOrExpiredCount,
      icon: <RefreshCcw className="h-4 w-4 text-[var(--fy-amber)]" />,
      active: filter === "expiry",
      onClick: () => setFilter("expiry"),
    },
    {
      id: "val",
      label: "Stock value (at cost)",
      value: money(kpis.totalValuation),
      icon: <PackagePlus className="h-4 w-4 text-[var(--fy-text)]" />,
      active: filter === "batches",
      onClick: () => setFilter("batches"),
    },
  ];

  const pills: FilterPillOption<StockViewFilter>[] = [
    { id: "all", label: "All medicines", count: kpis.totalMedicines },
    { id: "low-stock", label: "Low stock / Reorder", count: kpis.lowStockCount },
    { id: "expiry", label: "Near expiry & expired", count: kpis.nearOrExpiredCount },
    { id: "batches", label: "Batch register", count: kpis.allBatches.length },
  ];

  const medColumns: AppTableColumn<PharmacyMedicineItem>[] = [
    {
      key: "name",
      header: "Medicine",
      render: (m) => (
        <div>
          <div className="font-bold text-foreground">{m.name}</div>
          <div className="text-[11px] text-muted-foreground">
            {m.generic} · {m.strength} · {m.form}
          </div>
        </div>
      ),
    },
    { key: "hsn", header: "HSN · GST", render: (m) => `${m.hsn} (${m.gstPercent}%)` },
    { key: "mrp", header: "MRP", render: (m) => money(m.mrp) },
    {
      key: "stock",
      header: "Stock / Reorder",
      render: (m) => (
        <div>
          <span className="font-bold text-foreground">{m.stock}</span>{" "}
          <span className="text-muted-foreground">/ min {m.reorderLevel}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (m) => (
        <StatusBadge
          label={
            m.stock === 0
              ? "Out of stock"
              : m.stock <= m.reorderLevel
              ? "Low stock"
              : "In stock"
          }
          tone={m.stock === 0 ? "red" : m.stock <= m.reorderLevel ? "amber" : "green"}
        />
      ),
    },
    {
      key: "actions",
      header: "Quick restock",
      align: "right",
      render: (m) => (
        <div className="inline-flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              adjustMedicineStock(m.id, 20);
              onToast(`Added +20 units to ${m.name}`);
            }}
          >
            +20
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setBatchMedId(m.id);
              setBatchMrp(String(m.mrp));
              setBatchRate(String(m.purchaseRate));
              setAddBatchOpen(true);
            }}
          >
            Add batch
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Medicine Stock & Batches"
        subtitle="Batch-wise inventory, reorder alerts, near-expiry tracking & multi-store stock"
        actions={
          <Button onClick={() => setAddBatchOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add stock batch</span>
          </Button>
        }
      />

      <MetricStrip items={metrics} />

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search medicine name, generic or HSN..."
          pills={pills}
          activePill={filter}
          onPillChange={setFilter}
          rightSlot={
            <select
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value as "All" | PharmacyStore)}
              className="rounded-full bg-muted px-3.5 py-2 text-xs font-semibold text-foreground outline-none"
            >
              <option value="All">All stores</option>
              <option value="Main Pharmacy">Main Pharmacy</option>
              <option value="OT Store">OT Store</option>
              <option value="Ward Sub-Store">Ward Sub-Store</option>
            </select>
          }
        />

        {filter === "batches" ? (
          <AppTable
            data={kpis.allBatches}
            rowKey={(b) => b.id}
            columns={[
              { key: "med", header: "Medicine", render: (b) => <span className="font-bold">{b.medicineName}</span> },
              { key: "batch", header: "Batch No.", render: (b) => b.batchNo },
              { key: "store", header: "Store", render: (b) => b.store },
              {
                key: "exp",
                header: "Expiry",
                render: (b) => {
                  const st = isBatchExpiredOrNear(b.expiryDate);
                  return (
                    <StatusBadge
                      label={
                        st === "expired"
                          ? `${b.expiryDate} (Expired)`
                          : st === "near"
                          ? `${b.expiryDate} (Near)`
                          : b.expiryDate
                      }
                      tone={st === "expired" ? "red" : st === "near" ? "amber" : "green"}
                    />
                  );
                },
              },
              { key: "mrp", header: "MRP", render: (b) => money(b.mrp) },
              { key: "qty", header: "Available", align: "right", render: (b) => b.qtyAvailable },
            ]}
          />
        ) : (
          <AppTable
            data={filteredMedicines}
            columns={medColumns}
            rowKey={(m) => m.id}
            minWidthClass="min-w-[700px]"
          />
        )}
      </div>

      {addBatchOpen && (
        <AppFormModal
          open
          onClose={() => setAddBatchOpen(false)}
          title="Add medicine stock batch"
          maxWidth="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!batchNo.trim()) return;
              addMedicineBatch({
                medicineId: batchMedId,
                batchNo,
                expiryDate: batchExpiry,
                store: batchStore,
                mrp: Number(batchMrp) || 50,
                purchaseRate: Number(batchRate) || 35,
                qty: Number(batchQty) || 10,
              });
              const medName =
                pharmacyInventory.find((m) => m.id === batchMedId)?.name ?? "medicine";
              setBatchNo("");
              setAddBatchOpen(false);
              onToast(`Added batch ${batchNo} for ${medName}`);
            }}
            className="space-y-3.5 p-5 text-xs"
          >
            <SelectField
              label="Medicine *"
              value={batchMedId}
              placeholder=""
              onChange={setBatchMedId}
              options={pharmacyInventory.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.generic})`,
              }))}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                required
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                placeholder="Batch no. *"
                className="border-border bg-muted"
              />
              <Input
                value={batchExpiry}
                onChange={(e) => setBatchExpiry(e.target.value)}
                placeholder="Expiry (YYYY-MM)"
                className="border-border bg-muted"
              />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <Input
                type="number"
                min={1}
                value={batchQty}
                onChange={(e) => setBatchQty(e.target.value)}
                placeholder="Qty"
                className="border-border bg-muted"
              />
              <Input
                type="number"
                min={1}
                value={batchMrp}
                onChange={(e) => setBatchMrp(e.target.value)}
                placeholder="MRP"
                className="border-border bg-muted"
              />
              <Input
                type="number"
                min={1}
                value={batchRate}
                onChange={(e) => setBatchRate(e.target.value)}
                placeholder="Rate"
                className="border-border bg-muted"
              />
            </div>
            <SelectField
              label="Store"
              value={batchStore}
              placeholder=""
              onChange={(v) => setBatchStore(v as PharmacyStore)}
              options={["Main Pharmacy", "OT Store", "Ward Sub-Store"]}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setAddBatchOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save batch</Button>
            </div>
          </form>
        </AppFormModal>
      )}
    </div>
  );
}
