"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_HOSPITAL_CONFIG,
  type HospitalConfig,
} from "@/lib/config/hospital-config";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import {
  INITIAL_NURSES,
  INITIAL_PATIENTS,
  INITIAL_WARD_PATIENTS,
  IPD_WARD_DEFINITIONS,
  RX_TEMPLATES_SEED,
} from "@/lib/data/hms-seed";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatToken, formatUhid, makeInitials } from "@/lib/utils";
import type {
  AppointmentRecord,
  AppointmentStatus,
  ConsultationRecord,
  DischargeSummaryData,
  EncounterStatus,
  IpdAdmissionRequest,
  IpdChargeCategory,
  LabOrderRecord,
  Locale,
  NurseRecord,
  NurseShiftType,
  OpdEncounterRecord,
  PatientGender,
  PatientRecord,
  PaymentMode,
  PrescriptionRoute,
  PrescriptionTemplate,
  ThemeMode,
  UrgencyLevel,
  WardPatientRecord,
  WardVitalReading,
} from "@/types/hms.types";

export type { ThemeMode };

export const HMS_ACCENTS = [
  { id: "#1d7347", label: "Forest" },
  { id: "#1f4fa8", label: "Ocean" },
  { id: "#0f766e", label: "Teal" },
  { id: "#b1491d", label: "Ember" },
] as const;

export interface NewPatientInput {
  fullName: string;
  mobile: string;
  gender: PatientGender;
  ageYears: number;
  dob?: string;
  guardianName?: string;
  relation?: string;
  maritalStatus?: string;
  occupation?: string;
  complaint?: string;
  allergies?: string;
  longTermConditions?: string;
  alternateMobile?: string;
  email?: string;
  address?: string;
  cityArea?: string;
  state?: string;
  pinCode?: string;
  bloodGroup?: string;
  idProofType?: string;
  idNumber?: string;
  emergencyContactName?: string;
  emergencyContactMobile?: string;
  emergencyContactRelation?: string;
  referredBy?: string;
  abhaNumber?: string;
  abhaAddress?: string;
  abhaConsent?: boolean;
  hospitalConsent?: boolean;
}

export interface CreateOpdVisitInput {
  patientId: string;
  doctorId: string;
  complaint?: string;
  fee: number;
  paid: boolean;
  paymentMode?: PaymentMode;
  source?: "walk-in" | "appointment";
}

export interface BookAppointmentInput {
  patientId: string;
  doctorId: string;
  date: string;
  timeSlot: string;
  reason?: string;
}

