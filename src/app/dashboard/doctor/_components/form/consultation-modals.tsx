"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  FlaskConical,
  History,
  Pill,
  Printer,
} from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { AppDrawer } from "@/components/shared/app-drawer";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { Button } from "@/components/ui/button";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import type {
  ConsultationRecord,
  LabOrderRecord,
  OpdEncounterRecord,
  PatientRecord,
} from "@/types/hms.types";

export function PatientHistoryDrawer({
  open,
  onClose,
  patient,
  pastEncounters,
  labOrders,
}: {
  open: boolean;
  onClose: () => void;
  patient?: PatientRecord;
  pastEncounters: OpdEncounterRecord[];
  labOrders: LabOrderRecord[];
}) {
  return (
    <AppDrawer
      open={open}
      onClose={onClose}
      title={`Patient history · ${patient?.fullName ?? "Patient"}`}
      subtitle={`${patient?.uhid ?? ""} · earlier visits, diagnoses, prescriptions & lab results`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <History className="h-4 w-4" />
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-3.5">
          <div>
            <div className="text-muted-foreground">Registered</div>
            <div className="mt-0.5 font-semibold text-foreground">
              {patient?.createdAt ?? "—"}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">Total visits</div>
            <div className="mt-0.5 font-semibold text-foreground">
              {patient?.visitsCount ?? 0}
            </div>
          </div>
        </div>

        {pastEncounters.length === 0 && labOrders.length === 0 ? (
          <div className="rounded-2xl border border-border p-5 text-center text-muted-foreground">
            <div className="font-semibold text-foreground">First visit to this hospital</div>
            <div className="mt-1">No previous hospital records.</div>
          </div>
        ) : (
          <div className="space-y-3">
            {pastEncounters.map((e) => (
              <div key={e.id} className="rounded-2xl border border-border p-3.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span>{e.visitNumber}</span>
                  <span className="text-muted-foreground">{e.createdAtTime}</span>
                </div>
                <div className="mt-0.5 text-muted-foreground">
                  {e.doctorName} ({e.department})
                </div>
                {e.complaint && <div className="mt-1 text-foreground">{e.complaint}</div>}
              </div>
            ))}
            {labOrders.map((lo) => (
              <div key={lo.id} className="rounded-2xl border border-border p-3.5">
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <FlaskConical className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                    {lo.testName}
                  </span>
                  <span>{lo.status}</span>
                </div>
                <div className="mt-0.5 text-muted-foreground">
                  {lo.orderNumber} · {lo.urgency} · {lo.orderedAt}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppDrawer>
  );
}

export function TransferDoctorModal({
  open,
  currentDoctorId,
  onClose,
  onTransfer,
}: {
  open: boolean;
  currentDoctorId: string;
  onClose: () => void;
  onTransfer: (toDoctorId: string, reason: string) => void;
}) {
  const candidates = DOCTORS_MASTER.filter((d) => d.id !== currentDoctorId);
  const [toDoctorId, setToDoctorId] = useState(candidates[0]?.id ?? "");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Transfer patient"
      subtitle="Hand over active consultation to another doctor"
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <ArrowLeftRight className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason.trim()) {
            setError("Please enter a reason for transfer.");
            return;
          }
          onTransfer(toDoctorId, reason.trim());
          onClose();
        }}
        className="space-y-4 p-5"
      >
        <SelectField
          label="Transfer to doctor *"
          value={toDoctorId}
          placeholder=""
          onChange={setToDoctorId}
          options={candidates.map((d) => ({
            value: d.id,
            label: `${d.name} — ${d.department}`,
          }))}
        />

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
            Reason *
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(null);
            }}
            placeholder="Specialist opinion, surgical review..."
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)]"
          />
          {error && <p className="mt-1 text-xs font-medium text-[var(--fy-rose)]">{error}</p>}
        </div>

        <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
          Your notes so far go with the patient. The fee already charged does not change.
        </p>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Transfer patient</Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function SaveRxTemplateModal({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, shared: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Save as prescription template"
      subtitle="Reuse these medicines cleanly in future consultations"
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <Pill className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onSave(name.trim(), shared);
          onClose();
        }}
        className="space-y-4 p-5"
      >
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
            Template name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Seasonal viral protocol"
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)]"
            required
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border px-3.5 py-2.5 text-xs">
          <span className="font-medium text-foreground">Share with other doctors</span>
          <input
            type="checkbox"
            checked={shared}
            onChange={(e) => setShared(e.target.checked)}
            className="h-4 w-4 rounded border-border"
          />
        </label>

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function ConfirmCompleteModal({
  open,
  draft,
  orderedTestCount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  draft: ConsultationRecord;
  orderedTestCount: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="Complete consultation?"
      subtitle="The record will be locked after completion."
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <CheckCircle2 className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <div className="space-y-3 p-5 text-xs">
        <div className="rounded-xl bg-muted p-3.5 space-y-1.5">
          <div>
            <span className="text-muted-foreground">Diagnosis:</span>{" "}
            <span className="font-semibold text-foreground">
              {draft.diagnoses.length > 0 ? draft.diagnoses.join(", ") : "None recorded"}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Prescription:</span>{" "}
            <span className="font-semibold text-foreground">
              {draft.prescription.length} medicine(s) → sent to Medical
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Tests:</span>{" "}
            <span className="font-semibold text-foreground">
              {orderedTestCount > 0 ? `${orderedTestCount} ordered → sent to Lab` : "None"}
            </span>
          </div>
          {draft.recommendIpd && (
            <div>
              <span className="text-muted-foreground">IPD Admission:</span>{" "}
              <span className="font-semibold text-[var(--fy-amber)]">
                {draft.preferredWard} ({draft.admissionPriority})
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Complete</Button>
        </div>
      </div>
    </AppFormModal>
  );
}

export function PostCompleteModal({
  open,
  patientName,
  waitingRemaining,
  onPrintRx,
  onBackToQueue,
}: {
  open: boolean;
  patientName: string;
  waitingRemaining: number;
  onPrintRx: () => void;
  onBackToQueue: () => void;
}) {
  return (
    <AppFormModal
      open={open}
      onClose={onBackToQueue}
      title={`${patientName} — completed`}
      subtitle={
        waitingRemaining > 0
          ? `${waitingRemaining} patient(s) still waiting in queue.`
          : "No more patients waiting."
      }
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <CheckCircle2 className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-sm"
    >
      <div className="flex justify-end gap-2 p-5">
        <Button variant="secondary" onClick={onPrintRx}>
          <Printer className="h-3.5 w-3.5" />
          <span>Print Rx</span>
        </Button>
        <Button onClick={onBackToQueue}>Back to queue</Button>
      </div>
    </AppFormModal>
  );
}
