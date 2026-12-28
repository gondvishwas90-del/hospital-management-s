"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  PauseCircle,
  Pill,
  Printer,
  RotateCcw,
  ScanBarcode,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import type { PharmacyPosLine } from "@/features/pharmacy/types/pharmacy.types";
import { formatMoney } from "@/lib/utils";
import type { BillingPaymentMode } from "@/types/hms.types";

const PAY_MODES: Array<{ id: BillingPaymentMode | "Credit"; label: string }> = [
  { id: "Cash", label: "Cash" },
  { id: "Card", label: "Card" },
  { id: "UPI", label: "UPI" },
  { id: "Cheque", label: "Cheque" },
  { id: "Credit", label: "Credit (account)" },
];

export function NewSalePos({
  onToast,
  onOpenShortBook,
  onOpenBills,
}: {
  onToast: (msg: string) => void;
  onOpenShortBook: () => void;
  onOpenBills: () => void;
}) {
  const {
    config,
    patients,
    doctorsCatalog,
    bills,
    pharmacyInventory,
    heldBills,
    counterSettings,
    activeStore,
    savePosBill,
    holdPosBill,
    removeHeldBill,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [customerQuery, setCustomerQuery] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState("walkin");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [itemQuery, setItemQuery] = useState("");
  const [lines, setLines] = useState<PharmacyPosLine[]>([]);
  const [discValue, setDiscValue] = useState("");
  const [discMode, setDiscMode] = useState<"₹" | "%">("₹");
  const [reasonNote, setReasonNote] = useState("");
  const [payMode, setPayMode] = useState<BillingPaymentMode | "Credit">("Cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [printAfterSave, setPrintAfterSave] = useState(
    counterSettings.printAfterSave
  );
  const [recallOpen, setRecallOpen] = useState(false);

  const customerRef = useRef<HTMLInputElement>(null);
  const itemRef = useRef<HTMLInputElement>(null);

  const nextBillNo = useMemo(() => {
    const seq =
      bills.filter((b) => b.items.some((i) => i.category === "Pharmacy")).length + 9;
    return `${config.pharmacyPrefix}2026-${String(seq).padStart(5, "0")}`;
  }, [bills, config.pharmacyPrefix]);

  const patientMatches = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter((p) =>
        `${p.fullName} ${p.uhid} ${p.mobile}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [customerQuery, patients]);

  const itemSuggestions = useMemo(() => {
    const q = itemQuery.trim().toLowerCase();
    if (!q) return [];
    return pharmacyInventory
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.generic.toLowerCase().includes(q) ||
          m.hsn.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [itemQuery, pharmacyInventory]);

  const addMedicineLine = (medId: string) => {
    const med = pharmacyInventory.find((m) => m.id === medId);
    if (!med) return;
    const firstBatch = med.batches[0];
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.medicineId === med.id);
      if (idx >= 0) {
        return prev.map((l, i) => (i === idx ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          generic: med.generic,
          batchNo: firstBatch?.batchNo ?? "BATCH-01",
          expiryDate: firstBatch?.expiryDate ?? "2028-06",
          qty: 1,
          mrp: firstBatch?.mrp ?? med.mrp,
          gstPercent: med.gstPercent,
          discountPercent: 0,
        },
      ];
    });
    setItemQuery("");
    itemRef.current?.focus();
  };

  const totals = useMemo(() => {
    const totalQty = lines.reduce((s, l) => s + l.qty, 0);
    let taxable = 0;
    let gst = 0;
    let lineGross = 0;
    for (const l of lines) {
      const gross = l.qty * l.mrp * (1 - l.discountPercent / 100);
      const base = gross / (1 + l.gstPercent / 100);
      taxable += base;
      gst += gross - base;
      lineGross += gross;
    }
    const rawDisc = Number(discValue) || 0;
    const discountAmount =
      discMode === "%"
        ? Math.min(lineGross, (lineGross * rawDisc) / 100)
        : Math.min(lineGross, rawDisc);
    const afterDisc = Math.max(0, lineGross - discountAmount);
    const net = counterSettings.autoRoundOff
      ? Math.round(afterDisc)
      : Math.round(afterDisc * 100) / 100;
    const roundOff = Math.round((net - afterDisc) * 100) / 100;

    return {
      items: lines.length,
      qty: totalQty,
      taxable: Math.round(taxable * 100) / 100,
      gst: Math.round(gst * 100) / 100,
      discount: Math.round(discountAmount * 100) / 100,
      roundOff,
      net,
    };
  }, [counterSettings.autoRoundOff, discMode, discValue, lines]);

  const handleClear = () => {
    setLines([]);
    setSelectedPatientId("walkin");
    setCustomerQuery("");
    setSelectedDoctorId("");
    setDiscValue("");
    setReasonNote("");
    setAmountPaid("");
  };

  const handleHold = () => {
    if (lines.length === 0) return;
    const pt = patients.find((p) => p.id === selectedPatientId);
    const dr = doctorsCatalog.find((d) => d.id === selectedDoctorId);
    holdPosBill({
      label: `${pt?.fullName ?? "Walk-in"} (${lines.length} items)`,
      patientId: selectedPatientId,
      patientName: pt?.fullName ?? "Walk-in customer",
      doctorName: dr?.name ?? "Counter",
      lines,
    });
    handleClear();
    onToast("Bill placed on hold (F5 to recall)");
  };

  const handleSaveAndPrint = () => {
    if (lines.length === 0) {
      onToast("Add at least one medicine before saving");
      return;
    }
    const modeToUse: BillingPaymentMode =
      payMode === "Credit" ? "Cheque" : payMode;
    const paid =
      payMode === "Credit"
        ? 0
        : amountPaid.trim() !== ""
        ? Number(amountPaid) || 0
        : totals.net;

    const bill = savePosBill({
      patientId: selectedPatientId,
      doctorId: selectedDoctorId,
      lines,
      billDiscountAmount: totals.discount,
      paymentMode: modeToUse,
      amountPaid: paid,
      note:
        payMode === "Credit"
          ? `Credit account · ${reasonNote}`.trim()
          : reasonNote,
    });
    handleClear();
    const num = bill?.billNumber ?? nextBillNo;
    onToast(
      printAfterSave
        ? `Saved & queued ${counterSettings.paperSize} print for ${num}`
        : `Saved pharmacy bill ${num}`
    );
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        handleClear();
        itemRef.current?.focus();
      } else if (e.key === "F3") {
        e.preventDefault();
        customerRef.current?.focus();
      } else if (e.key === "F4") {
        e.preventDefault();
        handleHold();
      } else if (e.key === "F5") {
        e.preventDefault();
        setRecallOpen(true);
      } else if (e.key === "F9") {
        e.preventDefault();
        onOpenShortBook();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSaveAndPrint();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  return (
    <div className="flex min-h-[calc(100dvh-160px)] flex-col gap-4">
      {/* POS header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8eefd] text-[#2f55c9]">
            <Pill className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg font-bold text-foreground">New sale</h1>
            <span className="rounded-full bg-[#e8eefd] px-3 py-1 text-xs font-semibold text-[#2f55c9]">
              Billing from {activeStore === "All" ? "Pharmacy" : activeStore}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setRecallOpen(true)}
            className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)]"
          >
            <PauseCircle className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Held ({heldBills.length})</span>
          </button>

          <div className="text-xs text-muted-foreground">
            Bill no <span className="font-bold text-foreground">{nextBillNo}</span>
          </div>
        </div>
      </div>

      {/* Customer & Doctor strip */}
      <div className="grid grid-cols-1 gap-3 rounded-[20px] bg-card p-3.5 shadow-[var(--fy-shadow)] md:grid-cols-2">
        <div className="relative">
          <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs">
            <UserRound className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              ref={customerRef}
              type="text"
              value={
                selectedPatientId !== "walkin" && selectedPatient
                  ? `${selectedPatient.fullName} (${selectedPatient.uhid})`
                  : customerQuery
              }
              onChange={(e) => {
                setSelectedPatientId("walkin");
                setCustomerQuery(e.target.value);
              }}
              placeholder="Customer (F3): name, UHID or mobile (or Walk-in)"
              className="w-full bg-transparent text-xs text-foreground outline-none"
            />
            {selectedPatientId !== "walkin" && (
              <button
                type="button"
                onClick={() => {
                  setSelectedPatientId("walkin");
                  setCustomerQuery("");
                }}
                className="text-[11px] font-semibold text-[#2f55c9]"
              >
                Walk-in
              </button>
            )}
          </div>
          {patientMatches.length > 0 && selectedPatientId === "walkin" && (
            <div className="absolute left-0 right-0 top-11 z-30 rounded-xl border border-border bg-card p-1 shadow-[var(--fy-pop)]">
              {patientMatches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPatientId(p.id);
                    setCustomerQuery("");
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-muted"
                >
                  <span className="font-semibold text-foreground">{p.fullName}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {p.uhid} &middot; {p.mobile}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs">
          <Stethoscope className="h-4 w-4 shrink-0 text-muted-foreground" />
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            aria-label="Doctor"
            className="w-full bg-transparent text-xs text-foreground outline-none"
          >
            <option value="">Doctor (optional / Counter)</option>
            {doctorsCatalog.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.department})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Line items table */}
      <div className="flex-1 rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold text-muted-foreground">
                <th className="w-10 py-2">#</th>
                <th className="py-2">Item (name / salt / code)</th>
                <th className="w-32 py-2">Batch</th>
                <th className="w-24 py-2">Expiry</th>
                <th className="w-24 py-2">Qty</th>
                <th className="w-24 py-2 text-right">MRP</th>
                <th className="w-20 py-2 text-right">Disc %</th>
                <th className="w-28 py-2 text-right">Amount</th>
                <th className="w-10 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {lines.map((line, idx) => {
                const inv = pharmacyInventory.find((m) => m.id === line.medicineId);
                const amount =
                  Math.round(
                    line.qty * line.mrp * (1 - line.discountPercent / 100) * 100
                  ) / 100;
                return (
                  <tr key={line.medicineId}>
                    <td className="py-2.5 text-muted-foreground">{idx + 1}</td>
                    <td className="py-2.5">
                      <div className="font-semibold text-foreground">{line.name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {line.generic} &middot; GST {line.gstPercent}%
                      </div>
                    </td>
                    <td className="py-2.5">
                      <select
                        value={line.batchNo}
                        onChange={(e) => {
                          const b = inv?.batches.find(
                            (x) => x.batchNo === e.target.value
                          );
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx
                                ? {
                                    ...x,
                                    batchNo: e.target.value,
                                    expiryDate: b?.expiryDate ?? x.expiryDate,
                                    mrp: b?.mrp ?? x.mrp,
                                  }
                                : x
                            )
                          );
                        }}
                        className="h-8 rounded-lg border border-border bg-card px-2 text-[11px]"
                      >
                        {(inv?.batches ?? []).map((b) => (
                          <option key={b.id} value={b.batchNo}>
                            {b.batchNo} ({b.qtyAvailable})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 text-muted-foreground">
                      {line.expiryDate}
                    </td>
                    <td className="py-2.5">
                      <Input
                        type="number"
                        min={1}
                        value={line.qty}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx
                                ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) }
                                : x
                            )
                          )
                        }
                        className="h-8 w-20 text-xs"
                      />
                    </td>
                    <td className="py-2.5 text-right font-semibold">
                      {money(line.mrp)}
                    </td>
                    <td className="py-2.5">
                      <Input
                        type="number"
                        min={0}
                        max={counterSettings.maxDiscountPercent}
                        value={line.discountPercent}
                        onChange={(e) =>
                          setLines((prev) =>
                            prev.map((x, i) =>
                              i === idx
                                ? {
                                    ...x,
                                    discountPercent: Math.min(
                                      counterSettings.maxDiscountPercent,
                                      Math.max(0, Number(e.target.value) || 0)
                                    ),
                                  }
                                : x
                            )
                          )
                        }
                        className="h-8 w-16 text-right text-xs"
                      />
                    </td>
                    <td className="py-2.5 text-right font-bold text-foreground">
                      {money(amount)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setLines((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-[var(--fy-rose)]"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {/* Add item search row */}
              <tr>
                <td className="py-3 text-muted-foreground">{lines.length + 1}</td>
                <td colSpan={8} className="relative py-2.5">
                  <div className="flex items-center gap-2 rounded-xl border border-[#2f55c9] px-3 py-2.5">
                    <ScanBarcode className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      ref={itemRef}
                      type="text"
                      value={itemQuery}
                      onChange={(e) => setItemQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && itemSuggestions[0]) {
                          e.preventDefault();
                          addMedicineLine(itemSuggestions[0].id);
                        }
                      }}
                      placeholder="Type item name, salt or manufacturer, or scan the barcode"
                      className="w-full bg-transparent text-xs text-foreground outline-none"
                    />
                  </div>
                  {itemSuggestions.length > 0 && (
                    <div className="mt-1 rounded-xl border border-border bg-card p-1 shadow-[var(--fy-pop)]">
                      {itemSuggestions.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => addMedicineLine(m.id)}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-muted"
                        >
                          <span>
                            <strong className="text-foreground">{m.name}</strong>{" "}
                            <span className="text-muted-foreground">
                              ({m.generic})
                            </span>
                          </span>
                          <span className="font-semibold text-[var(--fy-text)]">
                            {money(m.mrp)} &middot; Stock {m.stock} {m.form}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 3-panel summary + Payment + Save */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] lg:col-span-5">
          <div className="grid grid-cols-6 gap-2 text-center text-[11px] text-muted-foreground">
            <div>
              <div>Items</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {totals.items}
              </div>
            </div>
            <div>
              <div>Qty</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {totals.qty}
              </div>
            </div>
            <div>
              <div>Taxable</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {money(totals.taxable)}
              </div>
            </div>
            <div>
              <div>GST</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {money(totals.gst)}
              </div>
            </div>
            <div>
              <div>Discount</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {money(totals.discount)}
              </div>
            </div>
            <div>
              <div>Round off</div>
              <div className="mt-0.5 text-sm font-bold text-foreground">
                {totals.roundOff}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Input
              value={discValue}
              onChange={(e) => setDiscValue(e.target.value)}
              placeholder="Bill disc."
              className="h-9 w-24 text-xs"
            />
            <div className="inline-flex rounded-xl border border-border p-0.5 text-xs">
              {(["₹", "%"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDiscMode(m)}
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    discMode === m
                      ? "bg-[#e8eefd] text-[#2f55c9]"
                      : "text-muted-foreground"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <Input
              value={reasonNote}
              onChange={(e) => setReasonNote(e.target.value)}
              placeholder="Reason / note"
              className="h-9 flex-1 text-xs"
            />
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] lg:col-span-4">
          <div className="text-xs font-bold text-foreground">
            Payment <span className="font-normal text-muted-foreground">F8</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PAY_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setPayMode(mode.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  payMode === mode.id
                    ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <Input
              type="number"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder={
                payMode === "Credit"
                  ? "Credit ₹0 now"
                  : `${payMode} (${money(totals.net)})`
              }
              disabled={payMode === "Credit"}
              className="h-9 w-40 text-xs"
            />
            <span className="text-[11px] text-muted-foreground">
              {lines.length === 0
                ? "Add items to take payment."
                : payMode === "Credit"
                ? "Posts as due balance"
                : "Leave blank for exact NET"}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[20px] bg-[#eef2fd] p-4 shadow-[var(--fy-shadow)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              NET
            </span>
            <span className="text-2xl font-bold text-[#2f55c9]">
              {money(totals.net)}
            </span>
          </div>

          <Button
            type="button"
            disabled={lines.length === 0}
            onClick={handleSaveAndPrint}
            className="mt-2 w-full gap-2 rounded-xl"
          >
            <Printer className="h-4 w-4" />
            <span>Save + print Ctrl+S</span>
          </Button>

          <label className="mt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={printAfterSave}
              onChange={(e) => setPrintAfterSave(e.target.checked)}
              className="accent-[#2f55c9]"
            />
            <span>Print after save ({counterSettings.paperSize})</span>
          </label>
        </div>
      </div>

      {/* Bottom Keyboard Shortcuts Bar */}
      <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
        <button
          type="button"
          onClick={() => {
            handleClear();
            itemRef.current?.focus();
          }}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F2
          </kbd>
          <span>New</span>
        </button>
        <button
          type="button"
          onClick={() => customerRef.current?.focus()}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F3
          </kbd>
          <span>Customer</span>
        </button>
        <button
          type="button"
          onClick={handleHold}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F4
          </kbd>
          <span>Hold</span>
        </button>
        <button
          type="button"
          onClick={() => setRecallOpen(true)}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F5
          </kbd>
          <span>Recall</span>
        </button>
        <button
          type="button"
          onClick={onOpenBills}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F7
          </kbd>
          <span>Last bills</span>
        </button>
        <button
          type="button"
          onClick={onOpenShortBook}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            F9
          </kbd>
          <span>Short book</span>
        </button>
        <button
          type="button"
          onClick={handleSaveAndPrint}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            Ctrl+S
          </kbd>
          <span>Save + print</span>
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1 hover:text-foreground"
        >
          <kbd className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-bold text-background">
            Esc
          </kbd>
          <span>Clear</span>
        </button>
      </div>

      {/* Recall Held Bill Modal */}
      <AppFormModal
        open={recallOpen}
        onClose={() => setRecallOpen(false)}
        title="Held Bills"
        subtitle="Pick a held bill to bring its items back into New sale"
      >
        <div className="p-5">
          {heldBills.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No bills on hold right now. Press F4 while billing to park a cart.
            </p>
          ) : (
            <div className="divide-y divide-border/70">
              {heldBills.map((hb) => (
                <div
                  key={hb.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-foreground">{hb.label}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {hb.patientName} &middot; Held at {hb.time}
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setLines(hb.lines);
                      setSelectedPatientId(hb.patientId);
                      removeHeldBill(hb.id);
                      setRecallOpen(false);
                      onToast(`Recalled ${hb.label}`);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Recall</span>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </AppFormModal>
    </div>
  );
}
