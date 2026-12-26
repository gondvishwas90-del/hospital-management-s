import {
  DIAGNOSES_MASTER,
  LAB_TESTS_MASTER,
  MEDICINES_MASTER,
} from "@/lib/data/hms-seed";
import type {
  AppointmentRecord,
  ConsultationRecord,
  DoctorInfo,
  OpdEncounterRecord,
  PatientRecord,
  PrescriptionTemplate,
  WardPatientRecord,
} from "@/types/hms.types";
import type { DoctorQueueFilter, WardFilterMode } from "../types/doctor.types";

export function computeDoctorQueueMetrics(params: {
  doctorId: string;
  encounters: OpdEncounterRecord[];
  appointments: AppointmentRecord[];
  todayIso: string;
}) {
  const { doctorId, encounters, appointments, todayIso } = params;
  const docEncs = encounters.filter(
    (e) => e.doctorId === doctorId && e.status !== "cancelled"
  );
  const waiting = docEncs.filter((e) => e.status === "waiting");
  const consulting = docEncs.filter((e) => e.status === "in-consultation");
  const completed = docEncs.filter((e) => e.status === "completed");
  const pending = [...consulting, ...waiting];

  const upcomingAppts = appointments.filter(
    (a) =>
      a.doctorId === doctorId &&
      a.date === todayIso &&
      (a.status === "booked" || a.status === "confirmed")
  );

  const completedWithDur = completed.filter(
    (e) => typeof e.consultMinutes === "number"
  );
  const avgConsultMinutes =
    completedWithDur.length > 0
      ? Math.round(
          completedWithDur.reduce((s, e) => s + (e.consultMinutes ?? 11), 0) /
            completedWithDur.length
        )
      : null;

  return {
    allEncounters: docEncs,
    waiting,
    consulting,
    completed,
    pending,
    heroEncounter: consulting[0] ?? waiting[0] ?? null,
    heroState: consulting[0] ? ("consulting" as const) : waiting[0] ? ("waiting" as const) : null,
    totalToday: docEncs.length,
    appointmentsToCome: upcomingAppts.length,
    avgConsultMinutes,
  };
}

export function filterDoctorQueue(
  encounters: OpdEncounterRecord[],
  filter: DoctorQueueFilter
): OpdEncounterRecord[] {
  if (filter === "pending") {
    return encounters.filter(
      (e) => e.status === "waiting" || e.status === "in-consultation"
    );
  }
  if (filter === "completed") {
    return encounters.filter((e) => e.status === "completed");
  }
  return encounters;
}

export function createInitialConsultationDraft(
  encounter: OpdEncounterRecord,
  patient?: PatientRecord,
  existing?: ConsultationRecord
): ConsultationRecord {
  if (existing) return existing;
  return {
    encounterId: encounter.id,
    patientId: encounter.patientId,
    doctorId: encounter.doctorId,
    vitals: {
      bp: "",
      pulse: "",
      temp: "",
      spo2: "",
      respRate: "",
      weight: "",
      height: "",
    },
    chiefComplaint: encounter.complaint ?? patient?.complaint ?? "",
    clinicalExamination: "",
    clinicalNotes: "",
    knownAllergies: patient?.allergies ?? "",
    diagnoses: [],
    prescription: [],
    scannedImages: [],
    investigationsMode: "none",
    investigationUrgency: "Routine",
    advice: "",
    recommendIpd: false,
    admissionReason: "",
    preferredWard: "General",
    admissionPriority: "Routine",
    locked: encounter.status === "completed",
  };
}

export function rankRxTemplatesByDiagnoses(
  templates: PrescriptionTemplate[],
  diagnoses: string[]
): PrescriptionTemplate[] {
  if (diagnoses.length === 0) return templates;
  const hay = diagnoses.join(" ").toLowerCase();
  return [...templates].sort((a, b) => {
    const scoreA = a.keywords.filter((k) => hay.includes(k)).length;
    const scoreB = b.keywords.filter((k) => hay.includes(k)).length;
    return scoreB - scoreA;
  });
}

export function searchDiagnosisSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return DIAGNOSES_MASTER.filter((d) => d.toLowerCase().includes(q)).slice(0, 6);
}

export function searchMedicinesCatalog(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return MEDICINES_MASTER.filter(
    (m) =>
      m.name.toLowerCase().includes(q) ||
      m.generic.toLowerCase().includes(q) ||
      m.form.toLowerCase().includes(q)
  ).slice(0, 7);
}

export function searchLabTestsCatalog(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return LAB_TESTS_MASTER.slice(0, 6);
  return LAB_TESTS_MASTER.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
  ).slice(0, 7);
}

export function filterWardPatients(params: {
  wardPatients: WardPatientRecord[];
  doctorFilterId: string;
  doctors: DoctorInfo[];
  mode: WardFilterMode;
}): {
  scoped: WardPatientRecord[];
  myCount: number;
  deptCount: number;
  allCount: number;
  seenCount: number;
  remainingCount: number;
  newReportsCount: number;
  vitalsAlertsCount: number;
} {
  const { wardPatients, doctorFilterId, doctors, mode } = params;
  const selectedDoc =
    doctorFilterId === "all"
      ? null
      : doctors.find((d) => d.id === doctorFilterId) ?? null;

  const myList = selectedDoc
    ? wardPatients.filter((w) => w.doctorId === selectedDoc.id)
    : wardPatients;
  const deptList = selectedDoc
    ? wardPatients.filter((w) => w.department === selectedDoc.department)
    : wardPatients;

  const scoped =
    doctorFilterId === "all"
      ? wardPatients
      : mode === "my"
      ? myList
      : mode === "dept"
      ? deptList
      : wardPatients;

  const seenCount = scoped.filter((w) => w.seenToday).length;
  const remainingCount = scoped.length - seenCount;
  const newReportsCount = scoped.reduce((s, w) => s + w.newReportsCount, 0);
  const vitalsAlertsCount = scoped.filter((w) =>
    w.vitalsTrend.some((v) => Boolean(v.alertText))
  ).length;

  return {
    scoped,
    myCount: myList.length,
    deptCount: deptList.length,
    allCount: wardPatients.length,
    seenCount,
    remainingCount,
    newReportsCount,
    vitalsAlertsCount,
  };
}
