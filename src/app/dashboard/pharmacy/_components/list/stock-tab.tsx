"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarClock,
  Layers,
  Package,
  Plus,
  RefreshCcw,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import {
  computePharmacyKpis,
  isBatchExpiredOrNear,
  PHARMACY_STORES_LIST,
} from "@/features/pharmacy/services/pharmacy.service";
import type {
  PharmacyStockMovement,
  PharmacyStockSubTab,
  PharmacyStockTransfer,
} from "@/features/pharmacy/types/pharmacy.types";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type {
  PharmacyBatchItem,
  PharmacyMedicineItem,
  PharmacyStore,
} from "@/types/hms.types";

export function StockTab({
  subTab,
  onChangeSubTab,
  onOpenPurchase,
  onToast,
}: {
  subTab: PharmacyStockSubTab;
  onChangeSubTab: (tab: PharmacyStockSubTab) => void;
  onOpenPurchase: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    pharmacyInventory,
    stockMovements,
    stockTransfers,
    addMedicineBatch,
    adjustMedicineStock,
    createStockTransfer,
    logMovement,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [storeFilter, setStoreFilter] = useState<"All" | PharmacyStore>("All");
  const [search, setSearch] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [batchFilter, setBatchFilter] = useState<"expired" | "near" | "all">(
    "all"
  );
  const [moveTypeFilter, setMoveTypeFilter] = useState("All");

  const [fromStore, setFromStore] = useState<PharmacyStore>("Main Pharmacy");
  const [toStore, setToStore] = useState<PharmacyStore>("Main Store");
  const [xferMedId, setXferMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [xferQty, setXferQty] = useState("5");
  const [xferNote, setXferNote] = useState("");

  const [addBatchOpen, setAddBatchOpen] = useState(false);
  const [batchMedId, setBatchMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [batchNo, setBatchNo] = useState("");
  const [batchExp, setBatchExp] = useState("2028-06");
  const [batchStore, setBatchStore] = useState<PharmacyStore>("Main Pharmacy");
  const [batchMrp, setBatchMrp] = useState("100");
  const [batchRate, setBatchRate] = useState("72");
  const [batchQty, setBatchQty] = useState("50");

  const kpis = useMemo(
    () => computePharmacyKpis(pharmacyInventory, storeFilter),
    [pharmacyInventory, storeFilter]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pharmacyInventory.filter((m) => {
      if (inStockOnly && m.stock <= 0) return false;
      if (
        storeFilter !== "All" &&
        !m.batches.some((b) => b.store === storeFilter)
      ) {
        return false;
      }
      if (q && !`${m.name} ${m.generic} ${m.hsn}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [inStockOnly, pharmacyInventory, search, storeFilter]);

  const productCols: AppTableColumn<PharmacyMedicineItem>[] = [
    {
      key: "name",
      header: "Product",
      render: (r) => (
        <div>
          <div className="font-semibold text-foreground">{r.name}</div>
          <div className="text-[11px] text-muted-foreground">{r.generic}</div>
        </div>
      ),
    },
    { key: "type", header: "Type", render: (r) => r.form || "Medicine" },
    { key: "group", header: "Group", render: () => "Medicines" },
    { key: "unit", header: "Unit", render: (r) => r.form || "Strip" },
    {
      key: "qty",
      header: "Qty",
      render: (r) => (
        <span
          className={`font-bold ${
            r.stock <= 0 ? "text-[var(--fy-rose)]" : "text-foreground"
          }`}
        >
          {r.stock}
        </span>
      ),
    },
    {
      key: "val",
      header: "Value (cost)",
      align: "right",
      render: (r) => money(r.stock * r.purchaseRate),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const hasExp = r.batches.some(
          (b) => isBatchExpiredOrNear(b.expiryDate) !== "ok"
        );
        return (
          <div className="flex flex-wrap gap-1.5">
            {r.stock <= r.reorderLevel ? (
              <StatusBadge label="Reorder" tone="amber" />
            ) : (
              <StatusBadge label="OK" tone="green" />
            )}
            {hasExp && <StatusBadge label="Near expiry" tone="red" />}
          </div>
        );
      },
    },
  ];

  type BatchRow = PharmacyBatchItem & { medicineName: string; generic: string };
  const batchRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return kpis.allBatches.filter((b) => {
      const state = isBatchExpiredOrNear(b.expiryDate);
      if (batchFilter === "expired" && state !== "expired") return false;
      if (batchFilter === "near" && state !== "near") return false;
      if (
        q &&
        !`${b.medicineName} ${b.batchNo}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [batchFilter, kpis.allBatches, search]);

  const batchCols: AppTableColumn<BatchRow>[] = [
    {
      key: "prod",
      header: "Product",
      render: (r) => (
        <div>
          <div className="font-semibold text-foreground">{r.medicineName}</div>
          <div className="text-[11px] text-muted-foreground">{r.generic}</div>
        </div>
      ),
    },
    { key: "batch", header: "Batch", render: (r) => <span className="font-semibold">{r.batchNo}</span> },
    { key: "exp", header: "Expiry", render: (r) => r.expiryDate },
    {
      key: "state",
      header: "Expiry status",
      render: (r) => {
        const st = isBatchExpiredOrNear(r.expiryDate);
        return (
          <StatusBadge
            label={st === "expired" ? "Expired" : st === "near" ? "Near expiry" : "OK"}
            tone={st === "expired" ? "red" : st === "near" ? "amber" : "green"}
          />
        );
      },
    },
    { key: "store", header: "Store", render: (r) => r.store },
    { key: "stock", header: "Stock", render: (r) => r.qtyAvailable },
    { key: "mrp", header: "MRP", align: "right", render: (r) => money(r.mrp) },
    {
      key: "act",
      header: "",
      align: "right",
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            adjustMedicineStock(r.medicineId, -r.qtyAvailable);
            logMovement({
              date: TODAY_ISO,
              productName: r.medicineName,
              batchNo: r.batchNo,
              store: r.store,
              type: "Write-off",
              inQty: 0,
              outQty: r.qtyAvailable,
              batchBalance: 0,
              by: config.adminName,
              reasonRef: "Batch write-off from Batch & expiry",
            });
            onToast(`Wrote off batch ${r.batchNo}`);
          }}
          className="text-xs font-semibold text-[#2f55c9] hover:underline"
        >
          Write off
        </button>
      ),
    },
  ];

  const moveCols: AppTableColumn<PharmacyStockMovement>[] = [
    { key: "date", header: "Date", render: (r) => r.date },
    { key: "prod", header: "Product", render: (r) => <span className="font-semibold">{r.productName}</span> },
    { key: "batch", header: "Batch", render: (r) => r.batchNo },
    { key: "store", header: "Store", render: (r) => r.store },
    {
      key: "type",
      header: "Type",
      render: (r) => (
        <StatusBadge
          label={r.type}
          tone={r.type === "Purchase" || r.type === "Return" ? "green" : "red"}
        />
      ),
    },
    {
      key: "in",
      header: "In",
      render: (r) =>
        r.inQty > 0 ? (
          <span className="font-bold text-[var(--fy-text)]">+{r.inQty}</span>
        ) : (
          ""
        ),
    },
    {
      key: "out",
      header: "Out",
      render: (r) =>
        r.outQty > 0 ? (
          <span className="font-bold text-[var(--fy-rose)]">{r.outQty}</span>
        ) : (
          ""
        ),
    },
    { key: "bal", header: "Batch bal.", render: (r) => r.batchBalance },
    { key: "by", header: "By", render: (r) => r.by },
    { key: "ref", header: "Reason / ref", render: (r) => r.reasonRef },
  ];

  const xferCols: AppTableColumn<PharmacyStockTransfer>[] = [
    { key: "no", header: "Transfer no.", render: (r) => <span className="font-bold">{r.transferNo}</span> },
    { key: "date", header: "Date", render: (r) => r.date },
    { key: "ft", header: "From > To", render: (r) => `${r.fromStore} > ${r.toStore}` },
    { key: "it", header: "Items", render: (r) => r.itemsSummary },
    { key: "note", header: "Note", render: (r) => r.note },
    { key: "by", header: "By", render: (r) => r.by },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "stock-list" as const, label: "Stock list", icon: Package },
            { id: "batch-expiry" as const, label: "Batch & expiry", icon: CalendarClock },
            {
              id: "reorder" as const,
              label: `Reorder (${kpis.lowStockCount})`,
              icon: AlertTriangle,
            },
            { id: "stock-movement" as const, label: "Stock movement", icon: RefreshCcw },
            { id: "stock-transfer" as const, label: "Stock transfer", icon: ArrowLeftRight },
          ].map((pill) => {
            const Icon = pill.icon;
            const active = subTab === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onChangeSubTab(pill.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[var(--fy-soft)] text-[var(--fy-text)] ring-1 ring-[var(--fy-400)]"
                    : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          onClick={() => setAddBatchOpen(true)}
          className="gap-1.5 rounded-xl"
        >
          <Plus className="h-4 w-4" />
          <span>Add batch</span>
        </Button>
      </div>

      {subTab === "stock-list" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Stock summary</h1>
            <p className="text-xs text-muted-foreground">
              What is on the shelves of each store and what it cost.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-[18px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eefd] text-[#2f55c9]">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Stock value (at cost)
                </div>
                <div className="text-lg font-bold text-foreground">
                  {money(kpis.totalValuation)}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {storeFilter === "All" ? "All stores" : storeFilter}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeSubTab("reorder")}
              className="flex items-center gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] hover:ring-1 hover:ring-[var(--fy-400)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Below reorder level
                </div>
                <div className="text-lg font-bold text-foreground">
                  {kpis.lowStockCount}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Items to order again
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onChangeSubTab("batch-expiry")}
              className="flex items-center gap-3 rounded-[18px] bg-card p-4 text-left shadow-[var(--fy-shadow)] hover:ring-1 hover:ring-[var(--fy-400)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Expiring in 90 days
                </div>
                <div className="text-lg font-bold text-foreground">
                  {kpis.nearOrExpiredCount} batches
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {kpis.expiredCount} already expired
                </div>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {(["All", ...PHARMACY_STORES_LIST] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStoreFilter(st)}
                className={`rounded-full px-3.5 py-1.5 font-semibold ${
                  storeFilter === st
                    ? "bg-[#e8eefd] text-[#2f55c9]"
                    : "bg-card text-muted-foreground shadow-2xs"
                }`}
              >
                {st === "All" ? "All stores" : st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or salt..."
              className="max-w-xs"
            />
            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold ${
                inStockOnly
                  ? "bg-[#e8eefd] text-[#2f55c9]"
                  : "bg-card text-muted-foreground shadow-2xs"
              }`}
            >
              In stock only
            </button>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <div className="text-sm font-bold text-foreground">
              Products &middot; {storeFilter === "All" ? "All stores" : storeFilter}
            </div>
            <AppTable
              data={filteredProducts}
              columns={productCols}
              rowKey={(r) => r.id}
              emptyMessage="No products match these filters."
            />
          </div>
        </div>
      )}

      {subTab === "batch-expiry" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Batch &amp; expiry</h1>
            <p className="text-xs text-muted-foreground">
              Every batch on the shelves, earliest expiry first.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { id: "expired" as const, label: `Expired (${kpis.expiredCount})` },
              { id: "near" as const, label: `Within 90 days (${kpis.nearExpiryCount})` },
              { id: "all" as const, label: `All batches (${kpis.allBatches.length})` },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBatchFilter(b.id)}
                className={`rounded-full px-3.5 py-1.5 font-semibold ${
                  batchFilter === b.id
                    ? "bg-[#e8eefd] text-[#2f55c9]"
                    : "bg-card text-muted-foreground shadow-2xs"
                }`}
              >
                {b.label}
              </button>
            ))}
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or batch"
              className="max-w-xs"
            />
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <AppTable
              data={batchRows}
              columns={batchCols}
              rowKey={(r) => r.id}
              emptyMessage="No batches match this filter."
            />
          </div>
        </div>
      )}

      {subTab === "reorder" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-foreground">Reorder</h1>
              <p className="text-xs text-muted-foreground">
                Products at or below their reorder level.
              </p>
            </div>
            <Button type="button" onClick={onOpenPurchase} className="rounded-xl">
              Purchase entry
            </Button>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="mb-3 text-sm font-bold text-foreground">
              Reorder list ({kpis.lowStockCount})
            </div>
            <AppTable
              data={kpis.lowStock}
              columns={productCols}
              rowKey={(r) => r.id}
              emptyMessage="All items are above reorder level."
            />
          </div>
        </div>
      )}

      {subTab === "stock-movement" && (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Stock movement</h1>
            <p className="text-xs text-muted-foreground">
              Every unit that came in or went out, store by store.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {["All", "Sale", "Purchase", "Return", "Transfer", "Write-off"].map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMoveTypeFilter(t)}
                  className={`rounded-full px-3.5 py-1.5 font-semibold ${
                    moveTypeFilter === t
                      ? "bg-[#e8eefd] text-[#2f55c9]"
                      : "bg-card text-muted-foreground shadow-2xs"
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <AppTable
              data={stockMovements.filter(
                (m) => moveTypeFilter === "All" || m.type === moveTypeFilter
              )}
              columns={moveCols}
              rowKey={(r) => r.id}
              emptyMessage="No stock movements recorded yet."
            />
          </div>
        </div>
      )}

      {subTab === "stock-transfer" && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-foreground">Stock transfer</h1>
            <p className="text-xs text-muted-foreground">
              Send stock from the main store to the pharmacy, OT, ICU or lab.
            </p>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">New transfer</h2>
              <p className="text-xs text-muted-foreground">
                Move stock from one store to another, batch by batch.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const med = pharmacyInventory.find((m) => m.id === xferMedId);
                const no = createStockTransfer({
                  fromStore,
                  toStore,
                  medicineId: xferMedId,
                  batchNo: med?.batches[0]?.batchNo ?? "BATCH-01",
                  qty: Math.max(1, Number(xferQty) || 1),
                  note: xferNote,
                });
                if (no) {
                  setXferNote("");
                  onToast(`Transferred via ${no} (${fromStore} -> ${toStore})`);
                }
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-11">
                <div className="md:col-span-5">
                  <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                    From store
                  </label>
                  <select
                    value={fromStore}
                    onChange={(e) => setFromStore(e.target.value as PharmacyStore)}
                    className="h-9 w-full rounded-xl border border-border bg-card px-3"
                  >
                    {PHARMACY_STORES_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end justify-center md:col-span-1">
                  <button
                    type="button"
                    onClick={() => {
                      const prev = fromStore;
                      setFromStore(toStore);
                      setToStore(prev);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground hover:bg-[var(--fy-soft)]"
                    aria-label="Swap stores"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>
                <div className="md:col-span-5">
                  <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                    To store
                  </label>
                  <select
                    value={toStore}
                    onChange={(e) => setToStore(e.target.value as PharmacyStore)}
                    className="h-9 w-full rounded-xl border border-border bg-card px-3"
                  >
                    {PHARMACY_STORES_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-6">
                  <select
                    value={xferMedId}
                    onChange={(e) => setXferMedId(e.target.value)}
                    className="h-9 w-full rounded-xl border border-border bg-card px-3"
                  >
                    {pharmacyInventory.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (Avail: {m.stock} {m.form})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <Input
                    type="number"
                    min={1}
                    value={xferQty}
                    onChange={(e) => setXferQty(e.target.value)}
                    placeholder="Qty"
                  />
                </div>
                <div className="md:col-span-4">
                  <Input
                    value={xferNote}
                    onChange={(e) => setXferNote(e.target.value)}
                    placeholder="Note (optional)"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" className="rounded-xl">
                  Transfer to {toStore}
                </Button>
              </div>
            </form>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
            <div className="text-sm font-bold text-foreground">
              Transfer register ({stockTransfers.length})
            </div>
            <AppTable
              data={stockTransfers}
              columns={xferCols}
              rowKey={(r) => r.id}
              emptyMessage="No stock transfers yet."
            />
          </div>
        </div>
      )}

      <AppFormModal
        open={addBatchOpen}
        onClose={() => setAddBatchOpen(false)}
        title="Add stock batch"
        subtitle="Log opening or purchased batch stock into any store"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addMedicineBatch({
              medicineId: batchMedId,
              batchNo: batchNo || `B-${Date.now().toString().slice(-4)}`,
              expiryDate: batchExp,
              store: batchStore,
              mrp: Number(batchMrp) || 100,
              purchaseRate: Number(batchRate) || 72,
              qty: Number(batchQty) || 50,
            });
            setAddBatchOpen(false);
            onToast("Batch added to store inventory");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <select
            value={batchMedId}
            onChange={(e) => setBatchMedId(e.target.value)}
            className="h-9 w-full rounded-xl border border-border bg-card px-3"
          >
            {pharmacyInventory.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <Input
              value={batchNo}
              onChange={(e) => setBatchNo(e.target.value)}
              placeholder="Batch No."
              required
            />
            <Input
              type="month"
              value={batchExp}
              onChange={(e) => setBatchExp(e.target.value)}
              required
            />
          </div>
          <select
            value={batchStore}
            onChange={(e) => setBatchStore(e.target.value as PharmacyStore)}
            className="h-9 w-full rounded-xl border border-border bg-card px-3"
          >
            {PHARMACY_STORES_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-3">
            <Input
              type="number"
              value={batchQty}
              onChange={(e) => setBatchQty(e.target.value)}
              placeholder="Qty"
            />
            <Input
              type="number"
              value={batchRate}
              onChange={(e) => setBatchRate(e.target.value)}
              placeholder="Cost"
            />
            <Input
              type="number"
              value={batchMrp}
              onChange={(e) => setBatchMrp(e.target.value)}
              placeholder="MRP"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAddBatchOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add batch</Button>
          </div>
        </form>
      </AppFormModal>
    </div>
  );
}
