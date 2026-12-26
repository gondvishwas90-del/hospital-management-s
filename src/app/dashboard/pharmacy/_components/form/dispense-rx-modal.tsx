"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Pill, Printer } from "lucide-react";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { formatMoney } from "@/lib/utils";
import type { BillingPaymentMode, PharmacyRxQueueItem } from "@/types/hms.types";

const PAY_MODES: BillingPaymentMode[] = ["Cash", "Card", "UPI", "Cheque"];

export function DispenseRxModal({
  rx,
  onClose,
  onDispensed,
}: {
  rx: PharmacyRxQueueItem;
  onClose: () => void;
  onDispensed: (billNumber: string | undefined, patientName: string) => void;
}) {
  const { config, pharmacyInventory, dispensePrescription } = usePharmacy();
  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [lineEdits, setLineEdits] = useState(() =>
    rx.items.map((it) => {
      const inv = pharmacyInventory.find((m) => m.id === it.medicineId);
      const firstBatch = inv?.batches[0]?.batchNo ?? "";
      return {
        lineId: it.id,
        dispenseQty: Math.min(it.prescribedQty - it.dispensedQty, inv?.stock ?? 0),
        batchNo: it.batchNo ?? firstBatch,
        substituteOpen: false,
        substituteName: it.substituteName ?? "",
        substituteReason: it.substituteReason ?? "",
      };
    })
  );
  const [discount, setDiscount] = useState("0");
  const [paymentMode, setPaymentMode] = useState<BillingPaymentMode>("Cash");

  const subTotal = useMemo(() => {
    return rx.items.reduce((sum, it, idx) => {
      const qty = lineEdits[idx]?.dispenseQty ?? 0;
      const lineTotal = qty * it.unitPrice * (1 + it.gstPercent / 100);
      return sum + Math.round(lineTotal * 100) / 100;
    }, 0);
  }, [lineEdits, rx.items]);

  const discNum = Math.min(subTotal, Math.max(0, Number(discount) || 0));
  const netPayable = Math.max(0, Math.round((subTotal - discNum) * 100) / 100);
  const [amountPaid, setAmountPaid] = useState(String(netPayable));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bill = dispensePrescription({
      rxId: rx.id,
      lines: lineEdits.map((l) => ({
        lineId: l.lineId,
        dispenseQty: l.dispenseQty,
        batchNo: l.batchNo,
        substituteName: l.substituteName || undefined,
        substituteReason: l.substituteReason || undefined,
      })),
      paymentMode,
      discount: discNum,
      amountPaid: Number(amountPaid) || 0,
    });
    onDispensed(bill?.billNumber, rx.patientName);
    onClose();
  };

  return (
    <AppFormModal
      open
      onClose={onClose}
      title={`Dispense · ${rx.rxNumber}`}
      subtitle={`${rx.patientName} (${rx.uhid}) · ${rx.doctorName} (${rx.department})`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <Pill className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-4 overflow-y-auto p-5 text-xs">
        {rx.hasScannedRx && (
          <div className="rounded-xl bg-[var(--fy-soft)] px-3.5 py-2.5 text-[var(--fy-text)]">
            <strong>Scanned prescription attached</strong> — doctor uploaded handwritten Rx photo.
          </div>
        )}

        <div className="space-y-3">
          {rx.items.map((it, idx) => {
            const inv = pharmacyInventory.find((m) => m.id === it.medicineId);
            const edit = lineEdits[idx];
            const remaining = Math.max(0, it.prescribedQty - it.dispensedQty);
            const stock = inv?.stock ?? 0;

            return (
              <div
                key={it.id}
                className="rounded-2xl border border-border bg-muted/40 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-foreground">{it.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {it.dose} · {it.frequency} · {it.days} days (Prescribed {remaining})
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={`Stock ${stock}`}
                      tone={stock === 0 ? "red" : stock <= (inv?.reorderLevel ?? 10) ? "amber" : "green"}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setLineEdits((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, substituteOpen: !x.substituteOpen } : x
                          )
                        )
                      }
                      className="rounded-full bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-[var(--fy-soft)]"
                    >
                      Substitute
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[10.5px] font-semibold text-muted-foreground">
                      Batch
                    </label>
                    <select
                      value={edit.batchNo}
                      onChange={(e) =>
                        setLineEdits((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, batchNo: e.target.value } : x))
                        )
                      }
                      className="w-full rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs"
                    >
                      {inv && inv.batches.length > 0 ? (
                        inv.batches.map((b) => (
                          <option key={b.id} value={b.batchNo}>
                            {b.batchNo} (Exp {b.expiryDate} · {b.qtyAvailable})
                          </option>
                        ))
                      ) : (
                        <option value="">Out of stock</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10.5px] font-semibold text-muted-foreground">
                      Issue qty
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={remaining}
                      value={edit.dispenseQty}
                      onChange={(e) => {
                        const q = Math.max(0, Math.min(remaining, Number(e.target.value) || 0));
                        setLineEdits((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, dispenseQty: q } : x))
                        );
                      }}
                      className="border-border bg-card"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[10.5px] font-semibold text-muted-foreground">
                      Rate + GST {it.gstPercent}%
                    </label>
                    <div className="rounded-xl bg-card px-3 py-2 font-semibold text-foreground">
                      {money(it.unitPrice)}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[10.5px] font-semibold text-muted-foreground">
                      Line total
                    </label>
                    <div className="rounded-xl bg-card px-3 py-2 font-bold text-[var(--fy-text)]">
                      {money(edit.dispenseQty * it.unitPrice * (1 + it.gstPercent / 100))}
                    </div>
                  </div>
                </div>

                {edit.substituteOpen && (
                  <div className="grid grid-cols-1 gap-2 border-t border-border pt-2.5 sm:grid-cols-2">
                    <Input
                      value={edit.substituteName}
                      onChange={(e) =>
                        setLineEdits((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, substituteName: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Generic / brand substitute"
                      className="border-border bg-card"
                    />
                    <Input
                      value={edit.substituteReason}
                      onChange={(e) =>
                        setLineEdits((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, substituteReason: e.target.value } : x
                          )
                        )
                      }
                      placeholder="Reason (e.g. Same salt / out of stock)"
                      className="border-border bg-card"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl bg-muted p-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block font-semibold text-muted-foreground">Discount</label>
            <Input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="border-border bg-card"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-muted-foreground">Amount received</label>
            <Input
              type="number"
              min={0}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="border-border bg-card"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-muted-foreground">Payment mode</label>
            <div className="grid grid-cols-2 gap-1">
              {PAY_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMode(m)}
                  className={`rounded-full py-1 text-[11px] font-semibold ${
                    paymentMode === m ? "fy-primary text-[#f2f8f4]" : "bg-card text-muted-foreground"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-sm font-bold text-foreground">
            Net payable: <span className="text-[var(--fy-text)]">{money(netPayable)}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              <span>Print label</span>
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Dispense &amp; bill</span>
            </Button>
          </div>
        </div>
      </form>
    </AppFormModal>
  );
}
