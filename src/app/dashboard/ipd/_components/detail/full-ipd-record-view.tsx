"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  HeartPulse,
  IndianRupee,
  Pill,
  Plus,
  Printer,
  Send,
  X,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { FormSection } from "@/components/forms/form-fields";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PRESCRIPTION_ROUTES } from "@/features/doctor/utils/doctor.utils";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import { computeIpdFinancials } from "@/features/ipd/services/ipd.service";
import type { IpdRecordSubTab } from "@/features/ipd/types/ipd.types";
import { formatMoney, makeInitials } from "@/lib/utils";
import type {
  IpdChargeCategory,
  IpdChargeItem,
  IpdTreatmentEntry,
  PrescriptionRoute,
  WardPatientRecord,
  WardVitalReading,
} from "@/types/hms.types";

export function FullIpdRecordView({
  wardPatient,
  onBack,
  onOpenTransfer,
  onOpenCollect,
  onOpenIndent,
  onToast,
}: {
  wardPatient: WardPatientRecord;
  onBack: () => void;
  onOpenTransfer: () => void;
  onOpenCollect: () => void;
  onOpenIndent: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    addIpdCharge,
    addIpdNote,
    recordWardVitalsAndVisit,
    directIssueIpdMedicine,
    cancelIpdTreatment,
    saveDischargeSummary,
    finalizeIpdDischarge,
  } = useIpd();

  const [tab, setTab] = useState<IpdRecordSubTab>("billing");

  // Billing quick-add state
  const [chargeCategory, setChargeCategory] = useState<IpdChargeCategory>("Other");
  const [chargeService, setChargeService] = useState("");
  const [chargeQty, setChargeQty] = useState("1");
  const [chargeRate, setChargeRate] = useState("");
  const [chargeDisc, setChargeDisc] = useState("0");

  // Notes state
  const [noteType, setNoteType] = useState<"Doctor" | "Nursing">("Doctor");
  const [noteBody, setNoteBody] = useState("");
  const [noteFilter, setNoteFilter] = useState<"all" | "Doctor" | "Nursing">("all");

  // Vitals state
  const [bp, setBp] = useState("");
  const [pulse, setPulse] = useState("");
  const [temp, setTemp] = useState("");
  const [spo2, setSpo2] = useState("");
  const [rr, setRr] = useState("");
  const [intake, setIntake] = useState("");
  const [output, setOutput] = useState("");

  // Treatment direct issue state
  const [medName, setMedName] = useState("");
  const [medDose, setMedDose] = useState("1 tab");
  const [medFreq, setMedFreq] = useState("BD");
  const [medRoute, setMedRoute] = useState<PrescriptionRoute>("Oral");
  const [medQty, setMedQty] = useState("1");

  // Discharge state
  const [finalDiagnosis, setFinalDiagnosis] = useState(
    wardPatient.dischargeSummary?.finalDiagnosis ?? ""
  );
  const [courseInHospital, setCourseInHospital] = useState(
    wardPatient.dischargeSummary?.courseInHospital ?? ""
  );
  const [procedures, setProcedures] = useState(
    wardPatient.dischargeSummary?.procedures ?? ""
  );
  const [conditionAtDischarge, setConditionAtDischarge] = useState(
    wardPatient.dischargeSummary?.conditionAtDischarge ?? "Stable"
  );
  const [medicationsOnDischarge, setMedicationsOnDischarge] = useState(
    wardPatient.dischargeSummary?.medicationsOnDischarge ?? ""
  );
  const [advice, setAdvice] = useState(wardPatient.dischargeSummary?.advice ?? "");
  const [followUp, setFollowUp] = useState(
    wardPatient.dischargeSummary?.followUp ?? "After 7 days"
  );
  const [billDiscount, setBillDiscount] = useState(
    String(wardPatient.finalBillDiscount ?? 0)
  );
  const [billDiscountReason, setBillDiscountReason] = useState(
    wardPatient.finalBillDiscountReason ?? ""
  );

  const fin = useMemo(() => computeIpdFinancials(wardPatient), [wardPatient]);
  const locked = wardPatient.status === "Discharged";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onBack();
      } else if (e.key === "1") setTab("billing");
      else if (e.key === "2") setTab("notes");
      else if (e.key === "3") setTab("vitals");
      else if (e.key === "4") setTab("treatment");
      else if (e.key === "5") setTab("discharge");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onBack]);

  const filteredNotes = useMemo(() => {
    if (noteFilter === "all") return wardPatient.recentNotes;
    return wardPatient.recentNotes.filter(
      (n) => (n.noteType ?? "Doctor") === noteFilter
    );
  }, [noteFilter, wardPatient.recentNotes]);

  const chargeColumns: AppTableColumn<IpdChargeItem>[] = [
    { key: "category", header: "Category", render: (c) => c.category },
    {
      key: "service",
      header: "Service",
      render: (c) => <span className="font-semibold text-foreground">{c.service}</span>,
    },
    { key: "qty", header: "Qty", align: "center", render: (c) => c.qty },
    {
      key: "rate",
      header: "Rate",
      render: (c) => formatMoney(c.rate, config.currencySymbol),
    },
    {
      key: "disc",
      header: "Disc",
      render: (c) => formatMoney(c.discount, config.currencySymbol),
    },
    {
      key: "total",
      header: "Amount",
      align: "right",
      render: (c) => (
        <span className="font-bold text-foreground">
          {formatMoney(Math.max(0, c.qty * c.rate - c.discount), config.currencySymbol)}
        </span>
      ),
    },
  ];

  const vitalsColumns: AppTableColumn<WardVitalReading>[] = [
    { key: "time", header: "Time", render: (v) => <span className="font-semibold">{v.time}</span> },
    { key: "bp", header: "BP", render: (v) => v.bp },
    { key: "pulse", header: "Pulse", render: (v) => v.pulse },
    { key: "temp", header: "Temp °F", render: (v) => v.temp },
    { key: "spo2", header: "SpO₂ %", render: (v) => v.spo2 },
    { key: "rr", header: "Resp.", render: (v) => v.rr },
    { key: "io", header: "I / O", render: (v) => v.io },
    { key: "by", header: "By", render: (v) => v.by },
  ];

  const treatmentColumns: AppTableColumn<IpdTreatmentEntry>[] = [
    { key: "time", header: "Time", render: (t) => t.time },
    {
      key: "med",
      header: "Medicine",
      render: (t) => <span className="font-bold text-foreground">{t.medicineName}</span>,
    },
    { key: "dose", header: "Dose", render: (t) => t.dose },
    { key: "freq", header: "Freq.", render: (t) => t.frequency },
    { key: "route", header: "Route", render: (t) => t.route },
    { key: "qty", header: "Qty", align: "center", render: (t) => t.qty },
    { key: "by", header: "By", render: (t) => t.by },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (t) =>
        t.status === "Cancelled" ? (
          <StatusBadge label="Cancelled" tone="red" />
        ) : (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-full bg-muted p-1.5 text-foreground hover:bg-[var(--fy-soft)]"
              title="Print slip"
            >
              <Printer className="h-3.5 w-3.5" />
            </button>
            {!locked && (
              <button
                type="button"
                onClick={() => {
                  cancelIpdTreatment(wardPatient.id, t.id);
                  onToast("Treatment entry cancelled");
                }}
                className="rounded-full bg-[var(--fy-rose-bg)] p-1.5 text-[var(--fy-rose)]"
                title="Cancel"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ),
    },
  ];

  const inputCls = "border-border bg-muted text-foreground";

  return (
    <div className="space-y-5 pb-12">
      {/* Hero Banner */}
      <div className="fy-hero relative overflow-hidden rounded-[22px] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              title="Back (Alt+←)"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#cdeccf] text-sm font-bold text-[#131a15]">
              {makeInitials(wardPatient.patientName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{wardPatient.patientName}</h2>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                  {wardPatient.status}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-white/85">
                {wardPatient.uhid} · {wardPatient.ageYears}Y · {wardPatient.gender} ·{" "}
                {wardPatient.mobile} · {wardPatient.ipdNumber}
              </div>
            </div>
          </div>

          {!locked && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenTransfer}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/25"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Transfer bed</span>
              </button>
              <button
                type="button"
                onClick={onOpenCollect}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f1f8f3] px-4 text-xs font-bold text-[var(--fy-950)] transition hover:bg-white"
              >
                <IndianRupee className="h-3.5 w-3.5" />
                <span>Collect advance</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Info Strip */}
      <div className="flex flex-wrap items-center gap-5 rounded-[20px] bg-card px-5 py-3 text-xs shadow-[var(--fy-shadow)]">
        <span>
          <strong>Ward &amp; bed:</strong> {wardPatient.ward} · Bed {wardPatient.bed}
        </span>
        <span>
          <strong>Doctor:</strong> {wardPatient.doctorName}
        </span>
        <span>
          <strong>Stay:</strong> Day {wardPatient.dayNumber}
        </span>
        <span>
          <strong>Admitted:</strong> {wardPatient.admittedAt}
        </span>
        <span className="text-[var(--fy-text)]">
          <strong>Reason:</strong> {wardPatient.admissionReason}
        </span>
      </div>

      {/* Financial 3 KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Charges", value: formatMoney(fin.netCharges, config.currencySymbol) },
          { label: "Advance paid", value: formatMoney(wardPatient.advancePaid, config.currencySymbol) },
          { label: "Balance", value: formatMoney(fin.balance, config.currencySymbol), rose: fin.balance > 0 },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]"
          >
            <div className="text-xs text-muted-foreground">{card.label}</div>
            <div
              className={`mt-1 text-2xl font-bold tracking-tight ${
                card.rose ? "text-[var(--fy-rose)]" : "text-foreground"
              }`}
            >
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* 5 Record Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-full bg-card p-1 shadow-[var(--fy-shadow)] w-fit">
        {(
          [
            { id: "billing", label: "Billing" },
            { id: "notes", label: "Notes" },
            { id: "vitals", label: "Vitals" },
            { id: "treatment", label: "Treatment" },
            { id: "discharge", label: "Discharge" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === t.id
                ? "fy-primary text-[#f2f8f4]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "billing" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(
              ["Room / bed", "Consultation", "Nursing", "Medicines"] as IpdChargeCategory[]
            ).map((cat) => (
              <div key={cat} className="rounded-2xl bg-card p-3.5 shadow-[var(--fy-shadow)]">
                <div className="text-[11px] text-muted-foreground">{cat}</div>
                <div className="mt-1 text-sm font-bold text-foreground">
                  {formatMoney(fin.byCategory[cat], config.currencySymbol)}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-foreground">Account charges</h3>
                <p className="text-xs text-muted-foreground">
                  Bed charges are added automatically for every day of the stay, counting both admission and discharge day.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => window.print()}>
                  Interim statement
                </Button>
                {!locked && (
                  <>
                    <Button variant="secondary" size="sm" onClick={onOpenCollect}>
                      Collect payment
                    </Button>
                    <Button size="sm" onClick={() => setTab("discharge")}>
                      Final bill
                    </Button>
                  </>
                )}
              </div>
            </div>

            {!locked && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12">
                <select
                  value={chargeCategory}
                  onChange={(e) => setChargeCategory(e.target.value as IpdChargeCategory)}
                  className="rounded-xl border border-border bg-muted px-3 py-2 text-xs sm:col-span-2"
                >
                  {(
                    [
                      "Room / bed",
                      "Consultation",
                      "Nursing",
                      "Medicines",
                      "Investigation",
                      "Other",
                    ] as IpdChargeCategory[]
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <Input
                  className={`${inputCls} sm:col-span-4`}
                  value={chargeService}
                  onChange={(e) => setChargeService(e.target.value)}
                  placeholder="Service"
                />
                <Input
                  className={`${inputCls} sm:col-span-1`}
                  type="number"
                  min={1}
                  value={chargeQty}
                  onChange={(e) => setChargeQty(e.target.value)}
                  placeholder="Qty"
                />
                <Input
                  className={`${inputCls} sm:col-span-2`}
                  type="number"
                  min={0}
                  value={chargeRate}
                  onChange={(e) => setChargeRate(e.target.value)}
                  placeholder="Rate"
                />
                <Input
                  className={`${inputCls} sm:col-span-1`}
                  type="number"
                  min={0}
                  value={chargeDisc}
                  onChange={(e) => setChargeDisc(e.target.value)}
                  placeholder="Disc"
                />
                <Button
                  className="sm:col-span-2"
                  onClick={() => {
                    if (!chargeService.trim()) return;
                    addIpdCharge({
                      wardPatientId: wardPatient.id,
                      category: chargeCategory,
                      service: chargeService,
                      qty: Number(chargeQty) || 1,
                      rate: Number(chargeRate) || 0,
                      discount: Number(chargeDisc) || 0,
                    });
                    setChargeService("");
                    setChargeRate("");
                    setChargeDisc("0");
                    onToast("Charge added to IPD account");
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </div>
            )}

            <AppTable
              data={wardPatient.charges}
              columns={chargeColumns}
              rowKey={(c) => c.id}
              minWidthClass="min-w-[600px]"
            />
          </div>
        </div>
      )}

      {tab === "notes" && (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <FormSection
            title="Doctor daily notes & nursing notes"
            icon={<ClipboardList className="h-4 w-4" />}
          >
            <div className="flex flex-wrap gap-2">
              {(["Doctor", "Nursing"] as const).map((nt) => (
                <button
                  key={nt}
                  type="button"
                  disabled={locked}
                  onClick={() => setNoteType(nt)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                    noteType === nt ? "fy-primary text-[#f2f8f4]" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {nt} note
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              disabled={locked}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write daily progress or nursing observation..."
              className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none"
            />
            {!locked && (
              <div className="flex justify-end">
                <Button
                  size="sm"
                  onClick={() => {
                    if (!noteBody.trim()) return;
                    addIpdNote({
                      wardPatientId: wardPatient.id,
                      noteType,
                      note: noteBody,
                    });
                    setNoteBody("");
                    onToast(`${noteType} note saved`);
                  }}
                >
                  Save note
                </Button>
              </div>
            )}
          </FormSection>

          <div className="flex gap-2 border-t border-border pt-4">
            {(["all", "Doctor", "Nursing"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setNoteFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  noteFilter === f
                    ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {f === "all" ? "All" : f}
              </button>
            ))}
          </div>

          {filteredNotes.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-7 w-7 opacity-40" />}
              message="No notes yet."
            />
          ) : (
            <div className="space-y-2.5 text-xs">
              {filteredNotes.map((n) => (
                <div key={n.id} className="rounded-xl bg-muted p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground">
                      {n.doctorName} · {n.noteType ?? "Doctor"}
                    </span>
                    <span className="text-muted-foreground">{n.timestamp}</span>
                  </div>
                  <div className="mt-1 text-foreground">{n.note}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "vitals" && (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          {!locked && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-8">
              <Input className={inputCls} value={bp} onChange={(e) => setBp(e.target.value)} placeholder="BP" />
              <Input className={inputCls} value={pulse} onChange={(e) => setPulse(e.target.value)} placeholder="Pulse" />
              <Input className={inputCls} value={temp} onChange={(e) => setTemp(e.target.value)} placeholder="Temp °F" />
              <Input className={inputCls} value={spo2} onChange={(e) => setSpo2(e.target.value)} placeholder="SpO₂ %" />
              <Input className={inputCls} value={rr} onChange={(e) => setRr(e.target.value)} placeholder="Resp." />
              <Input className={inputCls} value={intake} onChange={(e) => setIntake(e.target.value)} placeholder="Intake ml" />
              <Input className={inputCls} value={output} onChange={(e) => setOutput(e.target.value)} placeholder="Output ml" />
              <Button
                onClick={() => {
                  recordWardVitalsAndVisit({
                    wardPatientId: wardPatient.id,
                    vital: {
                      bp,
                      pulse,
                      temp,
                      spo2,
                      rr,
                      io: `${intake || "—"} / ${output || "—"} ml`,
                    },
                  });
                  setBp("");
                  setPulse("");
                  setTemp("");
                  setSpo2("");
                  setRr("");
                  setIntake("");
                  setOutput("");
                  onToast("Vitals recorded");
                }}
              >
                <HeartPulse className="h-3.5 w-3.5" />
                <span>Record</span>
              </Button>
            </div>
          )}

          <AppTable
            data={wardPatient.vitalsTrend}
            columns={vitalsColumns}
            rowKey={(v) => v.id}
            minWidthClass="min-w-[660px]"
            emptyMessage="No vitals recorded yet."
          />
        </div>
      )}

      {tab === "treatment" && (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-foreground">
              Ward medication &amp; direct issue
            </h3>
            {!locked && (
              <Button size="sm" onClick={onOpenIndent}>
                <Send className="h-3.5 w-3.5" />
                <span>Send indent</span>
              </Button>
            )}
          </div>

          {!locked && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12">
              <Input
                className={`${inputCls} sm:col-span-4`}
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medicine"
              />
              <Input
                className={`${inputCls} sm:col-span-2`}
                value={medDose}
                onChange={(e) => setMedDose(e.target.value)}
                placeholder="Dose"
              />
              <select
                value={medFreq}
                onChange={(e) => setMedFreq(e.target.value)}
                className="rounded-xl border border-border bg-muted px-3 py-2 text-xs sm:col-span-2"
              >
                {["OD", "BD", "TDS", "QID", "SOS"].map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <select
                value={medRoute}
                onChange={(e) => setMedRoute(e.target.value as PrescriptionRoute)}
                className="rounded-xl border border-border bg-muted px-3 py-2 text-xs sm:col-span-2"
              >
                {PRESCRIPTION_ROUTES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <Input
                className={`${inputCls} sm:col-span-1`}
                type="number"
                min={1}
                value={medQty}
                onChange={(e) => setMedQty(e.target.value)}
              />
              <Button
                className="sm:col-span-1"
                onClick={() => {
                  if (!medName.trim()) return;
                  directIssueIpdMedicine({
                    wardPatientId: wardPatient.id,
                    medicineName: medName.trim(),
                    dose: medDose,
                    frequency: medFreq,
                    route: medRoute,
                    qty: Number(medQty) || 1,
                  });
                  setMedName("");
                  onToast("Medication issued directly");
                }}
              >
                <Pill className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          <AppTable
            data={wardPatient.treatmentLog}
            columns={treatmentColumns}
            rowKey={(t) => t.id}
            minWidthClass="min-w-[640px]"
            emptyMessage="No direct medication issues logged yet."
          />
        </div>
      )}

      {tab === "discharge" && (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4 text-xs">
          <FormSection
            title="Discharge summary & final bill"
            icon={<FileCheck2 className="h-4 w-4" />}
          >
            <p className="text-muted-foreground">
              Generating the final bill freezes the account, adjusts advances and creates the final IPD bill.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Final diagnosis *
                </label>
                <Input
                  disabled={locked}
                  className={inputCls}
                  value={finalDiagnosis}
                  onChange={(e) => setFinalDiagnosis(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                  Condition at discharge *
                </label>
                <Input
                  disabled={locked}
                  className={inputCls}
                  value={conditionAtDischarge}
                  onChange={(e) => setConditionAtDischarge(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                disabled={locked}
                value={courseInHospital}
                onChange={(e) => setCourseInHospital(e.target.value)}
                placeholder="Course in hospital / treatment given"
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
              <textarea
                rows={2}
                disabled={locked}
                value={procedures}
                onChange={(e) => setProcedures(e.target.value)}
                placeholder="Procedures"
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
              <textarea
                rows={2}
                disabled={locked}
                value={medicationsOnDischarge}
                onChange={(e) => setMedicationsOnDischarge(e.target.value)}
                placeholder="Medications on discharge"
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
              <textarea
                rows={2}
                disabled={locked}
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                placeholder="Advice"
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>

            <Input
              disabled={locked}
              className={inputCls}
              value={followUp}
              onChange={(e) => setFollowUp(e.target.value)}
              placeholder="Follow-up"
            />
          </FormSection>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
            <div className="font-semibold text-foreground">
              Account {formatMoney(fin.grossCharges, config.currencySymbol)} · Advance{" "}
              {formatMoney(wardPatient.advancePaid, config.currencySymbol)}
            </div>

            {!locked ? (
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  type="number"
                  min={0}
                  value={billDiscount}
                  onChange={(e) => setBillDiscount(e.target.value)}
                  placeholder="Discount"
                  className="w-24 bg-card"
                />
                <Input
                  value={billDiscountReason}
                  onChange={(e) => setBillDiscountReason(e.target.value)}
                  placeholder="Discount reason"
                  className="w-40 bg-card"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (!finalDiagnosis.trim() || !conditionAtDischarge.trim()) return;
                    saveDischargeSummary(wardPatient.id, {
                      finalDiagnosis: finalDiagnosis.trim(),
                      courseInHospital,
                      procedures,
                      conditionAtDischarge: conditionAtDischarge.trim(),
                      medicationsOnDischarge,
                      advice,
                      followUp,
                    });
                    onToast("Discharge summary saved");
                  }}
                >
                  Save summary
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    if (finalDiagnosis.trim()) {
                      saveDischargeSummary(wardPatient.id, {
                        finalDiagnosis: finalDiagnosis.trim(),
                        courseInHospital,
                        procedures,
                        conditionAtDischarge: conditionAtDischarge.trim() || "Stable",
                        medicationsOnDischarge,
                        advice,
                        followUp,
                      });
                    }
                    finalizeIpdDischarge({
                      wardPatientId: wardPatient.id,
                      discount: Number(billDiscount) || 0,
                      discountReason: billDiscountReason,
                    });
                    onToast(`${wardPatient.patientName} discharged & final bill generated`);
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Generate final bill</span>
                </Button>
              </div>
            ) : (
              <StatusBadge
                label={`Discharged (${wardPatient.finalBillGeneratedAt ?? ""})`}
                tone="green"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
