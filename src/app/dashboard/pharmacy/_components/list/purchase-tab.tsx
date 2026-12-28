"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  Package,
  Plus,
  Receipt,
  RefreshCcw,
  Truck,
  Wallet,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { PHARMACY_STORES_LIST } from "@/features/pharmacy/services/pharmacy.service";
import type {
  PharmacyPurchaseInvoice,
  PharmacyPurchaseOrder,
  PharmacyPurchaseSubTab,
  PharmacySupplier,
} from "@/features/pharmacy/types/pharmacy.types";
import { formatMoney } from "@/lib/utils";
import type { PharmacyStore } from "@/types/hms.types";

export function PurchaseTab({
  subTab,
  onChangeSubTab,
  onToast,
}: {
  subTab: PharmacyPurchaseSubTab;
  onChangeSubTab: (tab: PharmacyPurchaseSubTab) => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    pharmacyInventory,
    suppliers,
    purchaseInvoices,
    purchaseOrders,
    shortBook,
    setShortBook,
    recordPurchaseInvoice,
    addSupplier,
    createPurchaseOrdersFromShortBook,
    createManualPo,
    addShortBookItem,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [newPurchaseOpen, setNewPurchaseOpen] = useState(false);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [newSupplierOpen, setNewSupplierOpen] = useState(false);
  const [addShortOpen, setAddShortOpen] = useState(false);

  const [supplierFilter, setSupplierFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("this-month");
  const [poStatusFilter, setPoStatusFilter] = useState("open");
  const [poSearch, setPoSearch] = useState("");
  const [sbFilter, setSbFilter] = useState("all");
  const [sbSearch, setSbSearch] = useState("");

  const [puSupId, setPuSupId] = useState(suppliers[0]?.id ?? "");
  const [puInvNo, setPuInvNo] = useState("");
  const [puStore, setPuStore] = useState<PharmacyStore>("Main Pharmacy");
  const [puMedId, setPuMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [puBatch, setPuBatch] = useState("");
  const [puExp, setPuExp] = useState("2028-09");
  const [puQty, setPuQty] = useState("50");
  const [puRate, setPuRate] = useState("72");
  const [puMrp, setPuMrp] = useState("100");
  const [puMode, setPuMode] = useState<"Credit" | "Cash" | "Bank" | "UPI">("Credit");

  const [supName, setSupName] = useState("");
  const [supGstin, setSupGstin] = useState("");
  const [supMobile, setSupMobile] = useState("");
  const [supCreditDays, setSupCreditDays] = useState("30");

  const [poSupName, setPoSupName] = useState(suppliers[0]?.name ?? "");
  const [poItemCount, setPoItemCount] = useState("4");
  const [poEstAmt, setPoEstAmt] = useState("15000");

  const [sbMedId, setSbMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [sbQty, setSbQty] = useState("20");

  const purchaseTotals = useMemo(() => {
    const filtered = purchaseInvoices.filter(
      (p) => supplierFilter === "all" || p.supplierId === supplierFilter
    );
    return {
      filtered,
      purchases: filtered.reduce((s, p) => s + p.netAmount, 0),
      gstInput: filtered.reduce((s, p) => s + p.gstAmount, 0),
      payable: suppliers.reduce((s, x) => s + x.dues, 0),
    };
  }, [purchaseInvoices, supplierFilter, suppliers]);

  const invoiceCols: AppTableColumn<PharmacyPurchaseInvoice>[] = [
    { key: "date", header: "Date", render: (r) => r.date },
    {
      key: "no",
      header: "Purchase",
      render: (r) => <span className="font-bold text-[#2f55c9]">{r.purchaseNo}</span>,
    },
    { key: "sup", header: "Supplier", render: (r) => r.supplierName },
    { key: "inv", header: "Invoice", render: (r) => r.invoiceNo },
    { key: "items", header: "Items", render: (r) => r.itemsCount },
    { key: "taxable", header: "Taxable", align: "right", render: (r) => money(r.taxableAmount) },
    { key: "gst", header: "GST", align: "right", render: (r) => money(r.gstAmount) },
    {
      key: "net",
      header: "Net",
      align: "right",
      render: (r) => <span className="font-bold text-foreground">{money(r.netAmount)}</span>,
    },
    {
      key: "mode",
      header: "Payment",
      render: (r) => (
        <StatusBadge label={r.paymentMode} tone={r.paymentMode === "Credit" ? "amber" : "green"} />
      ),
    },
  ];

  const poCols: AppTableColumn<PharmacyPurchaseOrder>[] = [
    { key: "po", header: "PO No.", render: (r) => <span className="font-bold text-[#2f55c9]">{r.poNumber}</span> },
    { key: "date", header: "Date", render: (r) => r.date },
    { key: "sup", header: "Supplier", render: (r) => r.supplierName },
    { key: "items", header: "Items", render: (r) => r.itemsCount },
    { key: "amt", header: "Est. value", align: "right", render: (r) => money(r.amount) },
    {
      key: "status",
      header: "Status",
      render: (r) => <StatusBadge label={r.status} tone={r.status === "Received" ? "green" : "blue"} />,
    },
  ];

  const supplierCols: AppTableColumn<PharmacySupplier>[] = [
    { key: "name", header: "Supplier", render: (r) => <span className="font-semibold text-foreground">{r.name}</span> },
    { key: "gstin", header: "GSTIN", render: (r) => r.gstin },
    { key: "mobile", header: "Mobile", render: (r) => r.mobile },
    { key: "credit", header: "Credit days", render: (r) => `${r.creditDays} d` },
    { key: "dues", header: "Payable", align: "right", render: (r) => <span className="font-bold">{money(r.dues)}</span> },
  ];

  const subTabs: Array<{
    id: PharmacyPurchaseSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "purchase-entry", label: "Purchase entry", icon: Truck },
    { id: "purchase-orders", label: "Purchase orders", icon: ClipboardList },
    { id: "short-book", label: "Short book", icon: Package },
    { id: "supplier-dues", label: "Supplier dues", icon: Wallet },
    { id: "expiry-returns", label: "Expiry returns", icon: RefreshCcw },
    { id: "purchase-return", label: "Purchase return", icon: Receipt },
    { id: "suppliers", label: "Suppliers", icon: Building2 },
  ];

  const purchaseMetrics: MetricStripItem[] = [
    {
      id: "pu",
      label: "Purchases",
      value: money(purchaseTotals.purchases),
      icon: <Truck className="h-4 w-4 text-[#2f55c9]" />,
    },
    {
      id: "gst",
      label: "GST input",
      value: money(purchaseTotals.gstInput),
      icon: <Receipt className="h-4 w-4 text-[#7a4bc9]" />,
    },
    {
      id: "ret",
      label: "Returned to suppliers",
      value: money(0),
      icon: <RefreshCcw className="h-4 w-4 text-[var(--fy-amber)]" />,
    },
    {
      id: "pay",
      label: "Payable to suppliers",
      value: money(purchaseTotals.payable),
      icon: <Wallet className="h-4 w-4 text-[var(--fy-rose)]" />,
    },
  ];

  const filteredShortBook = shortBook.filter((x) => {
    if (sbFilter !== "all" && x.source.toLowerCase() !== sbFilter) return false;
    if (
      sbSearch.trim() &&
      !`${x.name} ${x.generic}`.toLowerCase().includes(sbSearch.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selectedSuppliersCount = new Set(
    shortBook.filter((x) => x.selected).map((x) => x.supplierName)
  ).size;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {subTabs.map((pill) => {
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

      {subTab === "purchase-entry" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-foreground">Purchase</h1>
              <p className="text-xs text-muted-foreground">
                Supplier invoices received into stock.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => setNewPurchaseOpen(true)}
                className="gap-1.5 rounded-xl"
              >
                <Plus className="h-4 w-4" />
                <span>New purchase</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => onChangeSubTab("purchase-return")}
                className="gap-1.5 rounded-xl"
              >
                <RefreshCcw className="h-4 w-4" />
                <span>Purchase return</span>
              </Button>
            </div>
          </div>

          <MetricStrip items={purchaseMetrics} />

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Purchase register
                </h2>
                <p className="text-xs text-muted-foreground">
                  {purchaseTotals.filtered.length} invoice(s) logged
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {[
                  { id: "today", label: "Today" },
                  { id: "this-month", label: "This month" },
                  { id: "last-month", label: "Last month" },
                  { id: "this-year", label: "This year" },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPeriodFilter(p.id)}
                    className={`rounded-full px-3.5 py-1.5 font-semibold ${
                      periodFilter === p.id
                        ? "bg-[#e8eefd] text-[#2f55c9]"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
                <select
                  value={supplierFilter}
                  onChange={(e) => setSupplierFilter(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-card px-3 text-xs"
                >
                  <option value="all">All suppliers</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <AppTable
              data={purchaseTotals.filtered}
              columns={invoiceCols}
              rowKey={(r) => r.id}
              emptyMessage="No purchase invoices found."
            />
          </div>
        </div>
      )}

      {subTab === "purchase-orders" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-foreground">Purchase orders</h1>
              <p className="text-xs text-muted-foreground">
                {purchaseOrders.length} open order(s) &middot; Receive opens purchase entry filled from the order.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setNewOrderOpen(true)}
              className="gap-1.5 rounded-xl"
            >
              <Plus className="h-4 w-4" />
              <span>New order</span>
            </Button>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { id: "open", label: `Open (${purchaseOrders.length})` },
                { id: "draft", label: `Draft (${purchaseOrders.filter((x) => x.status === "Draft").length})` },
                { id: "sent", label: `Sent (${purchaseOrders.filter((x) => x.status === "Sent").length})` },
                { id: "all", label: `All (${purchaseOrders.length})` },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setPoStatusFilter(st.id)}
                  className={`rounded-full px-3.5 py-1.5 font-semibold ${
                    poStatusFilter === st.id
                      ? "bg-[#e8eefd] text-[#2f55c9]"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <Input
              value={poSearch}
              onChange={(e) => setPoSearch(e.target.value)}
              placeholder="Search supplier or PO no."
              className="max-w-sm"
            />

            <AppTable
              data={purchaseOrders.filter(
                (po) =>
                  !poSearch.trim() ||
                  `${po.poNumber} ${po.supplierName}`
                    .toLowerCase()
                    .includes(poSearch.trim().toLowerCase())
              )}
              columns={poCols}
              rowKey={(r) => r.id}
              emptyMessage="No purchase orders yet. Make one with New order or Short book."
            />
          </div>
        </div>
      )}

      {subTab === "short-book" && (
        <div className="space-y-5">
          <div>
            <h1 className="text-xl font-bold text-foreground">Short book</h1>
            <p className="text-xs text-muted-foreground">
              Items to order: low stock, asked for at the counter, not available for a prescription or indent, or added by hand.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAddShortOpen(true)}
                className="gap-1.5 rounded-xl"
              >
                <Plus className="h-4 w-4" />
                <span>Add item</span>
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const count = createPurchaseOrdersFromShortBook();
                  onToast(
                    count > 0
                      ? `Created ${count} draft purchase order(s) grouped by supplier`
                      : "Tick at least one item in Short book first"
                  );
                }}
                className="gap-1.5 rounded-xl"
              >
                <span>
                  Create purchase orders ({selectedSuppliersCount} supplier
                  {selectedSuppliersCount === 1 ? "" : "s"})
                </span>
              </Button>
            </div>
          </div>

          <MetricStrip
            items={[
              {
                id: "sb",
                label: "In the short book",
                value: shortBook.length,
                icon: <ClipboardList className="h-4 w-4" />,
              },
              {
                id: "ro",
                label: "Below reorder level",
                value: shortBook.filter((x) => x.source === "Reorder").length,
                icon: <AlertTriangle className="h-4 w-4 text-[var(--fy-amber)]" />,
              },
              {
                id: "ask",
                label: "Asked for, not stocked",
                value: shortBook.filter((x) => x.source !== "Reorder").length,
                icon: <Package className="h-4 w-4" />,
              },
              {
                id: "on",
                label: "Already on order",
                value: purchaseOrders.length,
                icon: <Truck className="h-4 w-4" />,
              },
            ]}
          />

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {["all", "reorder", "counter", "prescription", "indent", "manual"].map(
                  (f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSbFilter(f)}
                      className={`rounded-full px-3 py-1 font-semibold capitalize ${
                        sbFilter === f
                          ? "bg-[#e8eefd] text-[#2f55c9]"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {f}
                    </button>
                  )
                )}
              </div>
              <Input
                value={sbSearch}
                onChange={(e) => setSbSearch(e.target.value)}
                placeholder="Search product, salt or..."
                className="max-w-xs"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] text-muted-foreground">
                    <th className="w-8 py-2" />
                    <th className="py-2">Product</th>
                    <th className="py-2">Why</th>
                    <th className="py-2">Stock</th>
                    <th className="py-2">Sold 30 d</th>
                    <th className="py-2">Order qty</th>
                    <th className="py-2">Supplier</th>
                    <th className="py-2 text-right">Last rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredShortBook.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={(e) =>
                            setShortBook((prev) =>
                              prev.map((x) =>
                                x.id === row.id
                                  ? { ...x, selected: e.target.checked }
                                  : x
                              )
                            )
                          }
                          className="accent-[#2f55c9]"
                        />
                      </td>
                      <td className="py-2.5">
                        <div className="font-semibold text-foreground">{row.name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {row.generic} &middot; {row.rack}
                        </div>
                      </td>
                      <td className="py-2.5">
                        <StatusBadge label="Below reorder level" tone="amber" />
                      </td>
                      <td className="py-2.5">
                        <div className="font-semibold">
                          {row.stock} {row.unit}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Reorder at {row.reorderLevel}
                        </div>
                      </td>
                      <td className="py-2.5">{row.sold30d}</td>
                      <td className="py-2.5">
                        <Input
                          type="number"
                          min={1}
                          value={row.orderQty}
                          onChange={(e) =>
                            setShortBook((prev) =>
                              prev.map((x) =>
                                x.id === row.id
                                  ? { ...x, orderQty: Math.max(1, Number(e.target.value) || 1) }
                                  : x
                              )
                            )
                          }
                          className="h-8 w-20 text-xs"
                        />
                      </td>
                      <td className="py-2.5">
                        <select
                          value={row.supplierName}
                          onChange={(e) =>
                            setShortBook((prev) =>
                              prev.map((x) =>
                                x.id === row.id
                                  ? { ...x, supplierName: e.target.value }
                                  : x
                              )
                            )
                          }
                          className="h-8 rounded-lg border border-border bg-card px-2 text-xs"
                        >
                          {suppliers.map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 text-right font-semibold">
                        {money(row.lastRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(subTab === "supplier-dues" || subTab === "suppliers") && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-foreground">
                {subTab === "supplier-dues" ? "Supplier dues" : "Suppliers"}
              </h1>
              <p className="text-xs text-muted-foreground">
                Manage pharmacy distributors, GSTINs, credit terms, and payables.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setNewSupplierOpen(true)}
              className="gap-1.5 rounded-xl"
            >
              <Plus className="h-4 w-4" />
              <span>Add supplier</span>
            </Button>
          </div>
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <AppTable
              data={suppliers}
              columns={supplierCols}
              rowKey={(r) => r.id}
              emptyMessage="No suppliers registered."
            />
          </div>
        </div>
      )}

      {(subTab === "expiry-returns" || subTab === "purchase-return") && (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <AlertTriangle className="h-4 w-4 text-[var(--fy-amber)]" />
            <span>
              {subTab === "expiry-returns"
                ? "Near-expiry supplier returns"
                : "Purchase return debit notes"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            No purchase returns recorded in the current period. Pick expired or slow-moving batches from Stock &rarr; Batch &amp; expiry to prepare a supplier debit note.
          </p>
        </div>
      )}

      <AppFormModal
        open={newPurchaseOpen}
        onClose={() => setNewPurchaseOpen(false)}
        title="New purchase entry"
        subtitle="Record supplier invoice and add stock batch immediately"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recordPurchaseInvoice({
              supplierId: puSupId,
              invoiceNo: puInvNo,
              store: puStore,
              medicineId: puMedId,
              batchNo: puBatch || `B${Date.now().toString().slice(-4)}`,
              expiryDate: puExp,
              qty: Math.max(1, Number(puQty) || 1),
              purchaseRate: Math.max(1, Number(puRate) || 1),
              mrp: Math.max(1, Number(puMrp) || 1),
              paymentMode: puMode,
            });
            setNewPurchaseOpen(false);
            onToast("Purchase invoice saved & stock batch credited");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Supplier
              </label>
              <select
                value={puSupId}
                onChange={(e) => setPuSupId(e.target.value)}
                className="h-9 w-full rounded-xl border border-border bg-card px-3"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Supplier Invoice No.
              </label>
              <Input
                value={puInvNo}
                onChange={(e) => setPuInvNo(e.target.value)}
                placeholder="e.g. MLD/26-27/1209"
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Receiving store
              </label>
              <select
                value={puStore}
                onChange={(e) => setPuStore(e.target.value as PharmacyStore)}
                className="h-9 w-full rounded-xl border border-border bg-card px-3"
              >
                {PHARMACY_STORES_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Medicine
              </label>
              <select
                value={puMedId}
                onChange={(e) => setPuMedId(e.target.value)}
                className="h-9 w-full rounded-xl border border-border bg-card px-3"
              >
                {pharmacyInventory.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Batch No.
              </label>
              <Input
                value={puBatch}
                onChange={(e) => setPuBatch(e.target.value)}
                placeholder="B26-44"
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Expiry (YYYY-MM)
              </label>
              <Input
                type="month"
                value={puExp}
                onChange={(e) => setPuExp(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Qty received
              </label>
              <Input
                type="number"
                min={1}
                value={puQty}
                onChange={(e) => setPuQty(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-muted-foreground">
                Cost / MRP ({config.currencySymbol})
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  value={puRate}
                  onChange={(e) => setPuRate(e.target.value)}
                  placeholder="Cost"
                />
                <Input
                  type="number"
                  value={puMrp}
                  onChange={(e) => setPuMrp(e.target.value)}
                  placeholder="MRP"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-semibold text-muted-foreground">
                Payment terms
              </label>
              <select
                value={puMode}
                onChange={(e) =>
                  setPuMode(e.target.value as "Credit" | "Cash" | "Bank" | "UPI")
                }
                className="h-9 w-full rounded-xl border border-border bg-card px-3"
              >
                <option value="Credit">Credit</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
                <option value="UPI">UPI</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewPurchaseOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save purchase</Button>
          </div>
        </form>
      </AppFormModal>

      <AppFormModal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        title="New purchase order"
        subtitle="Send a new PO to a pharmacy supplier"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const po = createManualPo({
              supplierName: poSupName,
              itemsCount: Math.max(1, Number(poItemCount) || 1),
              amount: Math.max(0, Number(poEstAmt) || 0),
            });
            setNewOrderOpen(false);
            onToast(`Created purchase order ${po}`);
          }}
          className="space-y-4 p-5 text-xs"
        >
          <select
            value={poSupName}
            onChange={(e) => setPoSupName(e.target.value)}
            className="h-9 w-full rounded-xl border border-border bg-card px-3"
          >
            {suppliers.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              value={poItemCount}
              onChange={(e) => setPoItemCount(e.target.value)}
              placeholder="Items"
            />
            <Input
              type="number"
              value={poEstAmt}
              onChange={(e) => setPoEstAmt(e.target.value)}
              placeholder="Estimated amount"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewOrderOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create PO</Button>
          </div>
        </form>
      </AppFormModal>

      <AppFormModal
        open={newSupplierOpen}
        onClose={() => setNewSupplierOpen(false)}
        title="Add supplier"
        subtitle="Register distributor details for purchases & short book"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addSupplier({
              name: supName.trim() || "New Distributor",
              gstin: supGstin.trim() || "27AAAAA0000A1Z5",
              mobile: supMobile.trim() || "9800000000",
              creditDays: Number(supCreditDays) || 30,
            });
            setSupName("");
            setSupGstin("");
            setSupMobile("");
            setNewSupplierOpen(false);
            onToast("Supplier registered");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <Input
            value={supName}
            onChange={(e) => setSupName(e.target.value)}
            placeholder="Supplier name *"
            required
          />
          <Input
            value={supGstin}
            onChange={(e) => setSupGstin(e.target.value)}
            placeholder="GSTIN"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              value={supMobile}
              onChange={(e) => setSupMobile(e.target.value)}
              placeholder="Mobile"
            />
            <Input
              type="number"
              value={supCreditDays}
              onChange={(e) => setSupCreditDays(e.target.value)}
              placeholder="Credit days"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setNewSupplierOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save supplier</Button>
          </div>
        </form>
      </AppFormModal>

      <AppFormModal
        open={addShortOpen}
        onClose={() => setAddShortOpen(false)}
        title="Add item to short book"
        subtitle="Queue a low-stock or requested medicine for ordering"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addShortBookItem(sbMedId, Math.max(1, Number(sbQty) || 10));
            setAddShortOpen(false);
            onToast("Item added to short book");
          }}
          className="space-y-4 p-5 text-xs"
        >
          <select
            value={sbMedId}
            onChange={(e) => setSbMedId(e.target.value)}
            className="h-9 w-full rounded-xl border border-border bg-card px-3"
          >
            {pharmacyInventory.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} (Stock {m.stock})
              </option>
            ))}
          </select>
          <Input
            type="number"
            min={1}
            value={sbQty}
            onChange={(e) => setSbQty(e.target.value)}
            placeholder="Order quantity"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAddShortOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add to short book</Button>
          </div>
        </form>
      </AppFormModal>
    </div>
  );
}