interface HmsContextValue {
  config: HospitalConfig;
  updateConfig: (partial: Partial<HospitalConfig>) => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  accent: string;
  setAccent: (hex: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  checklistOpen: boolean;
  setChecklistOpen: (open: boolean) => void;
  shortcutsOpen: boolean;
  setShortcutsOpen: (open: boolean) => void;
  allToursOpen: boolean;
  setAllToursOpen: (open: boolean) => void;
  changePasswordOpen: boolean;
  setChangePasswordOpen: (open: boolean) => void;
  auditDrawerOpen: boolean;
  setAuditDrawerOpen: (open: boolean) => void;
  tourStep: number | null;
  setTourStep: (step: number | null) => void;
  signedOut: boolean;
  setSignedOut: (signedOut: boolean) => void;
  patients: PatientRecord[];
  appointments: AppointmentRecord[];
  encounters: OpdEncounterRecord[];
  consultations: Record<string, ConsultationRecord>;
  rxTemplates: PrescriptionTemplate[];
  labOrders: LabOrderRecord[];
  admissionRequests: IpdAdmissionRequest[];
  wardPatients: WardPatientRecord[];
  nurses: NurseRecord[];
  collectionToday: number;
  receiptCountToday: number;
  registerPatient: (input: NewPatientInput) => PatientRecord;
  createOpdVisit: (input: CreateOpdVisitInput) => OpdEncounterRecord | null;
  bookAppointment: (input: BookAppointmentInput) => AppointmentRecord | null;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  updateEncounterStatus: (id: string, status: EncounterStatus) => void;
  collectEncounterPayment: (id: string, mode?: PaymentMode) => void;
  saveConsultationDraft: (draft: ConsultationRecord) => void;
  completeConsultation: (draft: ConsultationRecord) => void;
  transferEncounterDoctor: (encounterId: string, toDoctorId: string, reason: string) => void;
  saveRxTemplate: (template: Omit<PrescriptionTemplate, "id">) => PrescriptionTemplate;
  orderLabTest: (input: {
    encounterId?: string;
    patientId: string;
    doctorId: string;
    testId: string;
    testName: string;
    urgency: UrgencyLevel;
  }) => LabOrderRecord | null;
  cancelLabOrder: (orderId: string) => void;
  markWardPatientVisited: (wardPatientId: string, doctorId: string, note?: string) => void;
  sendWardIndent: (input: {
    wardPatientId: string;
    medicineName: string;
    qty?: number;
    unit?: string;
    urgency: "Routine" | "Urgent";
    note?: string;
    by: string;
  }) => void;
  cancelWardIndent: (wardPatientId: string, indentId: string) => void;
  saveDischargeSummary: (wardPatientId: string, summary: Omit<DischargeSummaryData, "savedAt">) => void;
  admitIpdPatient: (input: {
    patientId: string;
    doctorId: string;
    wardName: string;
    bed: string;
    reason: string;
    attendantName?: string;
    attendantPhone?: string;
    advanceAmount?: number;
    requestId?: string;
  }) => WardPatientRecord | null;
  transferIpdBed: (input: {
    wardPatientId: string;
    toWardName: string;
    toBed: string;
    reason: string;
  }) => void;
  collectIpdPayment: (wardPatientId: string, amount: number, isAdvance?: boolean) => void;
  addIpdCharge: (input: {
    wardPatientId: string;
    category: IpdChargeCategory;
    service: string;
    qty: number;
    rate: number;
    discount: number;
  }) => void;
  addIpdNote: (input: {
    wardPatientId: string;
    noteType: "Doctor" | "Nursing";
    note: string;
  }) => void;
  recordWardVitalsAndVisit: (input: {
    wardPatientId: string;
    vital: Omit<WardVitalReading, "id" | "time" | "by">;
    note?: string;
    markVisited?: boolean;
  }) => void;
  directIssueIpdMedicine: (input: {
    wardPatientId: string;
    medicineName: string;
    dose: string;
    frequency: string;
    route: PrescriptionRoute;
    qty: number;
  }) => void;
  cancelIpdTreatment: (wardPatientId: string, treatmentId: string) => void;
  finalizeIpdDischarge: (input: {
    wardPatientId: string;
    discount: number;
    discountReason?: string;
  }) => void;
  updateNurseShift: (nurseId: string, dayKey: string, shift: NurseShiftType) => void;
  copyPreviousWeekRoster: () => void;
  assignNurseToPatient: (wardPatientId: string, nurseName?: string) => void;
  autoAssignNurses: (dayKey: string, shift: "Day" | "Night") => number;
}

const HmsContext = createContext<HmsContextValue | null>(null);

export function HmsProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<HospitalConfig>(DEFAULT_HOSPITAL_CONFIG);
  const [locale, setLocale] = useState<Locale>(DEFAULT_HOSPITAL_CONFIG.defaultLocale);
  const [theme, setTheme] = useState<ThemeMode>(DEFAULT_HOSPITAL_CONFIG.defaultTheme);
  const [accent, setAccent] = useState<string>(DEFAULT_HOSPITAL_CONFIG.defaultAccent);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [allToursOpen, setAllToursOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [signedOut, setSignedOut] = useState(false);

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [encounters, setEncounters] = useState<OpdEncounterRecord[]>([]);
  const [consultations, setConsultations] = useState<Record<string, ConsultationRecord>>({});
  const [rxTemplates, setRxTemplates] = useState<PrescriptionTemplate[]>(RX_TEMPLATES_SEED);
  const [labOrders, setLabOrders] = useState<LabOrderRecord[]>([]);
  const [admissionRequests, setAdmissionRequests] = useState<IpdAdmissionRequest[]>([]);
  const [wardPatients, setWardPatients] = useState<WardPatientRecord[]>(INITIAL_WARD_PATIENTS);
  const [nurses, setNurses] = useState<NurseRecord[]>(INITIAL_NURSES);
  const [ipdCollectionToday, setIpdCollectionToday] = useState(0);
  const [ipdReceiptsToday, setIpdReceiptsToday] = useState(0);
  const [nextUhidSeq, setNextUhidSeq] = useState(88);
  const [nextTokenSeq, setNextTokenSeq] = useState(1);
  const [nextLabSeq, setNextLabSeq] = useState(26);
  const [nextIpdSeq, setNextIpdSeq] = useState(16);
  const [nextIndentSeq, setNextIndentSeq] = useState(4);

  const updateConfig = useCallback((partial: Partial<HospitalConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const registerPatient = useCallback(
    (input: NewPatientInput): PatientRecord => {
      const uhid = formatUhid(
        nextUhidSeq,
        config.uhidPrefix,
        config.uhidPadLength
      );
      setNextUhidSeq((n) => n + 1);
      const record: PatientRecord = {
        id: `p_${Date.now()}`,
        uhid,
        initials: makeInitials(input.fullName),
        fullName: input.fullName.trim(),
        mobile: input.mobile.trim(),
        gender: input.gender,
        ageYears: input.ageYears,
        dob: input.dob,
        guardianName: input.guardianName?.trim() || undefined,
        relation: input.relation || undefined,
        maritalStatus: input.maritalStatus || undefined,
        occupation: input.occupation?.trim() || undefined,
        complaint: input.complaint?.trim() || undefined,
        allergies: input.allergies?.trim() || undefined,
        longTermConditions: input.longTermConditions?.trim() || undefined,
        alternateMobile: input.alternateMobile?.trim() || undefined,
        email: input.email?.trim() || undefined,
        address: input.address?.trim() || undefined,
        cityArea: input.cityArea?.trim() || undefined,
        state: input.state?.trim() || undefined,
        pinCode: input.pinCode?.trim() || undefined,
        bloodGroup: input.bloodGroup || undefined,
        idProofType: input.idProofType || undefined,
        idNumber: input.idNumber?.trim() || undefined,
        emergencyContactName: input.emergencyContactName?.trim() || undefined,
        emergencyContactMobile: input.emergencyContactMobile?.trim() || undefined,
        emergencyContactRelation: input.emergencyContactRelation || undefined,
        referredBy: input.referredBy?.trim() || undefined,
        abhaNumber: input.abhaNumber?.trim() || undefined,
        abhaAddress: input.abhaAddress?.trim() || undefined,
        abhaConsent: input.abhaConsent,
        hospitalConsent: input.hospitalConsent,
        visitsCount: 0,
        balanceDue: 0,
        registeredToday: true,
        createdAt: TODAY_ISO,
      };
      setPatients((prev) => [record, ...prev]);
      return record;
    },
    [config.uhidPadLength, config.uhidPrefix, nextUhidSeq]
  );

  const createOpdVisit = useCallback(
    (input: CreateOpdVisitInput): OpdEncounterRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      const doctor = DOCTORS_MASTER.find((d) => d.id === input.doctorId);
      if (!patient || !doctor) return null;

      const tokenNumber = formatToken(
        nextTokenSeq,
        config.tokenPrefix,
        config.tokenPadLength
      );
      setNextTokenSeq((n) => n + 1);

      const now = new Date();
      const timeStr = now.toLocaleTimeString(config.currencyLocale, {
        hour: "2-digit",
        minute: "2-digit",
      });

      const visitNumber = `${config.visitPrefix}${String(100 + nextTokenSeq).padStart(5, "0")}`;

      const encounter: OpdEncounterRecord = {
        id: `enc_${Date.now()}_${nextTokenSeq}`,
        tokenNumber,
        visitNumber,
        patientId: patient.id,
        patientName: patient.fullName,
        uhid: patient.uhid,
        mobile: patient.mobile,
        ageGender: `${patient.ageYears}Y · ${patient.gender}`,
        doctorId: doctor.id,
        doctorName: doctor.name,
        department: doctor.department,
        complaint: input.complaint?.trim() || patient.complaint,
        fee: input.fee,
        paid: input.paid,
        paymentMode: input.paid ? input.paymentMode ?? "Cash" : undefined,
        status: "waiting",
        source: input.source ?? "walk-in",
        createdAtTime: timeStr,
      };

      setEncounters((prev) => [...prev, encounter]);
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patient.id
            ? {
                ...p,
                visitsCount: p.visitsCount + 1,
                lastVisitDate: DISPLAY_DATE,
                lastVisitDoctor: doctor.name,
                visitedThisWeek: true,
                balanceDue: input.paid ? p.balanceDue : p.balanceDue + input.fee,
              }
            : p
        )
      );

      return encounter;
    },
    [config.currencyLocale, config.tokenPadLength, config.tokenPrefix, config.visitPrefix, nextTokenSeq, patients]
  );

