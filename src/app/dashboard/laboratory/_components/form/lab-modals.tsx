"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, FlaskConical, PhoneCall, Plus } from "lucide-react";
import { SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import { evaluateLabFlag } from "@/features/laboratory/services/laboratory.service";
import type { LabOrderRecord, LabResultValue, UrgencyLevel } from "@/types/hms.types";

export function NewLabOrderModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (orderNo: string, testName: string) => void;
}) {
  const { patients, doctorsCatalog, labCatalog, orderLabTest } = useLaboratory();
  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [doctorId, setDoctorId] = useState(doctorsCatalog[0]?.id ?? "");
  const [testId, setTestId] = useState(labCatalog[0]?.id ?? "");
  const [urgency, setUrgency] = useState<UrgencyLevel>("Routine");

  return (
    <AppFormModal
      open={open}
      onClose={onClose}
      title="New lab order"
      subtitle="Create walk-in or bedside pathology / radiology order"
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
          <FlaskConical className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const test = labCatalog.find((t) => t.id === testId);
          if (!test) return;
          const rec = orderLabTest({
            patientId,
            doctorId,
            testId: test.id,
            testName: test.name,
            urgency,
          });
          if (rec) {
            onCreated(rec.orderNumber, test.name);
            onClose();
          }
        }}
        className="space-y-4 p-5 text-xs"
      >
        <SelectField
          label="Patient *"
          value={patientId}
          placeholder=""
          onChange={setPatientId}
          options={patients.map((p) => ({
            value: p.id,
            label: `${p.fullName} (${p.uhid}) · ${p.mobile}`,
          }))}
        />
        <SelectField
          label="Ordering doctor *"
          value={doctorId}
          placeholder=""
          onChange={setDoctorId}
          options={doctorsCatalog.map((d) => ({
            value: d.id,
            label: `${d.name} — ${d.department}`,
          }))}
        />
        <SelectField
          label="Investigation *"
          value={testId}
          placeholder=""
          onChange={setTestId}
          options={labCatalog.map((t) => ({
            value: t.id,
            label: `${t.name} (${t.sampleType})`,
          }))}
        />
        <div>
          <label className="mb-1 block font-semibold text-[var(--fy-text)]">Urgency</label>
          <div className="grid grid-cols-3 rounded-full bg-muted p-1 font-semibold">
            {(["Routine", "Urgent", "STAT"] as UrgencyLevel[]).map((u) => (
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
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            <Plus className="h-3.5 w-3.5" />
            <span>Create order</span>
          </Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function LabResultEntryModal({
  order,
  onClose,
  onSaved,
}: {
  order: LabOrderRecord;
  onClose: () => void;
  onSaved: (orderNumber: string) => void;
}) {
  const { labCatalog, enterLabResult } = useLaboratory();

  const initialRows = useMemo<LabResultValue[]>(() => {
    if (order.results && order.results.length > 0) return order.results;
    const master = labCatalog.find((t) => t.id === order.testId);
    const params = master?.parameters ?? [
      { key: "result", label: order.testName, unit: "Report", referenceRange: "Within limits" },
    ];
    return params.map((p) => ({
      key: p.key,
      label: p.label,
      value: "",
      unit: p.unit,
      referenceRange: p.referenceRange,
      flag: "Normal",
    }));
  }, [labCatalog, order]);

  const [rows, setRows] = useState<LabResultValue[]>(initialRows);
  const [notes, setNotes] = useState(order.notes ?? "");

  const masterParams = useMemo(() => {
    const master = labCatalog.find((t) => t.id === order.testId);
    return master?.parameters ?? [];
  }, [labCatalog, order.testId]);

  return (
    <AppFormModal
      open
      onClose={onClose}
      title={`Enter results · ${order.orderNumber}`}
      subtitle={`${order.patientName} (${order.uhid}) · ${order.testName}`}
      maxWidth="max-w-xl"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (rows.some((r) => !r.value.trim())) return;
          enterLabResult(order.id, rows, notes);
          onSaved(order.orderNumber);
          onClose();
        }}
        className="space-y-4 p-5 text-xs"
      >
        <div className="space-y-3">
          {rows.map((r, idx) => {
            const paramDef = masterParams.find((p) => p.key === r.key);
            return (
              <div
                key={r.key}
                className="grid grid-cols-1 items-center gap-2 rounded-2xl border border-border bg-muted/40 p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <div className="font-bold text-foreground">{r.label}</div>
                  <div className="text-[11px] text-muted-foreground">
                    Ref: {r.referenceRange} ({r.unit})
                  </div>
                </div>
                <div className="sm:col-span-5">
                  <Input
                    required
                    value={r.value}
                    onChange={(e) => {
                      const val = e.target.value;
                      const nextFlag = paramDef
                        ? evaluateLabFlag(val, paramDef)
                        : r.flag;
                      setRows((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, value: val, flag: nextFlag } : x
                        )
                      );
                    }}
                    placeholder="Enter observed value..."
                    className="border-border bg-card"
                  />
                </div>
                <div className="flex justify-end sm:col-span-3">
                  <StatusBadge
                    label={r.flag}
                    tone={
                      r.flag === "Critical"
                        ? "red"
                        : r.flag === "High" || r.flag === "Low"
                        ? "amber"
                        : "green"
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>

        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Pathologist / technician remarks (optional)"
          className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-sm text-foreground outline-none"
        />

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Submit for verification</span>
          </Button>
        </div>
      </form>
    </AppFormModal>
  );
}

export function CriticalCallModal({
  order,
  onClose,
  onLogged,
}: {
  order: LabOrderRecord;
  onClose: () => void;
  onLogged: (informedTo: string) => void;
}) {
  const { logCriticalLabCall } = useLaboratory();
  const [informedTo, setInformedTo] = useState(order.doctorName);

  return (
    <AppFormModal
      open
      onClose={onClose}
      title="Log critical value doctor notification"
      subtitle={`${order.orderNumber} · ${order.patientName} (${order.testName})`}
      icon={
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]">
          <PhoneCall className="h-4 w-4" />
        </div>
      }
      maxWidth="max-w-md"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!informedTo.trim()) return;
          logCriticalLabCall(order.id, informedTo);
          onLogged(informedTo);
          onClose();
        }}
        className="space-y-4 p-5 text-xs"
      >
        <div className="rounded-xl bg-[var(--fy-rose-bg)] p-3 text-[var(--fy-rose)]">
          {order.results
            ?.filter((r) => r.flag === "Critical")
            .map((r) => `${r.label}: ${r.value} ${r.unit} (Ref ${r.referenceRange})`)
            .join(" · ")}
        </div>
        <div>
          <label className="mb-1 block font-semibold text-[var(--fy-text)]">
            Doctor / Clinician informed *
          </label>
          <Input
            required
            value={informedTo}
            onChange={(e) => setInformedTo(e.target.value)}
            className="border-border bg-muted"
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Confirm informed</Button>
        </div>
      </form>
    </AppFormModal>
  );
}
