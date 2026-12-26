"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, BedDouble, IndianRupee, Send } from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import { searchMedicinesCatalog } from "@/features/doctor/services/doctor.service";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import { computeWardOccupancy } from "@/features/ipd/services/ipd.service";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { formatMoney } from "@/lib/utils";
import type { IpdAdmissionRequest, WardPatientRecord } from "@/types/hms.types";

export function AdmitPatientModal({
  open,
  initialWardName,
  initialBed,
  fromRequest,
  onClose,
  onAdmitted,
}: {
  open: boolean;
  initialWardName?: string;
  initialBed?: string;
  fromRequest?: IpdAdmissionRequest | null;
  onClose: () => void;
  onAdmitted: (wp: WardPatientRecord) => void;
}) {
  const { config, patients, wardPatients, admitIpdPatient } = useIpd();
  const { wards } = computeWardOccupancy(wardPatients);
  let defaultWard = initialWardName ?? "";
  let defaultBed = initialBed ?? "";
  if (!defaultWard || !defaultBed) {
    for (const w of wards) {
      const free = w.beds.find((b) => !b.occupant);
      if (free) {
        defaultWard = w.name;
        defaultBed = free.bed;
        break;
      }
    }
  }

  const [patientQuery, setPatientQuery] = useState("");
  const [patientId, setPatientId] = useState(
    fromRequest?.patientId ?? patients[0]?.id ?? ""
  );
  const [doctorId, setDoctorId] = useState(
    fromRequest?.doctorId ?? DOCTORS_MASTER[0].id
  );
  const [reason, setReason] = useState(fromRequest?.reason ?? "");
  const [attendantName, setAttendantName] = useState("");
  const [attendantPhone, setAttendantPhone] = useState("");
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [selectedWard, setSelectedWard] = useState(defaultWard);
  const [selectedBed, setSelectedBed] = useState(defaultBed);
  const [error, setError] = useState<string | null>(null);

  const matchingPatients = useMemo(() => {
    const q = patientQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [patientQuery, patients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !reason.trim() || !selectedWard || !selectedBed) {
      setError("Select a patient, free bed, and enter the reason for admission.");
      return;
    }
    const created = admitIpdPatient({
      patientId,
      doctorId,
      wardName: selectedWard,
      bed: selectedBed,
      reason,
      attendantName,
      attendantPhone,
      advanceAmount: Number(advanceAmount) || 0,
      requestId: fromRequest?.id,
    });
    if (created) {
      onAdmitted(created);
      onClose();
    }
  };

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Admit patient"
      subtitle="Assign bed, treating doctor and initial advance"
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <BedDouble className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-4 overflow-y-auto p-5 text-xs">
        {error && (
          <div className="rounded-xl bg-[var(--fy-rose-bg)] px-3.5 py-2 font-semibold text-[var(--fy-rose)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Filter patient (UHID, mobile or name)
            </label>
            <Input
              value={patientQuery}
              onChange={(e) => setPatientQuery(e.target.value)}
              placeholder="Search patient..."
              className="border-border bg-muted"
            />
          </div>
          <SelectField
            label="Patient *"
            value={patientId}
            placeholder=""
            onChange={setPatientId}
            options={matchingPatients.map((p) => ({
              value: p.id,
              label: `${p.fullName} (${p.uhid}) · ${p.mobile}`,
            }))}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label="Treating doctor *"
            value={doctorId}
            placeholder=""
            onChange={setDoctorId}
            options={DOCTORS_MASTER.map((d) => ({
              value: d.id,
              label: `${d.name} — ${d.department}`,
            }))}
          />
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Reason for admission *
            </label>
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Observation, IV therapy, surgery..."
              className="border-border bg-muted"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Attendant name
            </label>
            <Input
              value={attendantName}
              onChange={(e) => setAttendantName(e.target.value)}
              placeholder="Relative / attendant"
              className="border-border bg-muted"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Attendant phone
            </label>
            <Input
              value={attendantPhone}
              onChange={(e) => setAttendantPhone(e.target.value)}
              placeholder="10-digit mobile"
              className="border-border bg-muted"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Advance ({config.currencySymbol} optional)
            </label>
            <Input
              type="number"
              min={0}
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(e.target.value)}
              placeholder="0"
              className="border-border bg-muted"
            />
          </div>
        </div>

        {/* Select a Free Bed */}
        <div className="space-y-3 rounded-2xl border border-border p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground">Select a free bed</span>
            {selectedWard && selectedBed && (
              <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-[11px] font-semibold text-[var(--fy-text)]">
                Selected: {selectedWard} · Bed {selectedBed}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {wards.map((w) => (
              <div key={w.wardId}>
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {w.name} ({formatMoney(w.dailyRate, config.currencySymbol)}/day)
                  </span>
                  <span>
                    {w.freeCount} of {w.totalBeds} free
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {w.beds.map((b) => {
                    const busy = b.occupant !== null;
                    const chosen =
                      selectedWard === w.name && selectedBed === b.bed;
                    return (
                      <button
                        key={b.bed}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setSelectedWard(w.name);
                          setSelectedBed(b.bed);
                        }}
                        className={`rounded-xl px-2 py-1.5 text-center text-[11px] font-semibold transition ${
                          busy
                            ? "cursor-not-allowed bg-[var(--fy-rose-bg)] text-[var(--fy-rose)] opacity-60"
                            : chosen
                            ? "fy-primary text-[#f2f8f4]"
                            : "bg-[var(--fy-soft)] text-[var(--fy-text)] hover:brightness-95"
                        }`}
                      >
                        <div>{b.bed}</div>
                        <div className="truncate text-[9.5px] opacity-80">
                          {busy ? "Busy" : "Free"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Admit</Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function TransferBedModal({
  open,
  wardPatient,
  onClose,
  onTransferred,
}: {
  open: boolean;
  wardPatient: WardPatientRecord;
  onClose: () => void;
  onTransferred: (toWard: string, toBed: string) => void;
}) {
  const { config, wardPatients, transferIpdBed } = useIpd();
  const { wards } = useMemo(() => computeWardOccupancy(wardPatients), [wardPatients]);
  const [reason, setReason] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  const [selectedBed, setSelectedBed] = useState("");

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Transfer bed"
      subtitle={`${wardPatient.patientName} · Currently ${wardPatient.ward} Bed ${wardPatient.bed}`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <ArrowLeftRight className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-2xl"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason.trim() || !selectedWard || !selectedBed) return;
          transferIpdBed({
            wardPatientId: wardPatient.id,
            toWardName: selectedWard,
            toBed: selectedBed,
            reason,
          });
          onTransferred(selectedWard, selectedBed);
          onClose();
        }}
        className="max-h-[75vh] space-y-4 overflow-y-auto p-5 text-xs"
      >
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
            Reason *
          </label>
          <Input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Step-down from ICU, patient upgrade request..."
            className="border-border bg-muted"
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-border p-3.5">
          {wards.map((w) => (
            <div key={w.wardId}>
              <div className="mb-1.5 text-[11px] font-semibold text-foreground">
                {w.name} ({formatMoney(w.dailyRate, config.currencySymbol)}/day)
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {w.beds.map((b) => {
                  const busy = b.occupant !== null;
                  const chosen = selectedWard === w.name && selectedBed === b.bed;
                  return (
                    <button
                      key={b.bed}
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setSelectedWard(w.name);
                        setSelectedBed(b.bed);
                      }}
                      className={`rounded-xl px-2 py-1.5 text-center text-[11px] font-semibold transition ${
                        busy
                          ? "cursor-not-allowed bg-[var(--fy-rose-bg)] text-[var(--fy-rose)] opacity-60"
                          : chosen
                          ? "fy-primary text-[#f2f8f4]"
                          : "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                      }`}
                    >
                      {b.bed}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Transfer</Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function SendIpdIndentModal({
  open,
  wardPatient,
  onClose,
  onSent,
}: {
  open: boolean;
  wardPatient: WardPatientRecord;
  onClose: () => void;
  onSent: (medicineName: string) => void;
}) {
  const { sendWardIndent } = useDoctor();
  const { config } = useIpd();
  const [query, setQuery] = useState("");
  const [chosenMed, setChosenMed] = useState("");
  const [qty, setQty] = useState("1");
  const [urgency, setUrgency] = useState<"Routine" | "Urgent">("Routine");
  const [note, setNote] = useState("");

  const suggestions = useMemo(() => searchMedicinesCatalog(query), [query]);

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Send indent"
      subtitle={`${wardPatient.patientName} · ${wardPatient.ward} · Bed ${wardPatient.bed} · to Pharmacy`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <Send className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const med = chosenMed || query.trim();
          if (!med) return;
          sendWardIndent({
            wardPatientId: wardPatient.id,
            medicineName: med,
            qty: Number(qty) || 1,
            unit: "Strip",
            urgency,
            note,
            by: config.adminName,
          });
          onSent(med);
          onClose();
        }}
        className="space-y-4 p-5 text-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">
              Add medicine *
            </label>
            <Input
              value={chosenMed || query}
              onChange={(e) => {
                setChosenMed("");
                setQuery(e.target.value);
              }}
              placeholder="Search medicine..."
              className="border-border bg-muted"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">Qty</label>
            <Input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="border-border bg-muted"
            />
          </div>
        </div>

        {suggestions.length > 0 && !chosenMed && (
          <div className="divide-y divide-border/70 rounded-xl border border-border bg-muted/60">
            {suggestions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setChosenMed(m.name)}
                className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--fy-soft)]"
              >
                <span className="font-semibold text-foreground">{m.name}</span>
                <span className="text-muted-foreground">Stock {m.stock}</span>
              </button>
            ))}
          </div>
        )}

        <div>
          <label className="mb-1 block font-semibold text-[var(--fy-text)]">Urgency</label>
          <div className="grid grid-cols-2 rounded-full bg-muted p-1 font-semibold">
            {(["Routine", "Urgent"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrgency(u)}
                className={`rounded-full py-1.5 transition ${
                  urgency === u ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-[var(--fy-text)]">
            Note for the pharmacy (optional)
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Deliver to nursing station..."
            className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send indent</Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function CollectIpdPaymentModal({
  open,
  wardPatient,
  title = "Collect advance / payment",
  onClose,
  onCollected,
}: {
  open: boolean;
  wardPatient: WardPatientRecord;
  title?: string;
  onClose: () => void;
  onCollected: (amount: number) => void;
}) {
  const { config, collectIpdPayment } = useIpd();
  const [amount, setAmount] = useState("5000");

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={`${wardPatient.patientName} · ${wardPatient.ipdNumber}`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <IndianRupee className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const amt = Number(amount) || 0;
          if (amt <= 0) return;
          collectIpdPayment(wardPatient.id, amt);
          onCollected(amt);
          onClose();
        }}
        className="space-y-4 p-5 text-xs"
      >
        <div>
          <label className="mb-1 block font-semibold text-[var(--fy-text)]">
            Amount ({config.currencySymbol}) *
          </label>
          <Input
            type="number"
            min={1}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border-border bg-muted"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Collect</Button>
        </div>
      </form>
    </AppFormModal>
  );
}
