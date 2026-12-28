"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  BedDouble,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  History,
  Mic,
  Pill,
  Plus,
  Printer,
  Save,
  Share2,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import { FormSection, SelectField } from "@/components/forms/form-fields";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import {
  createInitialConsultationDraft,
  rankRxTemplatesByDiagnoses,
  searchDiagnosisSuggestions,
  searchLabTestsCatalog,
  searchMedicinesCatalog,
} from "@/features/doctor/services/doctor.service";
import {
  CLINICAL_TEMPLATES_OPTIONS,
  DICTATION_LANG_OPTIONS,
  PRESCRIPTION_ROUTES,
} from "@/features/doctor/utils/doctor.utils";
import { DISPLAY_DATE, shiftIsoDate, TODAY_ISO } from "@/lib/date-utils";
import { makeInitials } from "@/lib/utils";
import type {
  AdmissionPriority,
  ConsultationRecord,
  DictationLanguage,
  MedicineMasterItem,
  OpdEncounterRecord,
  PrescriptionRoute,
  PrescriptionTemplate,
  UrgencyLevel,
} from "@/types/hms.types";
import {
  ConfirmCompleteModal,
  PatientHistoryDrawer,
  PostCompleteModal,
  SaveRxTemplateModal,
  TransferDoctorModal,
} from "./consultation-modals";

const SUGGESTED_LAB_IDS = ["lab1", "lab2"];

