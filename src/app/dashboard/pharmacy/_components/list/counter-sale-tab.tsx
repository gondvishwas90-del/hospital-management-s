"use client";

import React, { useMemo, useState } from "react";
import { RefreshCcw, ShoppingCart, Trash2 } from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type {
  BillingPaymentMode,
  PharmacyMedicineItem,
  PharmacyReturnRecord,
} from "@/types/hms.types";

export function CounterAndReturnsTab({
  mode,
  onToast,
}: {
  mode: "counter-sale" | "returns";
  onToast: (msg: string) => void;
}) {
  const {
    config,
    patients,
    bills,
    pharmacyInventory,
    pharmacyReturns,
    saveBillOrDraft,
    recordPharmacyReturn,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  // Counter sale state
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [medQuery, setMedQuery] = useState("");
  const [cart, setCart] = useState<Array<{ med: PharmacyMedicineItem; qty: number }>>([]);
  const [payMode, setPayMode] = useState<BillingPaymentMode>("Cash");

  // Return state
  const [retParty, setRetParty] = useState("");
  const [retSource, setRetSource] = useState<"Counter" | "Ward Return">("Counter");
  const [retMedId, setRetMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [retQty, setRetQty] = useState("1");
  const [retRefund, setRetRefund] = useState("50");
  const [retReason, setRetReason] = useState("");

  const suggestions = useMemo(() => {
    const q = medQuery.trim().toLowerCase();
    if (!q) return [];
    return pharmacyInventory
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) || m.generic.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [medQuery, pharmacyInventory]);

  const pharmacySalesToday = useMemo(
    () =>
      bills.filter(
        (b) =>
          b.date === TODAY_ISO &&
          b.status !== "Draft" &&
          b.items.some((i) => i.category === "Pharmacy")
      ),
    [bills]
  );

  if (mode === "returns") {
    const cols: AppTableColumn<PharmacyReturnRecord>[] = [
      { key: "no", header: "Return No.", render: (r) => <span className="font-bold">{r.returnNumber}</span> },
      { key: "date", header: "Date", render: (r) => r.date },
      { key: "src", header: "Source", render: (r) => r.source },
      { key: "party", header: "Patient / Ward", render: (r) => r.partyName },
      { key: "med", header: "Medicine", render: (r) => `${r.medicineName} × ${r.qty}` },
      { key: "refund", header: "Refunded", align: "right", render: (r) => money(r.refundAmount) },
    ];

    return (
      <div className="space-y-5">
        <PageHeader
          title="Pharmacy & Ward Returns"
          subtitle="Restock unused ward strips or counter medicine returns & refund vouchers"
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                recordPharmacyReturn({
                  partyName: retParty,
                  source: retSource,
                  medicineId: retMedId,
                  qty: Number(retQty) || 1,
                  refundAmount: Number(retRefund) || 0,
                  reason: retReason || "Unused medicine returned",
                });
                setRetParty("");
                setRetReason("");
                onToast("Medicine return logged & restocked");
              }}
              className="space-y-3.5 text-xs"
            >
              <h3 className="text-sm font-bold text-foreground">Accept medicine return</h3>
              <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                {(["Counter", "Ward Return"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRetSource(s)}
                    className={`rounded-full px-3.5 py-1 ${
                      retSource === s ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <Input
                value={retParty}
                onChange={(e) => setRetParty(e.target.value)}
                placeholder="Patient name or Ward / Bed"
                className="border-border bg-muted"
              />
              <SelectField
                label="Medicine *"
                value={retMedId}
                placeholder=""
                onChange={setRetMedId}
                options={pharmacyInventory.map((m) => ({ value: m.id, label: m.name }))}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  type="number"
                  min={1}
                  value={retQty}
                  onChange={(e) => setRetQty(e.target.value)}
                  placeholder="Qty"
                  className="border-border bg-muted"
                />
                <Input
                  type="number"
                  min={0}
                  value={retRefund}
                  onChange={(e) => setRetRefund(e.target.value)}
                  placeholder="Refund amount"
                  className="border-border bg-muted"
                />
              </div>
              <Input
                value={retReason}
                onChange={(e) => setRetReason(e.target.value)}
                placeholder="Return reason"
                className="border-border bg-muted"
              />
              <Button type="submit" className="w-full">
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>Accept return &amp; restock</span>
              </Button>
            </form>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
            <h3 className="mb-3 text-sm font-bold text-foreground">Return history</h3>
            <AppTable
              data={pharmacyReturns}
              columns={cols}
              rowKey={(r) => r.id}
              emptyMessage="No pharmacy returns recorded yet."
            />
          </div>
        </div>
      </div>
    );
  }

  const total = cart.reduce(
    (s, c) =>
      s + Math.round(c.qty * c.med.mrp * (1 + c.med.gstPercent / 100) * 100) / 100,
    0
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Pharmacy Counter Sale"
        subtitle="Walk-in OTC medicine sale & instant Pharmacy invoice"
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4 text-xs xl:col-span-7">
          <SelectField
            label="Patient"
            value={patientId}
            placeholder=""
            onChange={setPatientId}
            options={patients.map((p) => ({
              value: p.id,
              label: `${p.fullName} (${p.uhid})`,
            }))}
          />
          <Input
            value={medQuery}
            onChange={(e) => setMedQuery(e.target.value)}
            placeholder="Search medicine to add to counter sale..."
            className="border-border bg-muted"
          />
          {suggestions.length > 0 && (
            <div className="divide-y divide-border/70 rounded-xl border border-border bg-muted/60">
              {suggestions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setCart((prev) => [...prev, { med: m, qty: 1 }]);
                    setMedQuery("");
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--fy-soft)]"
                >
                  <span className="font-bold text-foreground">{m.name}</span>
                  <span>
                    {money(m.mrp)} · Stock {m.stock}
                  </span>
                </button>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="divide-y divide-border/70 rounded-xl border border-border">
              {cart.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between px-3.5 py-2.5">
                  <div>
                    <div className="font-bold text-foreground">{c.med.name}</div>
                    <div className="text-muted-foreground">
                      {money(c.med.mrp)} + {c.med.gstPercent}% GST
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={c.qty}
                      onChange={(e) =>
                        setCart((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x
                          )
                        )
                      }
                      className="w-16 border-border bg-muted"
                    />
                    <button
                      type="button"
                      onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-full p-1 text-[var(--fy-rose)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted p-3.5">
            <span className="text-sm font-bold text-foreground">
              Total payable: <span className="text-[var(--fy-text)]">{money(total)}</span>
            </span>
            <div className="flex gap-1.5">
              {(["Cash", "Card", "UPI", "Cheque"] as BillingPaymentMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMode(m)}
                  className={`rounded-full px-2.5 py-1 font-semibold ${
                    payMode === m ? "fy-primary text-[#f2f8f4]" : "bg-card text-muted-foreground"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <Button
            className="w-full"
            disabled={cart.length === 0}
            onClick={() => {
              const saved = saveBillOrDraft({
                patientId,
                items: cart.map((c, idx) => ({
                  id: `pc_${idx}_${Date.now()}`,
                  serviceId: c.med.id,
                  serviceName: c.med.name,
                  category: "Pharmacy",
                  qty: c.qty,
                  rate: c.med.mrp,
                  discount: 0,
                  gstPercent: c.med.gstPercent,
                })),
                subTotal: total,
                discountValue: 0,
                discountUnit: "flat",
                discountAmount: 0,
                netPayable: total,
                amountReceived: total,
                paymentMode: payMode,
              });
              if (saved) {
                setCart([]);
                onToast(`Pharmacy sale ${saved.billNumber} saved (${money(total)})`);
              }
            }}
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Bill &amp; dispense</span>
          </Button>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
          <h3 className="mb-3 text-sm font-bold text-foreground">
            Dispensed / Counter bills today ({pharmacySalesToday.length})
          </h3>
          <AppTable
            data={pharmacySalesToday}
            rowKey={(b) => b.id}
            emptyMessage="No pharmacy bills generated today yet."
            columns={[
              { key: "no", header: "Bill", render: (b) => <span className="font-bold">{b.billNumber}</span> },
              { key: "pt", header: "Patient", render: (b) => b.patientName },
              { key: "amt", header: "Total", align: "right", render: (b) => money(b.netPayable) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
