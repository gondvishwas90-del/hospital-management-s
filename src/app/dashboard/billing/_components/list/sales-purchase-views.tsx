"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBilling } from "@/features/billing/hooks/use-billing";
import type { BillingScreenId } from "@/features/billing/types/billing.types";
import { searchMedicinesCatalog } from "@/features/doctor/services/doctor.service";
import { INITIAL_ACCOUNTS_LEDGER, MEDICINES_MASTER } from "@/lib/data/hms-seed";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type {
  BillingPaymentMode,
  MedicineMasterItem,
  PurchaseInvoiceRecord,
} from "@/types/hms.types";

export function SalesPurchaseStockViews({
  screen,
  onSelectScreen,
  onToast,
}: {
  screen: Extract<
    BillingScreenId,
    | "sale"
    | "sale-return"
    | "purchase"
    | "purchase-return"
    | "stock-summary"
    | "stock-movement"
    | "stock-transfer"
  >;
  onSelectScreen: (s: BillingScreenId) => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    patients,
    bills,
    suppliers,
    purchases,
    saveBillOrDraft,
    recordPurchaseInvoice,
  } = useBilling();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  // Counter Sale form
  const [salePatientId, setSalePatientId] = useState(patients[0]?.id ?? "");
  const [prodQuery, setProdQuery] = useState("");
  const [saleCart, setSaleCart] = useState<Array<{ med: MedicineMasterItem; qty: number; rate: number }>>([]);
  const [saleDiscount, setSaleDiscount] = useState("0");
  const [saleMode, setSaleMode] = useState<BillingPaymentMode>("Cash");
  const [saleReceived, setSaleReceived] = useState("0");

  // New purchase modal
  const [newPurchaseOpen, setNewPurchaseOpen] = useState(false);
  const [purSupplierId, setPurSupplierId] = useState(suppliers[0]?.id ?? "");
  const [purInvoice, setPurInvoice] = useState("");
  const [purItems, setPurItems] = useState("5");
  const [purTaxable, setPurTaxable] = useState("");
  const [purGst, setPurGst] = useState("");
  const [purPayType, setPurPayType] = useState<"Credit" | "Cash" | "Bank">("Credit");

  const prodSuggestions = useMemo(() => searchMedicinesCatalog(prodQuery), [prodQuery]);
  const counterSalesToday = useMemo(
    () =>
      bills.filter(
        (b) =>
          b.date === TODAY_ISO &&
          b.status !== "Draft" &&
          b.items.some((i) => i.category === "Pharmacy")
      ),
    [bills]
  );

  if (screen === "sale") {
    const taxable = saleCart.reduce((s, l) => s + l.qty * l.rate, 0);
    const gst = Math.round(taxable * 0.12 * 100) / 100;
    const disc = Math.min(taxable + gst, Math.max(0, Number(saleDiscount) || 0));
    const total = Math.max(0, Math.round((taxable + gst - disc) * 100) / 100);

    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Counter Sale"
          subtitle="Direct pharmacy & OTC counter billing. Enter next · Ctrl+S save"
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4 text-xs xl:col-span-7">
            <h3 className="text-sm font-bold text-foreground">New sale</h3>
            <SelectField
              label="Patient (UHID, name or mobile)"
              value={salePatientId}
              placeholder=""
              onChange={setSalePatientId}
              options={patients.map((p) => ({
                value: p.id,
                label: `${p.fullName} (${p.uhid}) · ${p.mobile}`,
              }))}
            />

            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Add product (name or generic)
              </label>
              <Input
                value={prodQuery}
                onChange={(e) => setProdQuery(e.target.value)}
                placeholder="Search medicine..."
                className="border-border bg-muted"
              />
              {prodQuery.trim() && prodSuggestions.length > 0 && (
                <div className="mt-1.5 divide-y divide-border/70 rounded-xl border border-border bg-muted/60">
                  {prodSuggestions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        const rate = 60;
                        const next = [...saleCart, { med: m, qty: 1, rate }];
                        setSaleCart(next);
                        const t = next.reduce((s, l) => s + l.qty * l.rate, 0);
                        setSaleReceived(String(Math.round(t * 1.12 * 100) / 100));
                        setProdQuery("");
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--fy-soft)]"
                    >
                      <span className="font-semibold text-foreground">
                        {m.name} ({m.generic})
                      </span>
                      <span className="text-muted-foreground">Stock {m.stock}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {saleCart.length > 0 && (
              <div className="divide-y divide-border/70 rounded-xl border border-border">
                {saleCart.map((l, idx) => (
                  <div key={idx} className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="font-bold text-foreground">{l.med.name}</div>
                      <div className="text-muted-foreground">
                        Qty {l.qty} × {money(l.rate)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSaleCart((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-full p-1 text-[var(--fy-rose)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                min={0}
                value={saleDiscount}
                onChange={(e) => setSaleDiscount(e.target.value)}
                placeholder="Discount"
                className="border-border bg-muted"
              />
              <Input
                type="number"
                min={0}
                value={saleReceived}
                onChange={(e) => setSaleReceived(e.target.value)}
                placeholder="Amount received (0 = due)"
                className="border-border bg-muted"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted p-3.5">
              <div>
                <div>Taxable: {money(taxable)} · GST (12%): {money(gst)}</div>
                <div className="text-sm font-bold text-foreground">Bill total: {money(total)}</div>
              </div>
              <div className="flex gap-1.5">
                {(["Cash", "Card", "UPI", "Cheque"] as BillingPaymentMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSaleMode(m)}
                    className={`rounded-full px-2.5 py-1 font-semibold ${
                      saleMode === m ? "fy-primary text-[#f2f8f4]" : "bg-card text-muted-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <Button
              className="w-full"
              onClick={() => {
                if (saleCart.length === 0) return;
                const saved = saveBillOrDraft({
                  patientId: salePatientId,
                  items: saleCart.map((c, idx) => ({
                    id: `sc_${idx}_${Date.now()}`,
                    serviceId: c.med.id,
                    serviceName: c.med.name,
                    category: "Pharmacy",
                    qty: c.qty,
                    rate: c.rate,
                    discount: 0,
                    gstPercent: 12,
                  })),
                  subTotal: taxable + gst,
                  discountValue: disc,
                  discountUnit: "flat",
                  discountAmount: disc,
                  netPayable: total,
                  amountReceived: Number(saleReceived) || 0,
                  paymentMode: saleMode,
                });
                if (saved) {
                  setSaleCart([]);
                  setSaleDiscount("0");
                  setSaleReceived("0");
                  onToast(`Counter sale ${saved.billNumber} saved`);
                }
              }}
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Save counter sale</span>
            </Button>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
            <h3 className="mb-3 text-sm font-bold text-foreground">
              Today&apos;s counter sales ({counterSalesToday.length})
            </h3>
            {counterSalesToday.length === 0 ? (
              <EmptyState
                icon={<ShoppingCart className="h-7 w-7 opacity-40" />}
                message="No counter sales saved today."
              />
            ) : (
              <div className="divide-y divide-border/70 text-xs">
                {counterSalesToday.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <div className="font-bold text-foreground">
                        {b.billNumber} · {b.patientName}
                      </div>
                      <div className="text-muted-foreground">{b.paymentMode} · {b.time}</div>
                    </div>
                    <span className="font-bold text-[var(--fy-text)]">{money(b.netPayable)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (screen === "purchase") {
    const totalPur = purchases.reduce((s, p) => s + p.netTotal, 0);
    const totalGst = purchases.reduce((s, p) => s + p.gstAmount, 0);
    const totalPayable = suppliers.reduce((s, sp) => s + sp.payableAmount, 0);
    const cols: AppTableColumn<PurchaseInvoiceRecord>[] = [
      { key: "date", header: "Date", render: (p) => p.date },
      { key: "no", header: "Purchase", render: (p) => <span className="font-bold">{p.purchaseNumber}</span> },
      { key: "sup", header: "Supplier", render: (p) => p.supplierName },
      { key: "inv", header: "Invoice", render: (p) => p.invoiceNumber },
      { key: "items", header: "Items", align: "center", render: (p) => p.itemsCount },
      { key: "tax", header: "Taxable", render: (p) => money(p.taxableValue) },
      { key: "gst", header: "GST", render: (p) => money(p.gstAmount) },
      { key: "net", header: "Net", render: (p) => <span className="font-bold">{money(p.netTotal)}</span> },
      { key: "pay", header: "Payment", render: (p) => <StatusBadge label={p.paymentType} tone="amber" /> },
    ];

    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Purchase register"
          subtitle="Supplier stock invoices, GST input credit & payables"
          actions={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => onSelectScreen("purchase-return")}>
                Purchase return
              </Button>
              <Button onClick={() => setNewPurchaseOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                <span>New purchase</span>
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Purchases", value: `${money(totalPur)} (${purchases.length} inv)` },
            { label: "GST input", value: money(totalGst) },
            { label: "Returned to suppliers", value: money(0) },
            { label: "Payable to suppliers", value: money(totalPayable) },
          ].map((k) => (
            <div key={k.label} className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
              <div className="text-[11px] text-muted-foreground">{k.label}</div>
              <div className="mt-1 text-base font-bold text-foreground">{k.value}</div>
            </div>
          ))}
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <AppTable data={purchases} columns={cols} rowKey={(p) => p.id} />
        </div>

        {newPurchaseOpen && (
          <AppFormModal
            open
            onClose={() => setNewPurchaseOpen(false)}
            title="New purchase invoice"
            maxWidth="max-w-md"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const tax = Number(purTaxable) || 0;
                const gst = Number(purGst) || 0;
                if (tax <= 0) return;
                const created = recordPurchaseInvoice({
                  supplierId: purSupplierId,
                  invoiceNumber: purInvoice,
                  itemsCount: Number(purItems) || 1,
                  taxableValue: tax,
                  gstAmount: gst,
                  paymentType: purPayType,
                });
                if (created) {
                  setNewPurchaseOpen(false);
                  onToast(`Recorded purchase ${created.purchaseNumber}`);
                }
              }}
              className="space-y-3.5 p-5 text-xs"
            >
              <SelectField
                label="Supplier *"
                value={purSupplierId}
                placeholder=""
                onChange={setPurSupplierId}
                options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={purInvoice}
                  onChange={(e) => setPurInvoice(e.target.value)}
                  placeholder="Supplier invoice no."
                  className="border-border bg-muted"
                />
                <Input
                  type="number"
                  min={1}
                  value={purItems}
                  onChange={(e) => setPurItems(e.target.value)}
                  placeholder="Items count"
                  className="border-border bg-muted"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  min={1}
                  required
                  value={purTaxable}
                  onChange={(e) => setPurTaxable(e.target.value)}
                  placeholder="Taxable value *"
                  className="border-border bg-muted"
                />
                <Input
                  type="number"
                  min={0}
                  value={purGst}
                  onChange={(e) => setPurGst(e.target.value)}
                  placeholder="GST amount"
                  className="border-border bg-muted"
                />
              </div>
              <SelectField
                label="Payment terms"
                value={purPayType}
                placeholder=""
                onChange={(v) => setPurPayType(v as "Credit" | "Cash" | "Bank")}
                options={["Credit", "Cash", "Bank"]}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setNewPurchaseOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save purchase</Button>
              </div>
            </form>
          </AppFormModal>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={
          screen === "stock-summary"
            ? "Stock summary"
            : screen === "stock-movement"
            ? "Stock movement"
            : screen === "stock-transfer"
            ? "Stock transfer"
            : screen === "sale-return"
            ? "Sale return"
            : "Purchase return"
        }
        subtitle={
          screen.startsWith("stock")
            ? `Total stock value at cost: ${money(INITIAL_ACCOUNTS_LEDGER.stockValueAtCost)}`
            : "Debit & credit return vouchers synced with party balances"
        }
      />

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        {screen.startsWith("stock") ? (
          <AppTable
            data={MEDICINES_MASTER}
            rowKey={(m) => m.id}
            columns={[
              { key: "name", header: "Medicine", render: (m) => <span className="font-bold">{m.name}</span> },
              { key: "gen", header: "Generic", render: (m) => m.generic },
              { key: "form", header: "Form", render: (m) => `${m.strength} · ${m.form}` },
              { key: "stock", header: "Current Stock", align: "center", render: (m) => m.stock },
              {
                key: "status",
                header: "Level",
                render: (m) => (
                  <StatusBadge
                    label={m.stock <= m.reorderLevel ? "Low stock" : "Healthy"}
                    tone={m.stock <= m.reorderLevel ? "red" : "green"}
                  />
                ),
              },
            ]}
          />
        ) : (
          <EmptyState
            icon={
              screen.includes("return") ? (
                <ArrowLeftRight className="h-8 w-8 opacity-40" />
              ) : (
                <Package className="h-8 w-8 opacity-40" />
              )
            }
            message={`No ${screen.replace("-", " ")} entries recorded yet.`}
          />
        )}
      </div>
    </div>
  );
}
