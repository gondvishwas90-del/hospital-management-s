"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBilling } from "@/features/billing/hooks/use-billing";
import {
  computeLineAmount,
  searchBillingServices,
} from "@/features/billing/services/billing.service";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { DISPLAY_DATE } from "@/lib/date-utils";
import { formatMoney, makeInitials } from "@/lib/utils";
import type {
  BillLineItem,
  BillingPaymentMode,
  BillingServiceItem,
  PatientRecord,
} from "@/types/hms.types";

const MODES: BillingPaymentMode[] = ["Cash", "Card", "UPI", "Cheque"];

export function NewBillTab({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { config, patients, encounters, bills, saveBillOrDraft } = useBilling();

  const [viewingDrafts, setViewingDrafts] = useState(false);
  const [editingDraftId, setEditingDraftId] = useState<string | undefined>(undefined);
  const [patientQuery, setPatientQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(null);
  const [encounterId, setEncounterId] = useState<string>("general");

  // Service line builder
  const [srvQuery, setSrvQuery] = useState("");
  const [pickedSrv, setPickedSrv] = useState<BillingServiceItem | null>(null);
  const [qty, setQty] = useState("1");
  const [rate, setRate] = useState("");
  const [lineDisc, setLineDisc] = useState("0");

  // Bill summary & payment
  const [items, setItems] = useState<BillLineItem[]>([]);
  const [billDiscount, setBillDiscount] = useState("0");
  const [discountUnit, setDiscountUnit] = useState<"flat" | "percent">("flat");
  const [paymentMode, setPaymentMode] = useState<BillingPaymentMode>("Cash");
  const [amountReceived, setAmountReceived] = useState("0");

  const patientInputRef = useRef<HTMLInputElement>(null);
  const serviceInputRef = useRef<HTMLInputElement>(null);
  const discountInputRef = useRef<HTMLInputElement>(null);
  const receivedInputRef = useRef<HTMLInputElement>(null);

  const money = (n: number) => formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const matchingPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.uhid.toLowerCase().includes(q) ||
          p.mobile.includes(q)
      )
      .slice(0, 6);
  }, [patientQuery, patients]);

  const patientEncounters = useMemo(() => {
    if (!selectedPatient) return [];
    return encounters.filter(
      (e) => e.patientId === selectedPatient.id && e.status !== "cancelled"
    );
  }, [encounters, selectedPatient]);

  const serviceSuggestions = useMemo(() => searchBillingServices(srvQuery), [srvQuery]);
  const drafts = useMemo(() => bills.filter((b) => b.status === "Draft"), [bills]);

  const subTotal = useMemo(
    () => items.reduce((s, item) => s + computeLineAmount(item), 0),
    [items]
  );

  const discountNum = Math.max(0, Number(billDiscount) || 0);
  const discountAmount =
    discountUnit === "percent"
      ? Math.round((subTotal * Math.min(100, discountNum)) / 100 * 100) / 100
      : Math.min(subTotal, discountNum);
  const netPayable = Math.max(0, Math.round((subTotal - discountAmount) * 100) / 100);
  const receivedNum = Math.max(0, Number(amountReceived) || 0);

  const handleAddLine = (srvOverride?: BillingServiceItem) => {
    const srv = srvOverride ?? pickedSrv ?? serviceSuggestions[0];
    if (!srv) return;
    const nextQty = Math.max(1, Number(qty) || 1);
    const nextRate = srvOverride
      ? srvOverride.defaultRate
      : Math.max(0, Number(rate) || srv.defaultRate);
    const nextDisc = Math.max(0, Number(lineDisc) || 0);
    const newItem: BillLineItem = {
      id: `li_${Date.now()}_${items.length}`,
      serviceId: srv.id,
      serviceName: srv.name,
      category: srv.category,
      qty: nextQty,
      rate: nextRate,
      discount: nextDisc,
      gstPercent: srv.gstPercent,
    };
    const nextItems = [...items, newItem];
    const nextSub = nextItems.reduce((s, it) => s + computeLineAmount(it), 0);
    const nextNet = Math.max(0, nextSub - (discountUnit === "flat" ? Math.min(nextSub, discountNum) : (nextSub * discountNum) / 100));
    setItems(nextItems);
    setAmountReceived(String(Math.round(nextNet * 100) / 100));
    setSrvQuery("");
    setPickedSrv(null);
    setQty("1");
    setRate("");
    setLineDisc("0");
  };

  const resetBill = () => {
    setEditingDraftId(undefined);
    setSelectedPatient(null);
    setPatientQuery("");
    setEncounterId("general");
    setItems([]);
    setBillDiscount("0");
    setAmountReceived("0");
  };

  const handleSave = (isDraft = false) => {
    if (!selectedPatient) {
      onToast("Select a patient first (F9)");
      patientInputRef.current?.focus();
      return;
    }
    if (items.length === 0) {
      onToast("Add at least one service line (F8)");
      serviceInputRef.current?.focus();
      return;
    }
    const enc = patientEncounters.find((e) => e.id === encounterId);
    const saved = saveBillOrDraft({
      draftId: editingDraftId,
      patientId: selectedPatient.id,
      encounterId: enc?.id,
      encounterLabel: enc
        ? `${enc.visitNumber} · ${DISPLAY_DATE} · ${enc.doctorName}`
        : undefined,
      items,
      subTotal,
      discountValue: discountNum,
      discountUnit,
      discountAmount,
      netPayable,
      amountReceived: receivedNum,
      paymentMode,
      isDraft,
    });
    if (saved) {
      onToast(
        isDraft
          ? `Saved draft ${saved.billNumber}`
          : `Saved bill ${saved.billNumber} (${money(saved.netPayable)})`
      );
      resetBill();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F9") {
        e.preventDefault();
        patientInputRef.current?.focus();
      } else if (e.key === "F8") {
        e.preventDefault();
        serviceInputRef.current?.focus();
      } else if (e.altKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        discountInputRef.current?.focus();
      } else if (e.altKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        receivedInputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave(false);
      } else if (e.key === "Escape" && viewingDrafts) {
        setViewingDrafts(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (viewingDrafts) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <button
          type="button"
          onClick={() => setViewingDrafts(false)}
          className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-xs font-semibold shadow-2xs hover:bg-[var(--fy-soft)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back (Esc)</span>
        </button>

        <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)]">
          <h2 className="text-lg font-bold text-foreground">Bill drafts</h2>
          <p className="text-xs text-muted-foreground">
            Unfinished bills. They have no bill number and no dues until saved as a bill.
          </p>

          <div className="mt-5">
            {drafts.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-8 w-8 opacity-40" />}
                message="No drafts."
              />
            ) : (
              <div className="divide-y divide-border/70">
                {drafts.map((d) => (
                  <div
                    key={d.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-foreground">
                        {d.patientName} ({d.uhid})
                      </div>
                      <div className="text-muted-foreground">
                        {d.items.length} item(s) · {money(d.netPayable)}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const pt = patients.find((p) => p.id === d.patientId) ?? null;
                        setSelectedPatient(pt);
                        setEncounterId(d.encounterId ?? "general");
                        setItems(d.items);
                        setBillDiscount(String(d.discountValue));
                        setDiscountUnit(d.discountUnit);
                        setAmountReceived(String(d.netPayable));
                        setEditingDraftId(d.id);
                        setViewingDrafts(false);
                      }}
                    >
                      Resume draft
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-4">
      <PageHeader
        title="New bill"
        subtitle="Services and charges for a patient, with payment on the same screen."
      />

      {/* Keyboard Shortcuts Bar */}
      <div className="hidden flex-wrap gap-3 rounded-2xl bg-card px-4 py-2 text-[11px] text-muted-foreground shadow-2xs sm:flex">
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">F9</kbd> Patient</span>
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">F8</kbd> Service</span>
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">Alt+D</kbd> Discount</span>
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">Alt+R</kbd> Received</span>
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+S</kbd> Save bill</span>
        <span><kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+Shift+S</kbd> Draft</span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-5 xl:col-span-8">
          {/* Patient Card */}
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <h3 className="text-sm font-bold text-foreground">Patient</h3>

            {!selectedPatient ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2.5 focus-within:ring-2 focus-within:ring-[var(--fy-600)]">
                  <Search className="h-4 w-4 text-foreground" />
                  <input
                    ref={patientInputRef}
                    type="text"
                    value={patientQuery}
                    onChange={(e) => setPatientQuery(e.target.value)}
                    placeholder="Name, mobile number or UHID"
                    className="w-full bg-transparent text-xs text-foreground outline-none"
                  />
                </div>
                {matchingPatients.length > 0 && (
                  <div className="divide-y divide-border/70 rounded-2xl border border-border bg-muted/50 text-xs">
                    {matchingPatients.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPatient(p);
                          setPatientQuery("");
                        }}
                        className="flex w-full items-center justify-between px-4 py-2.5 text-left hover:bg-[var(--fy-soft)]"
                      >
                        <span className="font-bold text-foreground">{p.fullName}</span>
                        <span className="text-muted-foreground">
                          {p.uhid} · {p.mobile} · {p.ageYears}Y · {p.gender}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-muted p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#cdeccf] text-xs font-bold text-[#131a15]">
                      {makeInitials(selectedPatient.fullName)}
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-foreground">{selectedPatient.fullName}</div>
                      <div className="text-muted-foreground">
                        {selectedPatient.uhid} · {selectedPatient.mobile} · {selectedPatient.ageYears}Y ·{" "}
                        {selectedPatient.gender}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPatient(null);
                      setEncounterId("general");
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-[var(--fy-soft)]"
                  >
                    <ArrowLeftRight className="h-3 w-3" />
                    <span>Change</span>
                  </button>
                </div>

                <SelectField
                  label="Bill against"
                  value={encounterId}
                  placeholder=""
                  onChange={setEncounterId}
                  options={[
                    { value: "general", label: "General bill (no OPD encounter)" },
                    ...patientEncounters.map((e) => ({
                      value: e.id,
                      label: `${e.visitNumber} · ${DISPLAY_DATE} · ${e.doctorName}`,
                    })),
                  ]}
                />
              </div>
            )}
          </div>

          {/* Services Card */}
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Services</h3>
              <p className="text-xs text-muted-foreground">
                Search, set qty / rate / discount, Enter to add. Default doctor tariff:{" "}
                {money(DOCTORS_MASTER[0].consultationFee)}.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12">
              <div className="col-span-2 sm:col-span-5">
                <input
                  ref={serviceInputRef}
                  type="text"
                  value={pickedSrv ? pickedSrv.name : srvQuery}
                  onChange={(e) => {
                    setPickedSrv(null);
                    setSrvQuery(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddLine();
                    }
                  }}
                  placeholder="Search service (OPD, Lab, Procedure)..."
                  className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-xs text-foreground outline-none focus:border-[var(--fy-600)]"
                />
              </div>
              <Input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Qty"
                className="border-border bg-muted sm:col-span-2"
              />
              <Input
                type="number"
                min={0}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder={pickedSrv ? String(pickedSrv.defaultRate) : "Rate"}
                className="border-border bg-muted sm:col-span-2"
              />
              <Input
                type="number"
                min={0}
                value={lineDisc}
                onChange={(e) => setLineDisc(e.target.value)}
                placeholder="Disc"
                className="border-border bg-muted sm:col-span-1"
              />
              <Button className="col-span-2 sm:col-span-2" onClick={() => handleAddLine()}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </Button>
            </div>

            {srvQuery.trim() && !pickedSrv && serviceSuggestions.length > 0 && (
              <div className="divide-y divide-border/70 rounded-xl border border-border bg-muted/60 text-xs">
                {serviceSuggestions.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => handleAddLine(srv)}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-left hover:bg-[var(--fy-soft)]"
                  >
                    <div>
                      <span className="font-bold text-foreground">{srv.name}</span>{" "}
                      <span className="text-muted-foreground">· {srv.category}</span>
                    </div>
                    <span className="font-semibold text-[var(--fy-text)]">
                      {money(srv.defaultRate)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No services added yet. Search a service above and press Enter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-[11px] font-semibold uppercase text-muted-foreground">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 pr-3">Service</th>
                      <th className="py-2 pr-3 text-center">Qty</th>
                      <th className="py-2 pr-3">Rate</th>
                      <th className="py-2 pr-3">Disc</th>
                      <th className="py-2 pr-3">GST</th>
                      <th className="py-2 pr-3 text-right">Amount</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {items.map((it, idx) => (
                      <tr key={it.id}>
                        <td className="py-2.5 pr-2 font-semibold">{idx + 1}</td>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-foreground">{it.serviceName}</div>
                          <div className="text-[10.5px] text-muted-foreground">{it.category}</div>
                        </td>
                        <td className="py-2.5 pr-3 text-center">{it.qty}</td>
                        <td className="py-2.5 pr-3">{money(it.rate)}</td>
                        <td className="py-2.5 pr-3">{money(it.discount)}</td>
                        <td className="py-2.5 pr-3">{it.gstPercent}%</td>
                        <td className="py-2.5 pr-3 text-right font-bold">
                          {money(computeLineAmount(it))}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              const next = items.filter((x) => x.id !== it.id);
                              setItems(next);
                              const nSub = next.reduce((s, x) => s + computeLineAmount(x), 0);
                              setAmountReceived(String(Math.max(0, nSub - discountAmount)));
                            }}
                            className="rounded-full p-1 text-[var(--fy-rose)] hover:bg-[var(--fy-rose-bg)]"
                            aria-label="Remove line"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Bill Summary */}
        <div className="xl:col-span-4">
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4 text-xs">
            <h3 className="text-base font-bold text-foreground">Bill summary</h3>

            <div className="flex items-center justify-between text-muted-foreground">
              <span>Sub total ({items.length} items)</span>
              <span className="font-semibold text-foreground">{money(subTotal)}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Bill discount</span>
              <div className="flex items-center gap-1.5">
                <input
                  ref={discountInputRef}
                  type="number"
                  min={0}
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  className="w-20 rounded-xl border border-border bg-muted px-2.5 py-1.5 text-right text-xs font-semibold text-foreground outline-none"
                />
                <div className="inline-flex rounded-full bg-muted p-0.5 font-semibold">
                  {(["flat", "percent"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setDiscountUnit(u)}
                      className={`rounded-full px-2 py-0.5 text-[11px] ${
                        discountUnit === u ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                      }`}
                    >
                      {u === "flat" ? config.currencySymbol : "%"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-sm font-bold text-foreground">Net payable</span>
              <span className="text-xl font-bold text-[var(--fy-text)]">{money(netPayable)}</span>
            </div>

            <div className="space-y-3 border-t border-border pt-3">
              <div className="font-semibold text-foreground">Payment</div>
              <div className="grid grid-cols-4 gap-1.5">
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMode(m)}
                    className={`rounded-full py-1.5 text-[11px] font-semibold transition ${
                      paymentMode === m
                        ? "fy-primary text-[#f2f8f4]"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Amount received ({config.currencySymbol})
                </label>
                <input
                  ref={receivedInputRef}
                  type="number"
                  min={0}
                  value={amountReceived}
                  onChange={(e) => setAmountReceived(e.target.value)}
                  className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)]"
                />
                {netPayable > 0 && (
                  <p
                    className={`mt-1 text-[11px] font-semibold ${
                      receivedNum >= netPayable
                        ? "text-[var(--fy-text)]"
                        : "text-[var(--fy-amber)]"
                    }`}
                  >
                    {receivedNum >= netPayable
                      ? "Fully paid"
                      : `Due remaining: ${money(netPayable - receivedNum)}`}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Button className="w-full" onClick={() => handleSave(false)}>
                <CheckCircle2 className="h-4 w-4" />
                <span>Save bill (Ctrl+S)</span>
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => handleSave(true)}>
                  Save draft
                </Button>
                <Button variant="secondary" onClick={() => setViewingDrafts(true)}>
                  Drafts ({drafts.length})
                </Button>
              </div>
              <button
                type="button"
                onClick={resetBill}
                className="w-full py-1 text-center text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