  const bookAppointment = useCallback(
    (input: BookAppointmentInput): AppointmentRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      const doctor = DOCTORS_MASTER.find((d) => d.id === input.doctorId);
      if (!patient || !doctor) return null;

      const appt: AppointmentRecord = {
        id: `apt_${Date.now()}`,
        patientId: patient.id,
        patientName: patient.fullName,
        uhid: patient.uhid,
        mobile: patient.mobile,
        doctorId: doctor.id,
        doctorName: doctor.name,
        department: doctor.department,
        date: input.date,
        timeSlot: input.timeSlot,
        reason: input.reason?.trim() || patient.complaint,
        status: "booked",
      };
      setAppointments((prev) => [...prev, appt]);
      return appt;
    },
    [patients]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      const target = appointments.find((a) => a.id === id);
      if (!target) return;

      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );

      if (status === "checked-in" || status === "waiting") {
        const doctor = DOCTORS_MASTER.find((d) => d.id === target.doctorId);
        const alreadyInQueue = encounters.some(
          (e) =>
            e.patientId === target.patientId &&
            e.doctorId === target.doctorId &&
            e.status !== "cancelled"
        );
        if (!alreadyInQueue && doctor) {
          createOpdVisit({
            patientId: target.patientId,
            doctorId: target.doctorId,
            complaint: target.reason,
            fee: doctor.consultationFee,
            paid: false,
            source: "appointment",
          });
        }
      }
    },
    [appointments, createOpdVisit, encounters]
  );

  const updateEncounterStatus = useCallback(
    (id: string, status: EncounterStatus) => {
      setEncounters((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e))
      );
    },
    []
  );

  const collectEncounterPayment = useCallback(
    (id: string, mode: PaymentMode = "Cash") => {
      const target = encounters.find((e) => e.id === id);
      if (!target || target.paid) return;

      setEncounters((prev) =>
        prev.map((e) =>
          e.id === id ? { ...e, paid: true, paymentMode: mode } : e
        )
      );
      setPatients((prev) =>
        prev.map((p) =>
          p.id === target.patientId
            ? { ...p, balanceDue: Math.max(0, p.balanceDue - target.fee) }
            : p
        )
      );
    },
    [encounters]
  );

  const saveConsultationDraft = useCallback(
    (draft: ConsultationRecord) => {
      const now = new Date().toLocaleTimeString(config.currencyLocale, {
        hour: "2-digit",
        minute: "2-digit",
      });
      setConsultations((prev) => ({
        ...prev,
        [draft.encounterId]: { ...draft, savedAt: now },
      }));
      if (draft.knownAllergies.trim()) {
        setPatients((prev) =>
          prev.map((p) =>
            p.id === draft.patientId
              ? { ...p, allergies: draft.knownAllergies.trim() }
              : p
          )
        );
      }
    },
    [config.currencyLocale]
  );

  const completeConsultation = useCallback(
    (draft: ConsultationRecord) => {
      const completedTime = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setConsultations((prev) => ({
        ...prev,
        [draft.encounterId]: {
          ...draft,
          locked: true,
          completedAt: completedTime,
        },
      }));
      setEncounters((prev) =>
        prev.map((e) =>
          e.id === draft.encounterId
            ? {
                ...e,
                status: "completed",
                completedAtTime: completedTime,
                consultMinutes: e.consultMinutes ?? 11,
              }
            : e
        )
      );
      if (draft.knownAllergies.trim()) {
        setPatients((prev) =>
          prev.map((p) =>
            p.id === draft.patientId
              ? { ...p, allergies: draft.knownAllergies.trim() }
              : p
          )
        );
      }
      if (draft.recommendIpd && draft.admissionReason.trim()) {
        const patient = patients.find((p) => p.id === draft.patientId);
        const doctor = DOCTORS_MASTER.find((d) => d.id === draft.doctorId);
        if (patient && doctor) {
          setAdmissionRequests((prev) => [
            {
              id: `adm_${Date.now()}`,
              patientId: patient.id,
              patientName: patient.fullName,
              uhid: patient.uhid,
              doctorId: doctor.id,
              doctorName: doctor.name,
              reason: draft.admissionReason.trim(),
              preferredWard: draft.preferredWard,
              priority: draft.admissionPriority,
              createdAt: completedTime,
            },
            ...prev,
          ]);
        }
      }
    },
    [config.currencyLocale, patients]
  );

  const transferEncounterDoctor = useCallback(
    (encounterId: string, toDoctorId: string, reason: string) => {
      const doc = DOCTORS_MASTER.find((d) => d.id === toDoctorId);
      if (!doc) return;
      setEncounters((prev) =>
        prev.map((e) =>
          e.id === encounterId
            ? {
                ...e,
                doctorId: doc.id,
                doctorName: doc.name,
                department: doc.department,
                status: "waiting",
                complaint: e.complaint
                  ? `${e.complaint} (Transferred: ${reason.trim()})`
                  : `Transferred: ${reason.trim()}`,
              }
            : e
        )
      );
      setConsultations((prev) => {
        const existing = prev[encounterId];
        if (!existing) return prev;
        return {
          ...prev,
          [encounterId]: {
            ...existing,
            doctorId: doc.id,
            clinicalNotes: existing.clinicalNotes
              ? `${existing.clinicalNotes}\nTransferred to ${doc.name}: ${reason.trim()}`
              : `Transferred to ${doc.name}: ${reason.trim()}`,
          },
        };
      });
    },
    []
  );

  const saveRxTemplate = useCallback(
    (template: Omit<PrescriptionTemplate, "id">): PrescriptionTemplate => {
      const created: PrescriptionTemplate = {
        ...template,
        id: `rxt_${Date.now()}`,
      };
      setRxTemplates((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const orderLabTest = useCallback(
    (input: {
      encounterId?: string;
      patientId: string;
      doctorId: string;
      testId: string;
      testName: string;
      urgency: UrgencyLevel;
    }): LabOrderRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      const doctor = DOCTORS_MASTER.find((d) => d.id === input.doctorId);
      if (!patient || !doctor) return null;

      const orderNumber = `${config.labPrefix}${String(nextLabSeq).padStart(5, "0")}`;
      setNextLabSeq((n) => n + 1);
      const record: LabOrderRecord = {
        id: `lo_${Date.now()}_${nextLabSeq}`,
        orderNumber,
        encounterId: input.encounterId,
        patientId: patient.id,
        patientName: patient.fullName,
        uhid: patient.uhid,
        doctorId: doctor.id,
        doctorName: doctor.name,
        testId: input.testId,
        testName: input.testName,
        urgency: input.urgency,
        status: "Ordered",
        orderedAt: DISPLAY_DATE,
      };
      setLabOrders((prev) => [record, ...prev]);
      return record;
    },
    [config.labPrefix, nextLabSeq, patients]
  );

  const cancelLabOrder = useCallback((orderId: string) => {
    setLabOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  const markWardPatientVisited = useCallback(
    (wardPatientId: string, doctorId: string, note?: string) => {
      const doc = DOCTORS_MASTER.find((d) => d.id === doctorId);
      const doctorName = doc?.name ?? config.adminName;
      const timestamp = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;

      setWardPatients((prev) =>
        prev.map((wp) => {
          if (wp.id !== wardPatientId) return wp;
          const entry = {
            id: `rn_${Date.now()}`,
            doctorId,
            doctorName,
            timestamp,
            note: note?.trim() || "Routine ward round completed; patient stable.",
          };
          return {
            ...wp,
            seenToday: true,
            roundsToday: [entry, ...wp.roundsToday],
            recentNotes: [entry, ...wp.recentNotes],
          };
        })
      );
    },
    [config.adminName, config.currencyLocale]
  );

  const sendWardIndent = useCallback(
    (input: {
      wardPatientId: string;
      medicineName: string;
      qty?: number;
      unit?: string;
      urgency: "Routine" | "Urgent";
      note?: string;
      by: string;
    }) => {
      const sentAt = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      const indentNumber = `${config.indentPrefix}${String(nextIndentSeq).padStart(5, "0")}`;
      setNextIndentSeq((n) => n + 1);

      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                medicinesLast24h: [
                  {
                    id: `ind_${Date.now()}_${nextIndentSeq}`,
                    indentNumber,
                    wardPatientId: wp.id,
                    patientName: wp.patientName,
                    ward: wp.ward,
                    bed: wp.bed,
                    medicineName: input.medicineName,
                    qty: input.qty ?? 1,
                    unit: input.unit ?? "Strip",
                    issuedQty: 0,
                    urgency: input.urgency,
                    status: "Sent",
                    note: input.note?.trim() || undefined,
                    sentAt,
                    by: input.by,
                  },
                  ...wp.medicinesLast24h,
                ],
              }
            : wp
        )
      );
    },
    [config.currencyLocale, config.indentPrefix, nextIndentSeq]
  );

  const cancelWardIndent = useCallback((wardPatientId: string, indentId: string) => {
    setWardPatients((prev) =>
      prev.map((wp) =>
        wp.id === wardPatientId
          ? {
              ...wp,
              medicinesLast24h: wp.medicinesLast24h.map((m) =>
                m.id === indentId ? { ...m, status: "Cancelled" } : m
              ),
            }
          : wp
      )
    );
  }, []);

  const saveDischargeSummary = useCallback(
    (wardPatientId: string, summary: Omit<DischargeSummaryData, "savedAt">) => {
      const savedAt = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === wardPatientId
            ? { ...wp, dischargeSummary: { ...summary, savedAt } }
            : wp
        )
      );
    },
    [config.currencyLocale]
  );

  const admitIpdPatient = useCallback(
    (input: {
      patientId: string;
      doctorId: string;
      wardName: string;
      bed: string;
      reason: string;
      attendantName?: string;
      attendantPhone?: string;
      advanceAmount?: number;
      requestId?: string;
    }): WardPatientRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      const doctor = DOCTORS_MASTER.find((d) => d.id === input.doctorId);
      const wardDef = IPD_WARD_DEFINITIONS.find((w) => w.name === input.wardName);
      if (!patient || !doctor || !wardDef) return null;

      const ipdNumber = `${config.ipdPrefix}${String(nextIpdSeq).padStart(5, "0")}`;
      setNextIpdSeq((n) => n + 1);
      const nowTime = new Date().toLocaleTimeString(config.currencyLocale, {
        hour: "2-digit",
        minute: "2-digit",
      });
      const advance = Math.max(0, input.advanceAmount ?? 0);

      const newWp: WardPatientRecord = {
        id: `wp_${Date.now()}_${nextIpdSeq}`,
        ipdNumber,
        bed: input.bed,
        ward: wardDef.name,
        status: "Active",
        admittedAt: `${DISPLAY_DATE}, ${nowTime}`,
        patientId: patient.id,
        patientName: patient.fullName,
        uhid: patient.uhid,
        ageYears: patient.ageYears,
        gender: patient.gender,
        mobile: patient.mobile,
        doctorId: doctor.id,
        doctorName: doctor.name,
        department: doctor.department,
        dayNumber: 1,
        admissionReason: input.reason.trim(),
        attendantName: input.attendantName?.trim() || undefined,
        attendantPhone: input.attendantPhone?.trim() || undefined,
        advancePaid: advance,
        charges: [
          {
            id: `chg_${Date.now()}`,
            category: "Room / bed",
            service: `${wardDef.name} · Bed ${input.bed} (1 day)`,
            qty: 1,
            rate: wardDef.dailyRate,
            discount: 0,
            date: DISPLAY_DATE,
          },
        ],
        treatmentLog: [],
        seenToday: false,
        newReportsCount: 0,
        vitalsDue: true,
        vitalsTrend: [],
        roundsToday: [],
        recentNotes: [],
        investigations: [],
        medicinesLast24h: [],
      };

      setWardPatients((prev) => [newWp, ...prev]);
      setPatients((prev) =>
        prev.map((p) => (p.id === patient.id ? { ...p, admitted: true } : p))
      );
      if (input.requestId) {
        setAdmissionRequests((prev) => prev.filter((r) => r.id !== input.requestId));
      }
      if (advance > 0) {
        setIpdCollectionToday((c) => c + advance);
        setIpdReceiptsToday((r) => r + 1);
      }
      return newWp;
    },
    [config.currencyLocale, config.ipdPrefix, nextIpdSeq, patients]
  );

  const transferIpdBed = useCallback(
    (input: { wardPatientId: string; toWardName: string; toBed: string; reason: string }) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                ward: input.toWardName,
                bed: input.toBed,
                recentNotes: [
                  {
                    id: `rn_${Date.now()}`,
                    doctorId: wp.doctorId,
                    doctorName: config.adminName,
                    noteType: "Nursing",
                    timestamp: timeStr,
                    note: `Transferred bed to ${input.toWardName} · Bed ${input.toBed}. Reason: ${input.reason.trim()}`,
                  },
                  ...wp.recentNotes,
                ],
              }
            : wp
        )
      );
    },
    [config.adminName, config.currencyLocale]
  );

  const collectIpdPayment = useCallback((wardPatientId: string, amount: number) => {
    if (amount <= 0) return;
    setWardPatients((prev) =>
      prev.map((wp) =>
        wp.id === wardPatientId
          ? { ...wp, advancePaid: wp.advancePaid + amount }
          : wp
      )
    );
    setIpdCollectionToday((c) => c + amount);
    setIpdReceiptsToday((r) => r + 1);
  }, []);

  const addIpdCharge = useCallback(
    (input: {
      wardPatientId: string;
      category: IpdChargeCategory;
      service: string;
      qty: number;
      rate: number;
      discount: number;
    }) => {
      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                charges: [
                  ...wp.charges,
                  {
                    id: `chg_${Date.now()}`,
                    category: input.category,
                    service: input.service.trim(),
                    qty: input.qty,
                    rate: input.rate,
                    discount: input.discount,
                    date: DISPLAY_DATE,
                  },
                ],
              }
            : wp
        )
      );
    },
    []
  );

  const addIpdNote = useCallback(
    (input: { wardPatientId: string; noteType: "Doctor" | "Nursing"; note: string }) => {
      if (!input.note.trim()) return;
      const timestamp = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                recentNotes: [
                  {
                    id: `rn_${Date.now()}`,
                    doctorId: wp.doctorId,
                    doctorName:
                      input.noteType === "Doctor"
                        ? wp.doctorName
                        : wp.assignedNurse ?? "Ward Nurse",
                    noteType: input.noteType,
                    timestamp,
                    note: input.note.trim(),
                  },
                  ...wp.recentNotes,
                ],
              }
            : wp
        )
      );
    },
    [config.currencyLocale]
  );

  const recordWardVitalsAndVisit = useCallback(
    (input: {
      wardPatientId: string;
      vital: Omit<WardVitalReading, "id" | "time" | "by">;
      note?: string;
      markVisited?: boolean;
    }) => {
      const timestamp = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      const spo2Num = Number.parseFloat(input.vital.spo2.replace(/[^\d.]/g, ""));
      const alertText = !Number.isNaN(spo2Num) && spo2Num > 0 && spo2Num < 94 ? "SpO2 low" : undefined;

      setWardPatients((prev) =>
        prev.map((wp) => {
          if (wp.id !== input.wardPatientId) return wp;
          const byName = wp.assignedNurse ?? "Ward Nurse";
          const reading: WardVitalReading = {
            id: `v_${Date.now()}`,
            time: timestamp,
            bp: input.vital.bp || "—",
            pulse: input.vital.pulse || "—",
            temp: input.vital.temp || "—",
            spo2: input.vital.spo2 || "—",
            rr: input.vital.rr || "—",
            io: input.vital.io || "—",
            by: byName,
            alertText,
          };
          const noteEntry =
            input.markVisited || input.note?.trim()
              ? {
                  id: `rn_${Date.now()}`,
                  doctorId: wp.doctorId,
                  doctorName: byName,
                  noteType: "Nursing" as const,
                  timestamp,
                  note: input.note?.trim() || "Vitals recorded & nursing round completed.",
                }
              : null;
          return {
            ...wp,
            vitalsDue: false,
            seenToday: input.markVisited ? true : wp.seenToday,
            vitalsTrend: [reading, ...wp.vitalsTrend],
            roundsToday:
              input.markVisited && noteEntry ? [noteEntry, ...wp.roundsToday] : wp.roundsToday,
            recentNotes: noteEntry ? [noteEntry, ...wp.recentNotes] : wp.recentNotes,
          };
        })
      );
    },
    [config.currencyLocale]
  );

  const directIssueIpdMedicine = useCallback(
    (input: {
      wardPatientId: string;
      medicineName: string;
      dose: string;
      frequency: string;
      route: PrescriptionRoute;
      qty: number;
    }) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                treatmentLog: [
                  {
                    id: `trt_${Date.now()}`,
                    time: timeStr,
                    medicineName: input.medicineName,
                    dose: input.dose,
                    frequency: input.frequency,
                    route: input.route,
                    qty: input.qty,
                    by: config.adminName,
                    status: "Issued",
                  },
                  ...wp.treatmentLog,
                ],
              }
            : wp
        )
      );
    },
    [config.adminName, config.currencyLocale]
  );

  const cancelIpdTreatment = useCallback((wardPatientId: string, treatmentId: string) => {
    setWardPatients((prev) =>
      prev.map((wp) =>
        wp.id === wardPatientId
          ? {
              ...wp,
              treatmentLog: wp.treatmentLog.map((t) =>
                t.id === treatmentId ? { ...t, status: "Cancelled" } : t
              ),
            }
          : wp
      )
    );
  }, []);

  const finalizeIpdDischarge = useCallback(
    (input: { wardPatientId: string; discount: number; discountReason?: string }) => {
      const nowStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      const target = wardPatients.find((w) => w.id === input.wardPatientId);
      if (!target) return;

      const gross = target.charges.reduce(
        (sum, c) => sum + Math.max(0, c.qty * c.rate - c.discount),
        0
      );
      const net = Math.max(0, gross - Math.max(0, input.discount));
      const settlement = Math.max(0, net - target.advancePaid);

      setWardPatients((prev) =>
        prev.map((wp) =>
          wp.id === input.wardPatientId
            ? {
                ...wp,
                status: "Discharged",
                advancePaid: wp.advancePaid + settlement,
                finalBillDiscount: input.discount,
                finalBillDiscountReason: input.discountReason?.trim() || undefined,
                finalBillGeneratedAt: nowStr,
              }
            : wp
        )
      );
      setPatients((prev) =>
        prev.map((p) => (p.id === target.patientId ? { ...p, admitted: false } : p))
      );
      if (settlement > 0) {
        setIpdCollectionToday((c) => c + settlement);
        setIpdReceiptsToday((r) => r + 1);
      }
    },
    [config.currencyLocale, wardPatients]
  );

  const updateNurseShift = useCallback(
    (nurseId: string, dayKey: string, shift: NurseShiftType) => {
      setNurses((prev) =>
        prev.map((n) =>
          n.id === nurseId
            ? { ...n, weeklyShift: { ...n.weeklyShift, [dayKey]: shift } }
            : n
        )
      );
    },
    []
  );

  const copyPreviousWeekRoster = useCallback(() => {
    setNurses((prev) =>
      prev.map((n, idx) => ({
        ...n,
        weeklyShift: {
          "2026-12-21": idx === 0 ? "Day" : "Night",
          "2026-12-22": idx === 0 ? "Day" : "Night",
          "2026-12-23": idx === 0 ? "Day" : "Night",
          "2026-12-24": idx === 0 ? "Day" : "Off",
          "2026-12-25": idx === 0 ? "Day" : "Night",
          "2026-12-26": "Off",
          "2026-12-27": "Off",
        },
      }))
    );
  }, []);

  const assignNurseToPatient = useCallback((wardPatientId: string, nurseName?: string) => {
    setWardPatients((prev) =>
      prev.map((wp) =>
        wp.id === wardPatientId
          ? { ...wp, assignedNurse: nurseName || undefined }
          : wp
      )
    );
  }, []);

  const autoAssignNurses = useCallback(
    (dayKey: string, shift: "Day" | "Night"): number => {
      const onDuty = nurses.filter((n) => n.weeklyShift[dayKey] === shift);
      if (onDuty.length === 0) return 0;
      let count = 0;
      setWardPatients((prev) =>
        prev.map((wp) => {
          if (wp.status !== "Active") return wp;
          const chosen = onDuty[count % onDuty.length];
          count++;
          return { ...wp, assignedNurse: chosen.name };
        })
      );
      return count;
    },
    [nurses]
  );

  const { collectionToday, receiptCountToday } = useMemo(() => {
    const paidList = encounters.filter((e) => e.paid && e.status !== "cancelled");
    return {
      collectionToday: paidList.reduce((sum, e) => sum + e.fee, 0) + ipdCollectionToday,
      receiptCountToday: paidList.length + ipdReceiptsToday,
    };
  }, [encounters, ipdCollectionToday, ipdReceiptsToday]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setChecklistOpen(false);
        setShortcutsOpen(false);
        setAllToursOpen(false);
        setChangePasswordOpen(false);
        setAuditDrawerOpen(false);
        setTourStep(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <HmsContext.Provider
      value={{
        config,
        updateConfig,
        locale,
        setLocale,
        theme,
        setTheme,
        toggleTheme,
        accent,
        setAccent,
        sidebarCollapsed,
        toggleSidebarCollapsed,
        mobileMenuOpen,
        setMobileMenuOpen,
        searchOpen,
        setSearchOpen,
        checklistOpen,
        setChecklistOpen,
        shortcutsOpen,
        setShortcutsOpen,
        allToursOpen,
        setAllToursOpen,
        changePasswordOpen,
        setChangePasswordOpen,
        auditDrawerOpen,
        setAuditDrawerOpen,
        tourStep,
        setTourStep,
        signedOut,
        setSignedOut,
        patients,
        appointments,
        encounters,
        consultations,
        rxTemplates,
        labOrders,
        admissionRequests,
        wardPatients,
        nurses,
        collectionToday,
        receiptCountToday,
        registerPatient,
        createOpdVisit,
        bookAppointment,
        updateAppointmentStatus,
        updateEncounterStatus,
        collectEncounterPayment,
        saveConsultationDraft,
        completeConsultation,
        transferEncounterDoctor,
        saveRxTemplate,
        orderLabTest,
        cancelLabOrder,
        markWardPatientVisited,
        sendWardIndent,
        cancelWardIndent,
        saveDischargeSummary,
        admitIpdPatient,
        transferIpdBed,
        collectIpdPayment,
        addIpdCharge,
        addIpdNote,
        recordWardVitalsAndVisit,
        directIssueIpdMedicine,
        cancelIpdTreatment,
        finalizeIpdDischarge,
        updateNurseShift,
        copyPreviousWeekRoster,
        assignNurseToPatient,
        autoAssignNurses,
      }}
    >
      {children}
    </HmsContext.Provider>
  );
}

export function useHms() {
  const ctx = useContext(HmsContext);
  if (!ctx) {
    throw new Error("useHms must be used inside HmsProvider");
  }
  return ctx;
}