export function ConsultationWorkspace({
  encounter,
  waitingRemaining,
  onBack,
  onToast,
}: {
  encounter: OpdEncounterRecord;
  waitingRemaining: number;
  onBack: () => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    patients,
    encounters,
    consultations,
    rxTemplates,
    labOrders,
    saveConsultationDraft,
    completeConsultation,
    transferEncounterDoctor,
    saveRxTemplate,
    orderLabTest,
    cancelLabOrder,
  } = useDoctor();

  const patient = useMemo(
    () => patients.find((p) => p.id === encounter.patientId),
    [encounter.patientId, patients]
  );

  const [draft, setDraft] = useState<ConsultationRecord>(() =>
    createInitialConsultationDraft(encounter, patient, consultations[encounter.id])
  );
  const [dictationLang, setDictationLang] = useState<DictationLanguage>("en");
  const [dictatingField, setDictatingField] = useState<string | null>(null);
  const [diagQuery, setDiagQuery] = useState("");
  const [medQuery, setMedQuery] = useState("");
  const [bulkDays, setBulkDays] = useState("");
  const [labQuery, setLabQuery] = useState("");
  const [showCustomFollowUp, setShowCustomFollowUp] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [saveTplOpen, setSaveTplOpen] = useState(false);
  const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);
  const [postCompleteOpen, setPostCompleteOpen] = useState(false);

  const diagInputRef = useRef<HTMLInputElement>(null);
  const medInputRef = useRef<HTMLInputElement>(null);
  const labInputRef = useRef<HTMLInputElement>(null);
  const scanFileRef = useRef<HTMLInputElement>(null);

  const locked = draft.locked || encounter.status === "completed";

  const encounterLabOrders = useMemo(
    () => labOrders.filter((o) => o.encounterId === encounter.id),
    [encounter.id, labOrders]
  );

  const rankedTemplates = useMemo(
    () => rankRxTemplatesByDiagnoses(rxTemplates, draft.diagnoses),
    [draft.diagnoses, rxTemplates]
  );
  const suggestedTemplates = rankedTemplates.slice(0, 3);
  const diagSuggestions = useMemo(() => searchDiagnosisSuggestions(diagQuery), [diagQuery]);
  const medSuggestions = useMemo(() => searchMedicinesCatalog(medQuery), [medQuery]);
  const labSuggestions = useMemo(() => searchLabTestsCatalog(labQuery), [labQuery]);

  const pastEncounters = useMemo(
    () =>
      encounters.filter(
        (e) => e.patientId === encounter.patientId && e.id !== encounter.id
      ),
    [encounter.id, encounter.patientId, encounters]
  );
  const patientLabOrders = useMemo(
    () => labOrders.filter((o) => o.patientId === encounter.patientId),
    [encounter.patientId, labOrders]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        onBack();
        return;
      }
      if (locked) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveConsultationDraft(draft);
        onToast("Consultation draft saved");
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        diagInputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "m") {
        e.preventDefault();
        medInputRef.current?.focus();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setDraft((prev) => ({ ...prev, investigationsMode: "order" }));
        setTimeout(() => labInputRef.current?.focus(), 40);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "h") {
        e.preventDefault();
        setHistoryOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        setConfirmCompleteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [draft, locked, onBack, onToast, saveConsultationDraft]);

  const toggleDictation = (field: "chiefComplaint" | "clinicalExamination" | "clinicalNotes" | "advice") => {
    if (locked) return;
    if (dictatingField === field) {
      setDictatingField(null);
      return;
    }
    setDictatingField(field);
    onToast(`Dictation active (${dictationLang.toUpperCase()})`);
  };

  const addDiagnosis = (label: string) => {
    const clean = label.trim();
    if (!clean || draft.diagnoses.includes(clean)) return;
    setDraft((prev) => ({ ...prev, diagnoses: [...prev.diagnoses, clean] }));
    setDiagQuery("");
  };

  const addMedicine = (med: MedicineMasterItem) => {
    setDraft((prev) => ({
      ...prev,
      prescription: [
        ...prev.prescription,
        {
          id: `rx_${Date.now()}_${prev.prescription.length}`,
          medicineId: med.id,
          name: med.name,
          composition: `${med.generic} · ${med.strength} · ${med.form}`,
          dose: med.defaultDose,
          frequency: med.defaultFrequency,
          route: med.defaultRoute,
          days: Number(bulkDays) > 0 ? Number(bulkDays) : 5,
          instructions: med.defaultInstructions,
          lowStock: med.stock <= med.reorderLevel,
        },
      ],
    }));
    setMedQuery("");
  };

  const applyRxTemplate = (tpl: PrescriptionTemplate) => {
    if (locked) return;
    const daysOverride = Number(bulkDays) > 0 ? Number(bulkDays) : null;
    setDraft((prev) => ({
      ...prev,
      prescription: [
        ...prev.prescription,
        ...tpl.items.map((item, idx) => ({
          ...item,
          id: `rx_${Date.now()}_${prev.prescription.length}_${idx}`,
          days: daysOverride ?? item.days,
        })),
      ],
    }));
    onToast(`Applied template: ${tpl.name}`);
  };

  const handleOrderLab = (testId: string, testName: string) => {
    if (locked) return;
    if (encounterLabOrders.some((o) => o.testId === testId)) return;
    const rec = orderLabTest({
      encounterId: encounter.id,
      patientId: encounter.patientId,
      doctorId: encounter.doctorId,
      testId,
      testName,
      urgency: draft.investigationUrgency,
    });
    if (rec) {
      setLabQuery("");
      onToast(`Lab order created (${rec.orderNumber})`);
    }
  };

  const handleScanUpload = (files: FileList | null) => {
    if (!files || locked) return;
    const remaining = 5 - draft.scannedImages.length;
    const picked = Array.from(files).slice(0, remaining);
    picked.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setDraft((prev) =>
            prev.scannedImages.length < 5
              ? { ...prev, scannedImages: [...prev.scannedImages, reader.result as string] }
              : prev
          );
        }
      };
      reader.readAsDataURL(f);
    });
  };

  const inputCls =
    "border-border bg-muted text-foreground placeholder:text-[var(--fy-faint)] focus:border-[var(--fy-600)] disabled:opacity-70";
  const areaCls =
    "w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-[var(--fy-faint)] focus:border-[var(--fy-600)] disabled:opacity-70";

  return (
    <div className="space-y-5 pb-24">
      {/* Top Patient Hero Banner */}
      <div className="fy-hero relative overflow-hidden rounded-[22px] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              title="Back to queue (Alt+←)"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#b3f6ff] text-sm font-bold text-[#002429]">
              {makeInitials(encounter.patientName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold leading-tight">{encounter.patientName}</h2>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold">
                  {locked ? "Completed" : "In Consultation"}
                </span>
                <span className="rounded-full bg-[#b3f6ff]/25 px-2.5 py-0.5 text-[11px] font-semibold text-[#b3f6ff]">
                  {encounter.source === "walk-in" ? "New" : "Appointment"}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-white/80">
                {encounter.uhid} · {encounter.ageGender} · {encounter.mobile}
                {locked && (draft.completedAt || encounter.completedAtTime)
                  ? ` · Completed ${draft.completedAt ?? encounter.completedAtTime} · record locked`
                  : ""}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              <History className="h-3.5 w-3.5" />
              <span>History</span>
            </button>
            {locked ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    onToast("Preparing prescription print view");
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[var(--fy-950)] transition hover:bg-[#b3f6ff]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Rx</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToast(`Rx summary link copied for ${config.hospitalName}`)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setTransferOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>Transfer</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveConsultationDraft(draft);
                    onToast("Consultation draft saved");
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCompleteOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f1f8f3] px-4 text-xs font-bold text-[var(--fy-950)] shadow-xs transition hover:bg-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Complete</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Info + Shortcuts Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-card px-5 py-3 text-xs shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <strong className="text-foreground">Token:</strong> {encounter.tokenNumber}
          </span>
          <span>
            <strong className="text-foreground">Visit no.:</strong> {encounter.visitNumber}
          </span>
          <span>
            <strong className="text-foreground">Visit time:</strong> {DISPLAY_DATE}, {encounter.createdAtTime}
          </span>
          <span>
            <strong className="text-foreground">Blood group:</strong> {patient?.bloodGroup ?? "—"}
          </span>
          {encounter.complaint && (
            <span className="text-[var(--fy-text)]">
              <strong>Reason:</strong> {encounter.complaint}
            </span>
          )}
        </div>
        {!locked && (
          <div className="hidden text-[11px] text-muted-foreground xl:block">
            <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+D</kbd> diagnosis ·{" "}
            <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+M</kbd> medicine ·{" "}
            <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+L</kbd> lab ·{" "}
            <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+S</kbd> save ·{" "}
            <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl+Enter</kbd> complete
          </div>
        )}
      </div>

      {/* Card 1: Vitals */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Vitals" icon={<HeartPulse className="h-4 w-4" />}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {(
              [
                { key: "bp", label: "BP", ph: "120/80" },
                { key: "pulse", label: "Pulse", ph: "76 /min" },
                { key: "temp", label: "Temp", ph: "98.6 °F" },
                { key: "spo2", label: "SpO₂", ph: "98 %" },
                { key: "respRate", label: "Resp. rate", ph: "18 /min" },
                { key: "weight", label: "Weight", ph: "65 kg" },
                { key: "height", label: "Height", ph: "170 cm" },
              ] as const
            ).map((f) => (
              <div key={f.key}>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
                  {f.label}
                </label>
                <Input
                  className={inputCls}
                  disabled={locked}
                  value={draft.vitals[f.key]}
                  placeholder={f.ph}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, [f.key]: e.target.value },
                    }))
                  }
                />
              </div>
            ))}
          </div>
        </FormSection>
      </div>

      {/* Card 2: Complaint & examination */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Complaint & examination" icon={<Stethoscope className="h-4 w-4" />}>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              Reception noted:{" "}
              <strong className="text-foreground">{encounter.complaint ?? "—"}</strong>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {CLINICAL_TEMPLATES_OPTIONS.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={locked}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      chiefComplaint: prev.chiefComplaint
                        ? `${prev.chiefComplaint}\n${tpl.chiefComplaint}`
                        : tpl.chiefComplaint,
                      clinicalExamination: prev.clinicalExamination
                        ? `${prev.clinicalExamination}\n${tpl.examination}`
                        : tpl.examination,
                    }))
                  }
                  className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)] transition hover:brightness-95 disabled:opacity-50"
                >
                  + {tpl.label}
                </button>
              ))}
              <select
                value={dictationLang}
                disabled={locked}
                onChange={(e) => setDictationLang(e.target.value as DictationLanguage)}
                className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-semibold text-foreground outline-none"
                aria-label="Dictation language"
              >
                {DICTATION_LANG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {(
              [
                { key: "chiefComplaint", label: "Chief complaint", ph: "Primary symptoms & duration" },
                { key: "clinicalExamination", label: "Clinical examination", ph: "General & systemic findings" },
                { key: "clinicalNotes", label: "Clinical notes", ph: "Working impression / additional notes" },
              ] as const
            ).map((field) => (
              <div key={field.key} className={field.key === "clinicalNotes" ? "lg:col-span-2" : ""}>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-[var(--fy-text)]">
                    {field.label}
                  </label>
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => toggleDictation(field.key)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      dictatingField === field.key
                        ? "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Mic className="h-3 w-3" />
                    <span>{dictatingField === field.key ? "Listening..." : "Dictate"}</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  disabled={locked}
                  value={draft[field.key]}
                  placeholder={field.ph}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className={areaCls}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--fy-amber)]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Known allergies (saved to patient record)</span>
            </label>
            <Input
              className={inputCls}
              disabled={locked}
              value={draft.knownAllergies}
              placeholder="e.g., Penicillin, Sulfa drugs, None known"
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, knownAllergies: e.target.value }))
              }
            />
          </div>
        </FormSection>
      </div>

      {/* Card 3: Diagnosis / assessment */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Diagnosis / assessment" icon={<ClipboardList className="h-4 w-4" />}>
          {draft.diagnoses.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {draft.diagnoses.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]"
                >
                  <span>{d}</span>
                  {!locked && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          diagnoses: prev.diagnoses.filter((x) => x !== d),
                        }))
                      }
                      aria-label={`Remove ${d}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}

          <div className="relative">
            <input
              ref={diagInputRef}
              type="text"
              disabled={locked}
              value={diagQuery}
              onChange={(e) => setDiagQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (diagQuery.trim()) {
                    addDiagnosis(diagSuggestions[0] ?? diagQuery);
                  } else {
                    medInputRef.current?.focus();
                  }
                }
              }}
              placeholder="Type or say a diagnosis, Enter to add · empty Enter → medicines"
              className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)] disabled:opacity-70"
            />
            {diagSuggestions.length > 0 && !locked && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {diagSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addDiagnosis(s)}
                    className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground hover:bg-[var(--fy-soft)] hover:text-[var(--fy-text)]"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </FormSection>
      </div>

      {/* Card 4: Prescription */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Prescription" icon={<Pill className="h-4 w-4" />}>
          <p className="text-xs text-muted-foreground">
            Templates are applied as an editable draft. Only confirmed prescriptions reach Medical.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Suggested templates:
              </span>
              {suggestedTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  disabled={locked}
                  onClick={() => applyRxTemplate(tpl)}
                  className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)] transition hover:brightness-95 disabled:opacity-50"
                >
                  {tpl.name}
                </button>
              ))}
            </div>

            <select
              value=""
              disabled={locked}
              onChange={(e) => {
                const found = rxTemplates.find((t) => t.id === e.target.value);
                if (found) applyRxTemplate(found);
              }}
              className="rounded-full border border-border bg-muted px-3.5 py-1.5 text-xs font-semibold text-foreground outline-none"
            >
              <option value="">All templates ({rxTemplates.length})</option>
              {rankedTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} [{t.scope} · {t.items.length} med]
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-9">
              <input
                ref={medInputRef}
                type="text"
                disabled={locked}
                value={medQuery}
                onChange={(e) => setMedQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && medSuggestions.length > 0) {
                    e.preventDefault();
                    addMedicine(medSuggestions[0]);
                  }
                }}
                placeholder="Add medicine — type, Enter to add"
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)] disabled:opacity-70"
              />
            </div>
            <div className="sm:col-span-3">
              <Input
                className={inputCls}
                disabled={locked}
                type="number"
                min={1}
                value={bulkDays}
                onChange={(e) => setBulkDays(e.target.value)}
                placeholder="Days (all)"
              />
            </div>
          </div>

          {medSuggestions.length > 0 && !locked && (
            <div className="divide-y divide-border/70 rounded-xl border border-border bg-muted/60">
              {medSuggestions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => addMedicine(m)}
                  className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs hover:bg-[var(--fy-soft)]"
                >
                  <div>
                    <span className="font-bold text-foreground">{m.name}</span>{" "}
                    <span className="text-muted-foreground">
                      · {m.generic} · {m.strength} · {m.form}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                      m.stock <= m.reorderLevel
                        ? "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]"
                        : "bg-card text-foreground"
                    }`}
                  >
                    Stock {m.stock}
                  </span>
                </button>
              ))}
            </div>
          )}

          {draft.prescription.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
              Search a medicine, or apply a template. A handwritten prescription can be photographed below.
            </div>
          ) : (
            <div className="space-y-3">
              {draft.prescription.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-muted/40 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[11px] font-bold text-[var(--fy-text)]">
                        {idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-foreground">{item.name}</span>{" "}
                        <span className="text-muted-foreground">· {item.composition}</span>
                      </div>
                      {item.lowStock && <StatusBadge label="Low stock" tone="red" />}
                    </div>
                    {!locked && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            prescription: prev.prescription.filter((x) => x.id !== item.id),
                          }))
                        }
                        className="rounded-full p-1 text-[var(--fy-rose)] hover:bg-[var(--fy-rose-bg)]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    <Input
                      className={inputCls}
                      disabled={locked}
                      value={item.dose}
                      placeholder="Dose"
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prescription: prev.prescription.map((x) =>
                            x.id === item.id ? { ...x, dose: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <Input
                      className={inputCls}
                      disabled={locked}
                      value={item.frequency}
                      placeholder="1-0-1"
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prescription: prev.prescription.map((x) =>
                            x.id === item.id ? { ...x, frequency: e.target.value } : x
                          ),
                        }))
                      }
                    />
                    <select
                      disabled={locked}
                      value={item.route}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prescription: prev.prescription.map((x) =>
                            x.id === item.id
                              ? { ...x, route: e.target.value as PrescriptionRoute }
                              : x
                          ),
                        }))
                      }
                      className="rounded-xl border border-border bg-muted px-3 py-2 text-xs text-foreground outline-none"
                    >
                      {PRESCRIPTION_ROUTES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <Input
                      className={inputCls}
                      disabled={locked}
                      type="number"
                      min={1}
                      value={item.days}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prescription: prev.prescription.map((x) =>
                            x.id === item.id ? { ...x, days: Number(e.target.value) || 1 } : x
                          ),
                        }))
                      }
                    />
                    <Input
                      className={inputCls}
                      disabled={locked}
                      value={item.instructions}
                      placeholder="Instructions"
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          prescription: prev.prescription.map((x) =>
                            x.id === item.id ? { ...x, instructions: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}

              {!locked && (
                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" onClick={() => setSaveTplOpen(true)}>
                    Save as template
                  </Button>
                </div>
              )}
            </div>
          )}
        </FormSection>
      </div>

      {/* Card 5: Scanned prescription */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Scanned prescription" icon={<Camera className="h-4 w-4" />}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Photo of a handwritten prescription. Goes to Medical with this visit.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-muted-foreground">
                {draft.scannedImages.length} of 5 images
              </span>
              <input
                ref={scanFileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleScanUpload(e.target.files)}
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={locked || draft.scannedImages.length >= 5}
                onClick={() => scanFileRef.current?.click()}
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Scan / Upload</span>
              </Button>
            </div>
          </div>

          {draft.scannedImages.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-2">
              {draft.scannedImages.map((src, i) => (
                <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`Scanned Rx ${i + 1}`} className="h-full w-full object-cover" />
                  {!locked && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          scannedImages: prev.scannedImages.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"
                      aria-label="Remove scan"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </FormSection>
      </div>

      {/* Card 6: Investigations */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection title="Investigations" icon={<FlaskConical className="h-4 w-4" />}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Optional. Ordered tests go straight to the Lab queue.
            </p>
            <div className="inline-flex rounded-full bg-muted p-1 text-xs font-semibold">
              {(
                [
                  { id: "none", label: "No test needed" },
                  { id: "order", label: "Order tests" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={locked}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, investigationsMode: m.id }))
                  }
                  className={`rounded-full px-3.5 py-1 transition ${
                    draft.investigationsMode === m.id
                      ? "fy-primary text-[#f2f8f4]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {draft.investigationsMode === "none" && encounterLabOrders.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No investigation required — the consultation can be completed directly.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-muted p-1 text-xs font-semibold">
                  {(["Routine", "Urgent", "STAT"] as UrgencyLevel[]).map((u) => (
                    <button
                      key={u}
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, investigationUrgency: u }))
                      }
                      className={`rounded-full px-3 py-1 transition ${
                        draft.investigationUrgency === u
                          ? "fy-primary text-[#f2f8f4]"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_LAB_IDS.map((lid) => {
                    const t = labSuggestions.find((x) => x.id === lid) ?? {
                      id: lid,
                      name:
                        lid === "lab1"
                          ? "Complete Blood Count (CBC)"
                          : "Dengue NS1 Antigen",
                    };
                    return (
                      <button
                        key={lid}
                        type="button"
                        disabled={locked}
                        onClick={() => handleOrderLab(t.id, t.name)}
                        className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)] hover:brightness-95 disabled:opacity-50"
                      >
                        + {t.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                ref={labInputRef}
                type="text"
                disabled={locked}
                value={labQuery}
                onChange={(e) => setLabQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && labSuggestions.length > 0) {
                    e.preventDefault();
                    handleOrderLab(labSuggestions[0].id, labSuggestions[0].name);
                  }
                }}
                placeholder="Search lab test, Enter to order"
                className="w-full rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-[var(--fy-600)] disabled:opacity-70"
              />

              {labQuery.trim() && labSuggestions.length > 0 && !locked && (
                <div className="flex flex-wrap gap-1.5">
                  {labSuggestions.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleOrderLab(t.id, t.name)}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground hover:bg-[var(--fy-soft)] hover:text-[var(--fy-text)]"
                    >
                      <Plus className="mr-1 inline h-3 w-3" />
                      {t.name}
                    </button>
                  ))}
                </div>
              )}

              {encounterLabOrders.length > 0 && (
                <div className="divide-y divide-border/70 rounded-xl border border-border">
                  {encounterLabOrders.map((lo) => (
                    <div
                      key={lo.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-foreground">{lo.testName}</div>
                        <div className="text-muted-foreground">
                          {lo.orderNumber} · {lo.urgency}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge label={lo.status} tone="blue" />
                        {!locked && (
                          <button
                            type="button"
                            onClick={() => cancelLabOrder(lo.id)}
                            className="rounded-full p-1 text-[var(--fy-rose)] hover:bg-[var(--fy-rose-bg)]"
                            aria-label="Cancel order"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </FormSection>
      </div>

      {/* Card 7: Follow-up, advice & admission */}
      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FormSection
          title="Follow-up, advice & admission"
          icon={<BedDouble className="h-4 w-4" />}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Follow-up:</span>
            {[
              { label: "3 days", days: 3 },
              { label: "1 week", days: 7 },
              { label: "15 days", days: 15 },
              { label: "1 month", days: 30 },
            ].map((f) => {
              const target = shiftIsoDate(TODAY_ISO, f.days);
              const active = draft.followUpLabel === f.label;
              return (
                <button
                  key={f.label}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setShowCustomFollowUp(false);
                    setDraft((prev) => ({
                      ...prev,
                      followUpLabel: f.label,
                      followUpDate: target,
                    }));
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "fy-primary text-[#f2f8f4]"
                      : "bg-muted text-foreground hover:bg-[var(--fy-soft)]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
            <button
              type="button"
              disabled={locked}
              onClick={() => setShowCustomFollowUp((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground hover:bg-[var(--fy-soft)]"
            >
              <Calendar className="h-3 w-3" />
              <span>Pick date</span>
            </button>
            {draft.followUpDate && (
              <span className="text-xs font-semibold text-[var(--fy-text)]">
                ({draft.followUpDate})
              </span>
            )}
          </div>

          {showCustomFollowUp && (
            <div className="max-w-xs">
              <Input
                type="date"
                className={inputCls}
                disabled={locked}
                value={draft.followUpDate ?? ""}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    followUpLabel: "Custom",
                    followUpDate: e.target.value,
                  }))
                }
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
              Advice to patient
            </label>
            <textarea
              rows={2}
              disabled={locked}
              value={draft.advice}
              placeholder="Hydration, rest, warning signs to report immediately..."
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, advice: e.target.value }))
              }
              className={areaCls}
            />
          </div>

          <div className="rounded-2xl border border-border p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-foreground">
                  Recommend IPD admission
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Creates an admission request for the IPD desk.
                </div>
              </div>
              <input
                type="checkbox"
                disabled={locked}
                checked={draft.recommendIpd}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, recommendIpd: e.target.checked }))
                }
                className="h-4 w-4 rounded border-border"
              />
            </label>

            {draft.recommendIpd && (
              <div className="mt-4 space-y-3 border-t border-border pt-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[var(--fy-text)]">
                    Reason for admission *
                  </label>
                  <textarea
                    rows={2}
                    disabled={locked}
                    value={draft.admissionReason}
                    placeholder="IV hydration, monitoring, specialist observation..."
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, admissionReason: e.target.value }))
                    }
                    className={areaCls}
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SelectField
                    label="Preferred ward"
                    value={draft.preferredWard}
                    placeholder=""
                    onChange={(v) =>
                      setDraft((prev) => ({ ...prev, preferredWard: v }))
                    }
                    options={["General", "Semi-Private", "Private", "ICU"]}
                  />
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[var(--fy-text)]">
                        Priority
                      </span>
                      <PriorityBadge
                        level={
                          draft.admissionPriority === "Emergency"
                            ? "critical"
                            : draft.admissionPriority === "Urgent"
                            ? "high"
                            : "routine"
                        }
                      />
                    </div>
                    <div className="grid grid-cols-3 rounded-full bg-muted p-1 text-xs font-semibold">
                      {(["Routine", "Urgent", "Emergency"] as AdmissionPriority[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          disabled={locked}
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, admissionPriority: p }))
                          }
                          className={`rounded-full py-1.5 transition ${
                            draft.admissionPriority === p
                              ? "fy-primary text-[#f2f8f4]"
                              : "text-muted-foreground"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </FormSection>
      </div>

      {/* Sticky Bottom Actions */}
      {!locked && (
        <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-end gap-3 border-t border-border bg-card/95 px-6 py-3 backdrop-blur-xs">
          <Button
            variant="secondary"
            onClick={() => {
              saveConsultationDraft(draft);
              onToast("Consultation draft saved");
            }}
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save draft</span>
          </Button>
          <Button onClick={() => setConfirmCompleteOpen(true)}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Complete consultation</span>
          </Button>
        </div>
      )}

      {/* Sub-Views & Modals */}
      <PatientHistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        patient={patient}
        pastEncounters={pastEncounters}
        labOrders={patientLabOrders}
      />

      {transferOpen && (
        <TransferDoctorModal
          open
          currentDoctorId={encounter.doctorId}
          onClose={() => setTransferOpen(false)}
          onTransfer={(toDoctorId, reason) => {
            saveConsultationDraft(draft);
            transferEncounterDoctor(encounter.id, toDoctorId, reason);
            onToast("Patient transferred to selected doctor");
            onBack();
          }}
        />
      )}

      {saveTplOpen && (
        <SaveRxTemplateModal
          open
          onClose={() => setSaveTplOpen(false)}
          onSave={(name, shared) => {
            saveRxTemplate({
              name,
              scope: shared ? "Shared" : "Personal",
              keywords: draft.diagnoses.map((d) => d.toLowerCase()),
              items: draft.prescription.map(({ medicineId, name: mName, composition, dose, frequency, route, days, instructions }) => ({
                medicineId,
                name: mName,
                composition,
                dose,
                frequency,
                route,
                days,
                instructions,
              })),
            });
            onToast(`Saved template "${name}"`);
          }}
        />
      )}

      <ConfirmCompleteModal
        open={confirmCompleteOpen}
        draft={draft}
        orderedTestCount={encounterLabOrders.length}
        onClose={() => setConfirmCompleteOpen(false)}
        onConfirm={() => {
          completeConsultation(draft);
          setDraft((prev) => ({ ...prev, locked: true }));
          setConfirmCompleteOpen(false);
          setPostCompleteOpen(true);
        }}
      />

      <PostCompleteModal
        open={postCompleteOpen}
        patientName={encounter.patientName}
        waitingRemaining={waitingRemaining}
        onPrintRx={() => {
          window.print();
          onToast("Preparing prescription print view");
        }}
        onBackToQueue={() => {
          setPostCompleteOpen(false);
          onBack();
        }}
      />
    </div>
  );
}
