"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  FlaskConical,
  HeartPulse,
  Pill,
  Send,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { FormSection } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import { searchMedicinesCatalog } from "@/features/doctor/services/doctor.service";
import { makeInitials } from "@/lib/utils";
import type { WardPatientRecord, WardVitalReading } from "@/types/hms.types";

export function WardChartView({
  wardPatient,
  onBack,
  onToast,
}: {
  wardPatient: WardPatientRecord;
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const { markWardPatientVisited, sendWardIndent, saveDischargeSummary } = useDoctor();
  const [roundNote, setRoundNote] = useState("");
  const [dischargeOpen, setDischargeOpen] = useState(false);
  const [indentOpen, setIndentOpen] = useState(false);

  // Discharge Summary modal state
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
  const [followUp, setFollowUp] = useState(wardPatient.dischargeSummary?.followUp ?? "After 7 days");

  // Send Indent modal state
  const [indentMedQuery, setIndentMedQuery] = useState("");
  const [selectedMedName, setSelectedMedName] = useState("");
  const [indentUrgency, setIndentUrgency] = useState<"Routine" | "Urgent">("Routine");
  const [indentNote, setIndentNote] = useState("");

  const medSuggestions = useMemo(
    () => searchMedicinesCatalog(indentMedQuery),
    [indentMedQuery]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !dischargeOpen && !indentOpen) {
        onBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dischargeOpen, indentOpen, onBack]);

  const vitalsColumns: AppTableColumn<WardVitalReading>[] = [
    { key: "time", header: "Time", render: (v) => <span className="font-semibold text-foreground">{v.time}</span> },
    { key: "bp", header: "BP", render: (v) => v.bp },
    { key: "pulse", header: "Pulse", render: (v) => v.pulse },
    { key: "temp", header: "Temp", render: (v) => v.temp },
    {
      key: "spo2",
      header: "SpO₂",
      render: (v) => (
        <span className={v.alertText ? "font-bold text-[var(--fy-rose)]" : ""}>{v.spo2}</span>
      ),
    },
    { key: "rr", header: "RR", render: (v) => v.rr },
    { key: "io", header: "I / O", render: (v) => v.io },
    { key: "by", header: "By", render: (v) => <span className="text-muted-foreground">{v.by}</span> },
  ];

  return (
    <div className="space-y-5 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full bg-card p-2 text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)]"
            title="Back (Esc)"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-foreground">
              {wardPatient.patientName}
            </h2>
            <p className="text-xs text-muted-foreground">
              {wardPatient.ward} · Bed {wardPatient.bed} · {wardPatient.ipdNumber} · Day{" "}
              {wardPatient.dayNumber}
            </p>
          </div>
        </div>
        <StatusBadge label="Active" tone="green" />
      </div>

      {/* Patient Summary Card */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#cdeccf] text-sm font-bold text-[#131a15]">
            {makeInitials(wardPatient.patientName)}
          </div>
          <div>
            <div className="text-base font-bold text-foreground">{wardPatient.patientName}</div>
            <div className="text-xs text-muted-foreground">
              {wardPatient.uhid} · {wardPatient.ageYears}Y · {wardPatient.gender} ·{" "}
              {wardPatient.mobile}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4 text-xs sm:grid-cols-4">
          <div>
            <div className="text-muted-foreground">Ward &amp; bed</div>
            <div className="mt-0.5 font-semibold text-foreground">
              {wardPatient.ward} · {wardPatient.bed}
            </div>
          </div>
          <div>
            <div className="text-muted-foreground">Consultant</div>
            <div className="mt-0.5 font-semibold text-foreground">{wardPatient.doctorName}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Stay</div>
            <div className="mt-0.5 font-semibold text-foreground">Day {wardPatient.dayNumber}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Day shift nurse</div>
            <div className="mt-0.5 font-semibold text-foreground">
              {wardPatient.assignedNurse ?? "Unassigned"}
            </div>
          </div>
        </div>
        <div className="mt-3 text-xs text-foreground">
          <strong>Reason for admission:</strong> {wardPatient.admissionReason}
        </div>
      </div>

      {/* Vitals Trend */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="mb-3 flex items-center justify-between">
          <FormSection title="Vitals trend" icon={<HeartPulse className="h-4 w-4" />}>
            <p className="text-xs text-muted-foreground">
              Last {wardPatient.vitalsTrend.length} reading(s) · newest first
            </p>
          </FormSection>
          {wardPatient.vitalsDue && <StatusBadge label="Due now" tone="amber" />}
        </div>

        <AppTable
          data={wardPatient.vitalsTrend}
          columns={vitalsColumns}
          rowKey={(v) => v.id}
          minWidthClass="min-w-[640px]"
          emptyMessage="No vitals recorded yet"
        />
      </div>

      {/* Notes, Investigations & Medicines Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Rounds today" icon={<ClipboardList className="h-4 w-4" />}>
            {wardPatient.roundsToday.length === 0 ? (
              <EmptyState
                icon={<ClipboardList className="h-6 w-6 opacity-40" />}
                message="Nobody has recorded a visit today"
              />
            ) : (
              <div className="space-y-2.5 text-xs">
                {wardPatient.roundsToday.map((r) => (
                  <div key={r.id} className="rounded-xl bg-muted p-3">
                    <div className="font-semibold text-foreground">
                      {r.doctorName} · {r.timestamp}
                    </div>
                    <div className="mt-1 text-muted-foreground">{r.note}</div>
                  </div>
                ))}
              </div>
            )}
          </FormSection>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Recent notes" icon={<FileCheck2 className="h-4 w-4" />}>
            {wardPatient.recentNotes.length === 0 ? (
              <EmptyState
                icon={<FileCheck2 className="h-6 w-6 opacity-40" />}
                message="No notes yet"
              />
            ) : (
              <div className="space-y-2.5 text-xs">
                {wardPatient.recentNotes.map((n) => (
                  <div key={n.id} className="rounded-xl bg-muted p-3">
                    <div className="font-semibold text-foreground">
                      {n.doctorName} · {n.timestamp}
                    </div>
                    <div className="mt-1 text-muted-foreground">{n.note}</div>
                  </div>
                ))}
              </div>
            )}
          </FormSection>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Investigations" icon={<FlaskConical className="h-4 w-4" />}>
            {wardPatient.investigations.length === 0 ? (
              <EmptyState
                icon={<FlaskConical className="h-6 w-6 opacity-40" />}
                message="No tests ordered for this admission"
              />
            ) : (
              <ul className="space-y-2 text-xs">
                {wardPatient.investigations.map((inv, idx) => (
                  <li key={idx} className="rounded-xl bg-muted px-3 py-2 font-medium text-foreground">
                    {inv}
                  </li>
                ))}
              </ul>
            )}
          </FormSection>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <FormSection title="Medicines · last 24 h" icon={<Pill className="h-4 w-4" />}>
            {wardPatient.medicinesLast24h.length === 0 ? (
              <EmptyState
                icon={<Pill className="h-6 w-6 opacity-40" />}
                message="None issued in the last 24 hours"
              />
            ) : (
              <ul className="space-y-2 text-xs">
                {wardPatient.medicinesLast24h.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between rounded-xl bg-muted px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold text-foreground">{m.medicineName}</div>
                      <div className="text-muted-foreground">
                        {m.sentAt} · {m.by}
                        {m.note ? ` · ${m.note}` : ""}
                      </div>
                    </div>
                    <StatusBadge
                      label={m.urgency}
                      tone={m.urgency === "Urgent" ? "amber" : "blue"}
                    />
                  </li>
                ))}
              </ul>
            )}
          </FormSection>
        </div>
      </div>

      {/* Record This Round */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Record this round" icon={<ClipboardList className="h-4 w-4" />}>
          <p className="text-xs text-muted-foreground">
            Saved with the time and your name. The note goes to the doctor notes.
          </p>
          <textarea
            rows={3}
            value={roundNote}
            onChange={(e) => setRoundNote(e.target.value)}
            placeholder="Round note (optional)"
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)]"
          />
        </FormSection>
      </div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 z-20 flex flex-wrap items-center justify-end gap-2.5 border-t border-border bg-card/95 px-6 py-3 backdrop-blur-xs">
        <Link href="/dashboard/ipd">
          <Button variant="secondary" size="sm">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Full IPD record</span>
          </Button>
        </Link>
        <Button variant="secondary" size="sm" onClick={() => setDischargeOpen(true)}>
          <FileCheck2 className="h-3.5 w-3.5" />
          <span>Discharge summary</span>
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setIndentOpen(true)}>
          <Send className="h-3.5 w-3.5" />
          <span>Send indent</span>
        </Button>
        <Button
          size="sm"
          onClick={() => {
            markWardPatientVisited(wardPatient.id, wardPatient.doctorId, roundNote);
            setRoundNote("");
            onToast(`Round recorded for ${wardPatient.patientName}`);
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Mark visited</span>
        </Button>
      </div>

      {/* Discharge Summary Modal */}
      {dischargeOpen && (
        <AppFormModal
          open
          onClose={() => setDischargeOpen(false)}
          title="Discharge summary"
          subtitle={`${wardPatient.patientName} · ${wardPatient.ipdNumber}`}
          maxWidth="max-w-lg"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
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
              setDischargeOpen(false);
              onToast("Discharge summary saved");
            }}
            className="max-h-[75vh] space-y-3 overflow-y-auto p-5 text-xs"
          >
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Final diagnosis *
              </label>
              <input
                type="text"
                required
                value={finalDiagnosis}
                onChange={(e) => setFinalDiagnosis(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Course in hospital / treatment given
              </label>
              <textarea
                rows={2}
                value={courseInHospital}
                onChange={(e) => setCourseInHospital(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">Procedures</label>
              <input
                type="text"
                value={procedures}
                onChange={(e) => setProcedures(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Condition at discharge *
              </label>
              <input
                type="text"
                required
                value={conditionAtDischarge}
                onChange={(e) => setConditionAtDischarge(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Medications on discharge
              </label>
              <textarea
                rows={2}
                value={medicationsOnDischarge}
                onChange={(e) => setMedicationsOnDischarge(e.target.value)}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">Advice</label>
                <input
                  type="text"
                  value={advice}
                  onChange={(e) => setAdvice(e.target.value)}
                  className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--fy-text)]">Follow-up</label>
                <input
                  type="text"
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setDischargeOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save summary</Button>
            </div>
          </form>
        </AppFormModal>
      )}

      {/* Send Indent Modal */}
      {indentOpen && (
        <AppFormModal
          open
          onClose={() => setIndentOpen(false)}
          title="Send indent"
          subtitle={`${wardPatient.patientName} · ${wardPatient.ward} · Bed ${wardPatient.bed} · to Pharmacy`}
          maxWidth="max-w-md"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const chosen = selectedMedName || indentMedQuery.trim();
              if (!chosen) return;
              sendWardIndent({
                wardPatientId: wardPatient.id,
                medicineName: chosen,
                urgency: indentUrgency,
                note: indentNote,
                by: wardPatient.doctorName,
              });
              setIndentMedQuery("");
              setSelectedMedName("");
              setIndentNote("");
              setIndentOpen(false);
              onToast(`Indent sent to Pharmacy: ${chosen}`);
            }}
            className="space-y-4 p-5 text-xs"
          >
            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                Add medicine *
              </label>
              <input
                type="text"
                value={selectedMedName || indentMedQuery}
                onChange={(e) => {
                  setSelectedMedName("");
                  setIndentMedQuery(e.target.value);
                }}
                placeholder="Search medicine for ward indent..."
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
              {medSuggestions.length > 0 && !selectedMedName && (
                <div className="mt-1.5 divide-y divide-border/70 rounded-xl border border-border bg-muted/60">
                  {medSuggestions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMedName(m.name)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-[var(--fy-soft)]"
                    >
                      <span className="font-semibold text-foreground">{m.name}</span>
                      <span className="text-muted-foreground">Stock {m.stock}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block font-semibold text-[var(--fy-text)]">Urgency</label>
              <div className="grid grid-cols-2 rounded-full bg-muted p-1 font-semibold">
                {(["Routine", "Urgent"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setIndentUrgency(u)}
                    className={`rounded-full py-1.5 transition ${
                      indentUrgency === u ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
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
                value={indentNote}
                onChange={(e) => setIndentNote(e.target.value)}
                placeholder="Deliver to nursing station..."
                className="w-full rounded-xl border border-border bg-muted px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setIndentOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send indent</Button>
            </div>
          </form>
        </AppFormModal>
      )}
    </div>
  );
}
