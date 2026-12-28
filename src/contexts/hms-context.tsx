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
  ACCOUNTS_LEDGERS_SEED,
  INITIAL_ACCOUNTS_LEDGER,
  INITIAL_BILLS_SEED,
  INITIAL_COUNTER_CLOSINGS,
  INITIAL_EXPENSES_SEED,
  INITIAL_LAB_ORDERS_SEED,
  INITIAL_NURSES,
  INITIAL_PATIENTS,
  INITIAL_PENDING_RX_SEED,
  INITIAL_PHARMACY_INVENTORY,
  INITIAL_PHARMACY_RETURNS,
  INITIAL_PURCHASES_SEED,
  INITIAL_RECEIPTS_SEED,
  INITIAL_STAFF_USERS_SEED,
  INITIAL_DEPARTMENTS_SEED,
  INITIAL_VOUCHERS_SEED,
  INITIAL_WARD_PATIENTS,
  IPD_WARD_DEFINITIONS,
  LAB_TESTS_MASTER,
  RX_TEMPLATES_SEED,
  SUPPLIER_PAYABLES_SEED,
} from "@/lib/data/hms-seed";
import { DISPLAY_DATE, TODAY_ISO } from "@/lib/date-utils";
import { formatToken, formatUhid, makeInitials } from "@/lib/utils";
import type {
  AccountExpenseRecord,
  AccountLedgerItem,
  AccountNature,
  AccountReceiptRecord,
  AccountsLedgerAccount,
  AccountVoucherRecord,
  AppointmentRecord,
  AppointmentStatus,
  BillLineItem,
  BillingPaymentMode,
  ConsultationRecord,
  CounterClosingRecord,
  DischargeSummaryData,
  DoctorInfo,
  EncounterStatus,
  HospitalDepartmentItem,
  IpdAdmissionRequest,
  IpdChargeCategory,
  LabOrderRecord,
  LabResultValue,
  LabTestMasterItem,
  Locale,
  NurseRecord,
  NurseShiftType,
  OpdEncounterRecord,
  PatientBillRecord,
  PatientGender,
  PatientRecord,
  PaymentMode,
  PharmacyBatchItem,
  PharmacyMedicineItem,
  PharmacyReturnRecord,
  PharmacyRxQueueItem,
  PharmacyStore,
  PrescriptionRoute,
  PrescriptionTemplate,
  PurchaseInvoiceRecord,
  StaffUserRecord,
  SupplierPayableRecord,
  ThemeMode,
  UrgencyLevel,
  WardPatientRecord,
  WardVitalReading,
} from "@/types/hms.types";

export type { ThemeMode };

export const HMS_ACCENTS = [
  { id: "#00bcd5", label: "Aqua Cyan" },
  { id: "#0f766e", label: "Teal" },
  { id: "#1f4fa8", label: "Ocean" },
  { id: "#1d7347", label: "Forest" },
  { id: "#b1491d", label: "Ember" },
  { id: "#6d28d9", label: "Violet" },
  { id: "#be123c", label: "Rose" },
  { id: "#334155", label: "Slate" },
  { id: "#4338ca", label: "Indigo" },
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
  bills: PatientBillRecord[];
  receipts: AccountReceiptRecord[];
  suppliers: SupplierPayableRecord[];
  expenses: AccountExpenseRecord[];
  vouchers: AccountVoucherRecord[];
  cashInHand: number;
  bankBalance: number;
  saveBillOrDraft: (input: {
    draftId?: string;
    patientId: string;
    encounterId?: string;
    encounterLabel?: string;
    items: BillLineItem[];
    subTotal: number;
    discountValue: number;
    discountUnit: "flat" | "percent";
    discountAmount: number;
    netPayable: number;
    amountReceived: number;
    paymentMode: BillingPaymentMode;
    isDraft?: boolean;
  }) => PatientBillRecord | null;
  recordPatientReceipt: (input: {
    patientId: string;
    amount: number;
    mode: BillingPaymentMode;
    forCategory?: string;
    narration?: string;
  }) => AccountReceiptRecord | null;
  recordOtherReceipt: (input: {
    sourceType: "income" | "refund";
    ledgerName: string;
    receivedInto: AccountsLedgerAccount;
    amount: number;
    date: string;
    reference?: string;
    narration?: string;
  }) => AccountReceiptRecord;
  recordSupplierPayment: (input: {
    supplierId: string;
    paidFrom: AccountsLedgerAccount;
    amount: number;
    date: string;
    reference?: string;
    narration?: string;
  }) => void;
  recordOtherPayment: (input: {
    ledgerName: string;
    paidFrom: AccountsLedgerAccount;
    amount: number;
    date: string;
    reference?: string;
    narration?: string;
  }) => void;
  recordExpense: (input: {
    category: string;
    expenseName: string;
    paidFrom: AccountsLedgerAccount;
    paidTo?: string;
    amount: number;
    date: string;
    reference?: string;
    narration?: string;
  }) => AccountExpenseRecord;
  recordContraEntry: (input: {
    fromAccount: AccountsLedgerAccount;
    toAccount: AccountsLedgerAccount;
    amount: number;
    date: string;
    reference?: string;
    narration?: string;
  }) => void;
  recordJournalEntry: (input: {
    date: string;
    lines: Array<{ ledger: string; debit: number; credit: number }>;
    narration: string;
  }) => void;
  purchases: PurchaseInvoiceRecord[];
  accountLedgers: AccountLedgerItem[];
  counterClosings: CounterClosingRecord[];
  recordPurchaseInvoice: (input: {
    supplierId: string;
    invoiceNumber: string;
    itemsCount: number;
    taxableValue: number;
    gstAmount: number;
    paymentType: "Credit" | "Cash" | "Bank";
  }) => PurchaseInvoiceRecord | null;
  addCustomLedger: (input: {
    code: string;
    name: string;
    nature: AccountNature;
    groupName: string;
    openingBalance: number;
    openingSide: "Dr" | "Cr";
  }) => AccountLedgerItem;
  closeCashCounter: (note?: string) => CounterClosingRecord;
  pharmacyInventory: PharmacyMedicineItem[];
  pharmacyRxQueue: PharmacyRxQueueItem[];
  pharmacyReturns: PharmacyReturnRecord[];
  dispensePrescription: (input: {
    rxId: string;
    lines: Array<{
      lineId: string;
      dispenseQty: number;
      batchNo?: string;
      substituteName?: string;
      substituteReason?: string;
    }>;
    paymentMode: BillingPaymentMode;
    discount: number;
    amountPaid: number;
  }) => PatientBillRecord | null;
  issueWardIndentFromPharmacy: (input: {
    wardPatientId: string;
    indentId: string;
    issueQty: number;
  }) => void;
  addMedicineBatch: (input: {
    medicineId: string;
    batchNo: string;
    expiryDate: string;
    store: PharmacyStore;
    mrp: number;
    purchaseRate: number;
    qty: number;
  }) => void;
  adjustMedicineStock: (medicineId: string, delta: number) => void;
  recordPharmacyReturn: (input: {
    partyName: string;
    source: "Counter" | "Ward Return";
    medicineId: string;
    qty: number;
    refundAmount: number;
    reason: string;
  }) => void;
  labCatalog: LabTestMasterItem[];
  departments: HospitalDepartmentItem[];
  doctorsCatalog: DoctorInfo[];
  staffUsers: StaffUserRecord[];
  receiveLabSample: (orderId: string, barcode?: string) => void;
  enterLabResult: (
    orderId: string,
    results: LabResultValue[],
    notes?: string
  ) => void;
  verifyLabOrder: (orderId: string) => void;
  logCriticalLabCall: (orderId: string, informedTo: string) => void;
  addLabCatalogTest: (input: Omit<LabTestMasterItem, "id">) => void;
  addDepartment: (input: Omit<HospitalDepartmentItem, "id">) => void;
  toggleDepartmentActive: (id: string) => void;
  addDoctorProfile: (input: Omit<DoctorInfo, "id" | "initials">) => void;
  addStaffUser: (input: Omit<StaffUserRecord, "id">) => void;
  toggleStaffUserActive: (id: string) => void;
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
  const [labOrders, setLabOrders] = useState<LabOrderRecord[]>(INITIAL_LAB_ORDERS_SEED);
  const [labCatalog, setLabCatalog] = useState<LabTestMasterItem[]>(LAB_TESTS_MASTER);
  const [departments, setDepartments] = useState<HospitalDepartmentItem[]>(
    INITIAL_DEPARTMENTS_SEED
  );
  const [doctorsCatalog, setDoctorsCatalog] = useState<DoctorInfo[]>(DOCTORS_MASTER);
  const [staffUsers, setStaffUsers] = useState<StaffUserRecord[]>(INITIAL_STAFF_USERS_SEED);
  const [admissionRequests, setAdmissionRequests] = useState<IpdAdmissionRequest[]>([]);
  const [wardPatients, setWardPatients] = useState<WardPatientRecord[]>(INITIAL_WARD_PATIENTS);
  const [nurses, setNurses] = useState<NurseRecord[]>(INITIAL_NURSES);
  const [ipdCollectionToday, setIpdCollectionToday] = useState(0);
  const [ipdReceiptsToday, setIpdReceiptsToday] = useState(0);
  const [bills, setBills] = useState<PatientBillRecord[]>(INITIAL_BILLS_SEED);
  const [receipts, setReceipts] = useState<AccountReceiptRecord[]>(INITIAL_RECEIPTS_SEED);
  const [suppliers, setSuppliers] = useState<SupplierPayableRecord[]>(SUPPLIER_PAYABLES_SEED);
  const [expenses, setExpenses] = useState<AccountExpenseRecord[]>(INITIAL_EXPENSES_SEED);
  const [vouchers, setVouchers] = useState<AccountVoucherRecord[]>(INITIAL_VOUCHERS_SEED);
  const [purchases, setPurchases] = useState<PurchaseInvoiceRecord[]>(INITIAL_PURCHASES_SEED);
  const [accountLedgers, setAccountLedgers] = useState<AccountLedgerItem[]>(ACCOUNTS_LEDGERS_SEED);
  const [counterClosings, setCounterClosings] = useState<CounterClosingRecord[]>(INITIAL_COUNTER_CLOSINGS);
  const [pharmacyInventory, setPharmacyInventory] = useState<PharmacyMedicineItem[]>(
    INITIAL_PHARMACY_INVENTORY
  );
  const [pharmacyRxQueue, setPharmacyRxQueue] = useState<PharmacyRxQueueItem[]>(
    INITIAL_PENDING_RX_SEED
  );
  const [pharmacyReturns, setPharmacyReturns] = useState<PharmacyReturnRecord[]>(
    INITIAL_PHARMACY_RETURNS
  );
  const [cashInHand, setCashInHand] = useState(INITIAL_ACCOUNTS_LEDGER.cashInHand);
  const [bankBalance, setBankBalance] = useState(INITIAL_ACCOUNTS_LEDGER.bankBalance);
  const [nextUhidSeq, setNextUhidSeq] = useState(88);
  const [nextTokenSeq, setNextTokenSeq] = useState(1);
  const [nextLabSeq, setNextLabSeq] = useState(26);
  const [nextIpdSeq, setNextIpdSeq] = useState(16);
  const [nextIndentSeq, setNextIndentSeq] = useState(4);
  const [nextBillSeq, setNextBillSeq] = useState(85);
  const [nextReceiptSeq, setNextReceiptSeq] = useState(130);
  const [nextExpenseSeq, setNextExpenseSeq] = useState(1);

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
      if (draft.prescription.length > 0 || draft.scannedImages.length > 0) {
        const patient = patients.find((p) => p.id === draft.patientId);
        const doctor = DOCTORS_MASTER.find((d) => d.id === draft.doctorId);
        if (patient && doctor) {
          const timeNow = new Date().toLocaleTimeString(config.currencyLocale, {
            hour: "2-digit",
            minute: "2-digit",
          });
          setPharmacyRxQueue((prev) => [
            {
              id: `rxq_${Date.now()}`,
              rxNumber: `RX2026-${String(prev.length + 212).padStart(5, "0")}`,
              encounterId: draft.encounterId,
              patientId: patient.id,
              patientName: patient.fullName,
              uhid: patient.uhid,
              mobile: patient.mobile,
              doctorId: doctor.id,
              doctorName: doctor.name,
              department: doctor.department,
              date: TODAY_ISO,
              time: timeNow,
              status: "Pending",
              hasScannedRx: draft.scannedImages.length > 0,
              scannedImages: draft.scannedImages,
              items: draft.prescription.map((p, idx) => {
                const inv = pharmacyInventory.find((m) => m.id === p.medicineId);
                return {
                  id: `rxl_${Date.now()}_${idx}`,
                  medicineId: p.medicineId,
                  name: p.name,
                  dose: p.dose,
                  frequency: p.frequency,
                  days: p.days,
                  prescribedQty: Math.max(1, p.days),
                  dispensedQty: 0,
                  unitPrice: inv?.mrp ?? 85,
                  gstPercent: inv?.gstPercent ?? 12,
                };
              }),
            },
            ...prev,
          ]);
        }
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
    [config.currencyLocale, patients, pharmacyInventory]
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

      const testMeta = labCatalog.find((t) => t.id === input.testId);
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
        category: testMeta?.category ?? "Pathology",
        sampleType: testMeta?.sampleType ?? "Serum",
        urgency: input.urgency,
        status: "Ordered",
        orderedAt: DISPLAY_DATE,
      };
      setLabOrders((prev) => [record, ...prev]);
      return record;
    },
    [config.labPrefix, labCatalog, nextLabSeq, patients]
  );

  const cancelLabOrder = useCallback((orderId: string) => {
    setLabOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  const receiveLabSample = useCallback(
    (orderId: string, barcode?: string) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setLabOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "Sample Received",
                sampleBarcode:
                  barcode?.trim() ||
                  o.sampleBarcode ||
                  `SMP-${o.orderNumber.slice(-5)}`,
                sampleReceivedAt: timeStr,
              }
            : o
        )
      );
    },
    [config.currencyLocale]
  );

  const enterLabResult = useCallback(
    (orderId: string, results: LabResultValue[], notes?: string) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      const hasCritical = results.some((r) => r.flag === "Critical");
      setLabOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "Result Entered",
                results,
                hasCritical,
                resultEnteredBy: config.adminName,
                resultEnteredAt: timeStr,
                notes: notes?.trim() || o.notes,
              }
            : o
        )
      );
    },
    [config.adminName, config.currencyLocale]
  );

  const verifyLabOrder = useCallback(
    (orderId: string) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setLabOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "Verified",
                verifiedBy: config.adminName,
                verifiedAt: timeStr,
              }
            : o
        )
      );
    },
    [config.adminName, config.currencyLocale]
  );

  const logCriticalLabCall = useCallback(
    (orderId: string, informedTo: string) => {
      const timeStr = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      setLabOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                criticalInformedTo: informedTo.trim() || o.doctorName,
                criticalInformedAt: timeStr,
              }
            : o
        )
      );
    },
    [config.currencyLocale]
  );

  const addLabCatalogTest = useCallback((input: Omit<LabTestMasterItem, "id">) => {
    setLabCatalog((prev) => [{ ...input, id: `lab_${Date.now()}` }, ...prev]);
  }, []);

  const addDepartment = useCallback(
    (input: Omit<HospitalDepartmentItem, "id">) => {
      setDepartments((prev) => [
        ...prev,
        { ...input, id: `dep_${Date.now()}` },
      ]);
    },
    []
  );

  const toggleDepartmentActive = useCallback((id: string) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d))
    );
  }, []);

  const addDoctorProfile = useCallback(
    (input: Omit<DoctorInfo, "id" | "initials">) => {
      setDoctorsCatalog((prev) => [
        ...prev,
        {
          ...input,
          id: `d_${Date.now()}`,
          initials: makeInitials(input.name),
        },
      ]);
    },
    []
  );

  const addStaffUser = useCallback((input: Omit<StaffUserRecord, "id">) => {
    setStaffUsers((prev) => [...prev, { ...input, id: `usr_${Date.now()}` }]);
  }, []);

  const toggleStaffUserActive = useCallback((id: string) => {
    setStaffUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u))
    );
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

  const saveBillOrDraft = useCallback(
    (input: {
      draftId?: string;
      patientId: string;
      encounterId?: string;
      encounterLabel?: string;
      items: BillLineItem[];
      subTotal: number;
      discountValue: number;
      discountUnit: "flat" | "percent";
      discountAmount: number;
      netPayable: number;
      amountReceived: number;
      paymentMode: BillingPaymentMode;
      isDraft?: boolean;
    }): PatientBillRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      if (!patient || input.items.length === 0) return null;

      const timeStr = new Date().toLocaleTimeString(config.currencyLocale, {
        hour: "2-digit",
        minute: "2-digit",
      });
      const isDraft = Boolean(input.isDraft);
      const billNumber = isDraft
        ? `DRAFT-${nextBillSeq}`
        : `${config.billPrefix}${String(nextBillSeq).padStart(5, "0")}`;
      setNextBillSeq((n) => n + 1);

      const paid = Math.max(0, Math.min(input.amountReceived, input.netPayable));
      const due = Math.max(0, input.netPayable - paid);
      const status: PatientBillRecord["status"] = isDraft
        ? "Draft"
        : due === 0
        ? "Paid"
        : paid > 0
        ? "Partial"
        : "Due";

      const bill: PatientBillRecord = {
        id: input.draftId ?? `bl_${Date.now()}_${nextBillSeq}`,
        billNumber,
        date: TODAY_ISO,
        time: timeStr,
        patientId: patient.id,
        patientName: patient.fullName,
        uhid: patient.uhid,
        mobile: patient.mobile,
        encounterId: input.encounterId,
        encounterLabel: input.encounterLabel,
        items: input.items,
        subTotal: input.subTotal,
        discountValue: input.discountValue,
        discountUnit: input.discountUnit,
        discountAmount: input.discountAmount,
        netPayable: input.netPayable,
        amountReceived: isDraft ? 0 : paid,
        paymentMode: input.paymentMode,
        status,
      };

      setBills((prev) => [
        bill,
        ...prev.filter((b) => (input.draftId ? b.id !== input.draftId : true)),
      ]);

      if (!isDraft) {
        if (due > 0) {
          setPatients((prev) =>
            prev.map((p) =>
              p.id === patient.id ? { ...p, balanceDue: p.balanceDue + due } : p
            )
          );
        }
        if (paid > 0) {
          const rcNo = `${config.receiptPrefix}${String(nextReceiptSeq).padStart(6, "0")}`;
          setNextReceiptSeq((n) => n + 1);
          const into: AccountsLedgerAccount =
            input.paymentMode === "Cash" ? "Cash in hand" : "Bank & digital receipts";
          if (into === "Cash in hand") setCashInHand((c) => c + paid);
          else setBankBalance((b) => b + paid);
          setReceipts((prev) => [
            {
              id: `rc_${Date.now()}`,
              receiptNumber: rcNo,
              date: TODAY_ISO,
              kind: "patient",
              sourceLabel: patient.fullName,
              patientId: patient.id,
              uhid: patient.uhid,
              forCategory: input.items[0]?.category ?? "Other",
              mode: input.paymentMode,
              receivedInto: into,
              amount: paid,
              narration: `Against ${billNumber}`,
            },
            ...prev,
          ]);
        }
      }
      return bill;
    },
    [config.billPrefix, config.currencyLocale, config.receiptPrefix, nextBillSeq, nextReceiptSeq, patients]
  );

  const recordPatientReceipt = useCallback(
    (input: {
      patientId: string;
      amount: number;
      mode: BillingPaymentMode;
      forCategory?: string;
      narration?: string;
    }): AccountReceiptRecord | null => {
      const patient = patients.find((p) => p.id === input.patientId);
      if (!patient || input.amount <= 0) return null;
      const rcNo = `${config.receiptPrefix}${String(nextReceiptSeq).padStart(6, "0")}`;
      setNextReceiptSeq((n) => n + 1);
      const into: AccountsLedgerAccount =
        input.mode === "Cash" ? "Cash in hand" : "Bank & digital receipts";
      if (into === "Cash in hand") setCashInHand((c) => c + input.amount);
      else setBankBalance((b) => b + input.amount);

      const rec: AccountReceiptRecord = {
        id: `rc_${Date.now()}`,
        receiptNumber: rcNo,
        date: TODAY_ISO,
        kind: "patient",
        sourceLabel: patient.fullName,
        patientId: patient.id,
        uhid: patient.uhid,
        forCategory: input.forCategory ?? "Dues settlement",
        mode: input.mode,
        receivedInto: into,
        amount: input.amount,
        narration: input.narration,
      };
      setReceipts((prev) => [rec, ...prev]);

      // Settle unpaid bills oldest first & reduce balanceDue
      let remaining = input.amount;
      setBills((prev) =>
        prev.map((b) => {
          if (b.patientId !== patient.id || b.status === "Draft" || b.status === "Paid" || remaining <= 0) {
            return b;
          }
          const owed = Math.max(0, b.netPayable - b.amountReceived);
          const settle = Math.min(owed, remaining);
          remaining -= settle;
          const nextRec = b.amountReceived + settle;
          return {
            ...b,
            amountReceived: nextRec,
            status: nextRec >= b.netPayable ? "Paid" : "Partial",
          };
        })
      );
      setPatients((prev) =>
        prev.map((p) =>
          p.id === patient.id
            ? { ...p, balanceDue: Math.max(0, p.balanceDue - input.amount) }
            : p
        )
      );
      return rec;
    },
    [config.receiptPrefix, nextReceiptSeq, patients]
  );

  const recordOtherReceipt = useCallback(
    (input: {
      sourceType: "income" | "refund";
      ledgerName: string;
      receivedInto: AccountsLedgerAccount;
      amount: number;
      date: string;
      reference?: string;
      narration?: string;
    }): AccountReceiptRecord => {
      const rcNo = `${config.receiptPrefix}${String(nextReceiptSeq).padStart(6, "0")}`;
      setNextReceiptSeq((n) => n + 1);
      if (input.receivedInto === "Cash in hand") setCashInHand((c) => c + input.amount);
      else setBankBalance((b) => b + input.amount);

      const rec: AccountReceiptRecord = {
        id: `rc_${Date.now()}`,
        receiptNumber: rcNo,
        date: input.date,
        kind: "other",
        sourceLabel: input.ledgerName.trim() || (input.sourceType === "refund" ? "Supplier refund" : "Other income"),
        forCategory: input.sourceType === "refund" ? "Supplier refund" : "Other income",
        mode: input.receivedInto === "Cash in hand" ? "Cash" : "UPI",
        receivedInto: input.receivedInto,
        amount: input.amount,
        reference: input.reference,
        narration: input.narration,
      };
      setReceipts((prev) => [rec, ...prev]);
      return rec;
    },
    [config.receiptPrefix, nextReceiptSeq]
  );

  const recordSupplierPayment = useCallback(
    (input: {
      supplierId: string;
      paidFrom: AccountsLedgerAccount;
      amount: number;
      date: string;
      reference?: string;
      narration?: string;
    }) => {
      const sup = suppliers.find((s) => s.id === input.supplierId);
      if (!sup || input.amount <= 0) return;
      if (input.paidFrom === "Cash in hand") setCashInHand((c) => Math.max(0, c - input.amount));
      else setBankBalance((b) => Math.max(0, b - input.amount));

      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === sup.id
            ? { ...s, payableAmount: Math.max(0, s.payableAmount - input.amount) }
            : s
        )
      );
      setVouchers((prev) => [
        {
          id: `vch_${Date.now()}`,
          voucherNumber: `PAY2026-${String(prev.length + 1).padStart(5, "0")}`,
          type: "Payment",
          date: input.date,
          summary: `Paid to ${sup.name}`,
          fromAccount: input.paidFrom,
          amount: input.amount,
          reference: input.reference,
          narration: input.narration,
        },
        ...prev,
      ]);
    },
    [suppliers]
  );

  const recordOtherPayment = useCallback(
    (input: {
      ledgerName: string;
      paidFrom: AccountsLedgerAccount;
      amount: number;
      date: string;
      reference?: string;
      narration?: string;
    }) => {
      if (input.amount <= 0) return;
      if (input.paidFrom === "Cash in hand") setCashInHand((c) => Math.max(0, c - input.amount));
      else setBankBalance((b) => Math.max(0, b - input.amount));
      setVouchers((prev) => [
        {
          id: `vch_${Date.now()}`,
          voucherNumber: `PAY2026-${String(prev.length + 1).padStart(5, "0")}`,
          type: "Payment",
          date: input.date,
          summary: input.ledgerName.trim(),
          fromAccount: input.paidFrom,
          amount: input.amount,
          reference: input.reference,
          narration: input.narration,
        },
        ...prev,
      ]);
    },
    []
  );

  const recordExpense = useCallback(
    (input: {
      category: string;
      expenseName: string;
      paidFrom: AccountsLedgerAccount;
      paidTo?: string;
      amount: number;
      date: string;
      reference?: string;
      narration?: string;
    }): AccountExpenseRecord => {
      const voucherNumber = `${config.expensePrefix}${String(nextExpenseSeq).padStart(5, "0")}`;
      setNextExpenseSeq((n) => n + 1);
      if (input.paidFrom === "Cash in hand") setCashInHand((c) => Math.max(0, c - input.amount));
      else setBankBalance((b) => Math.max(0, b - input.amount));

      const rec: AccountExpenseRecord = {
        id: `exp_${Date.now()}`,
        voucherNumber,
        date: input.date,
        category: input.category,
        expenseName: input.expenseName.trim(),
        paidTo: input.paidTo?.trim() || undefined,
        paidFrom: input.paidFrom,
        amount: input.amount,
        reference: input.reference,
        narration: input.narration,
      };
      setExpenses((prev) => [rec, ...prev]);
      return rec;
    },
    [config.expensePrefix, nextExpenseSeq]
  );

  const recordContraEntry = useCallback(
    (input: {
      fromAccount: AccountsLedgerAccount;
      toAccount: AccountsLedgerAccount;
      amount: number;
      date: string;
      reference?: string;
      narration?: string;
    }) => {
      if (input.amount <= 0 || input.fromAccount === input.toAccount) return;
      if (input.fromAccount === "Cash in hand") {
        setCashInHand((c) => c - input.amount);
        setBankBalance((b) => b + input.amount);
      } else {
        setBankBalance((b) => b - input.amount);
        setCashInHand((c) => c + input.amount);
      }
      setVouchers((prev) => [
        {
          id: `cnt_${Date.now()}`,
          voucherNumber: `CNT2026-${String(prev.length + 1).padStart(5, "0")}`,
          type: "Contra",
          date: input.date,
          summary: `${input.fromAccount} → ${input.toAccount}`,
          fromAccount: input.fromAccount,
          toAccount: input.toAccount,
          amount: input.amount,
          reference: input.reference,
          narration: input.narration,
        },
        ...prev,
      ]);
    },
    []
  );

  const recordJournalEntry = useCallback(
    (input: {
      date: string;
      lines: Array<{ ledger: string; debit: number; credit: number }>;
      narration: string;
    }) => {
      const totalDr = input.lines.reduce((s, l) => s + l.debit, 0);
      setVouchers((prev) => [
        {
          id: `jrn_${Date.now()}`,
          voucherNumber: `JRN2026-${String(prev.length + 1).padStart(5, "0")}`,
          type: "Journal",
          date: input.date,
          summary: input.lines.map((l) => l.ledger).filter(Boolean).join(" / "),
          amount: totalDr,
          narration: input.narration,
        },
        ...prev,
      ]);
    },
    []
  );

  const recordPurchaseInvoice = useCallback(
    (input: {
      supplierId: string;
      invoiceNumber: string;
      itemsCount: number;
      taxableValue: number;
      gstAmount: number;
      paymentType: "Credit" | "Cash" | "Bank";
    }): PurchaseInvoiceRecord | null => {
      const sup = suppliers.find((s) => s.id === input.supplierId);
      if (!sup) return null;
      const netTotal = input.taxableValue + input.gstAmount;
      const created: PurchaseInvoiceRecord = {
        id: `pur_${Date.now()}`,
        purchaseNumber: `PUR2026-${String(purchases.length + 44).padStart(5, "0")}`,
        date: TODAY_ISO,
        supplierId: sup.id,
        supplierName: sup.name,
        invoiceNumber: input.invoiceNumber.trim() || "INV-NEW",
        itemsCount: input.itemsCount,
        taxableValue: input.taxableValue,
        gstAmount: input.gstAmount,
        netTotal,
        paymentType: input.paymentType,
      };
      setPurchases((prev) => [created, ...prev]);
      if (input.paymentType === "Credit") {
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === sup.id ? { ...s, payableAmount: s.payableAmount + netTotal } : s
          )
        );
      } else if (input.paymentType === "Cash") {
        setCashInHand((c) => Math.max(0, c - netTotal));
      } else {
        setBankBalance((b) => Math.max(0, b - netTotal));
      }
      return created;
    },
    [purchases.length, suppliers]
  );

  const addCustomLedger = useCallback(
    (input: {
      code: string;
      name: string;
      nature: AccountNature;
      groupName: string;
      openingBalance: number;
      openingSide: "Dr" | "Cr";
    }): AccountLedgerItem => {
      const item: AccountLedgerItem = {
        id: `lg_${Date.now()}`,
        code: input.code.trim(),
        name: input.name.trim(),
        nature: input.nature,
        groupName: input.groupName.trim(),
        openingBalance: input.openingBalance,
        openingSide: input.openingSide,
        currentBalance: input.openingBalance,
        currentSide: input.openingSide,
        builtIn: false,
      };
      setAccountLedgers((prev) => [...prev, item]);
      return item;
    },
    []
  );

  const closeCashCounter = useCallback(
    (note?: string): CounterClosingRecord => {
      const todayRc = receipts.filter((r) => r.date === TODAY_ISO && r.kind === "patient");
      const cash = todayRc
        .filter((r) => r.mode === "Cash")
        .reduce((s, r) => s + r.amount, 0);
      const digital = todayRc
        .filter((r) => r.mode !== "Cash")
        .reduce((s, r) => s + r.amount, 0);
      const closedAt = `${DISPLAY_DATE}, ${new Date().toLocaleTimeString(
        config.currencyLocale,
        { hour: "2-digit", minute: "2-digit" }
      )}`;
      const rec: CounterClosingRecord = {
        id: `cls_${Date.now()}`,
        closedAt,
        cashCollected: cash,
        digitalCollected: digital,
        totalCollected: cash + digital,
        receiptCount: todayRc.length,
        closedBy: config.adminName,
        note: note?.trim() || undefined,
      };
      setCounterClosings((prev) => [rec, ...prev]);
      return rec;
    },
    [config.adminName, config.currencyLocale, receipts]
  );

  const dispensePrescription = useCallback(
    (input: {
      rxId: string;
      lines: Array<{
        lineId: string;
        dispenseQty: number;
        batchNo?: string;
        substituteName?: string;
        substituteReason?: string;
      }>;
      paymentMode: BillingPaymentMode;
      discount: number;
      amountPaid: number;
    }): PatientBillRecord | null => {
      const target = pharmacyRxQueue.find((r) => r.id === input.rxId);
      if (!target) return null;

      const updatedItems = target.items.map((it) => {
        const req = input.lines.find((l) => l.lineId === it.id);
        if (!req) return it;
        return {
          ...it,
          dispensedQty: Math.min(it.prescribedQty, Math.max(0, req.dispenseQty)),
          batchNo: req.batchNo ?? it.batchNo,
          substituteName: req.substituteName,
          substituteReason: req.substituteReason,
        };
      });

      const billLines: BillLineItem[] = updatedItems
        .filter((it) => it.dispensedQty > 0)
        .map((it) => ({
          id: `phb_${it.id}`,
          serviceId: it.medicineId,
          serviceName: it.substituteName ? `${it.substituteName} (Sub: ${it.name})` : it.name,
          category: "Pharmacy",
          qty: it.dispensedQty,
          rate: it.unitPrice,
          discount: 0,
          gstPercent: it.gstPercent,
        }));

      // Deduct stock from pharmacyInventory
      setPharmacyInventory((prev) =>
        prev.map((med) => {
          const used = updatedItems
            .filter((it) => it.medicineId === med.id)
            .reduce((s, it) => s + it.dispensedQty, 0);
          if (used <= 0) return med;
          const nextStock = Math.max(0, med.stock - used);
          let rem = used;
          const nextBatches = med.batches.map((b) => {
            if (rem <= 0) return b;
            const take = Math.min(b.qtyAvailable, rem);
            rem -= take;
            return { ...b, qtyAvailable: b.qtyAvailable - take };
          });
          return { ...med, stock: nextStock, batches: nextBatches };
        })
      );

      const subTotal = billLines.reduce(
        (s, l) => s + Math.round(l.qty * l.rate * (1 + l.gstPercent / 100) * 100) / 100,
        0
      );
      const net = Math.max(0, Math.round((subTotal - input.discount) * 100) / 100);

      let createdBill: PatientBillRecord | null = null;
      if (billLines.length > 0) {
        createdBill = saveBillOrDraft({
          patientId: target.patientId,
          encounterId: target.encounterId,
          items: billLines,
          subTotal,
          discountValue: input.discount,
          discountUnit: "flat",
          discountAmount: input.discount,
          netPayable: net,
          amountReceived: input.amountPaid,
          paymentMode: input.paymentMode,
        });
      }

      const allDispensed = updatedItems.every((it) => it.dispensedQty >= it.prescribedQty);
      const anyDispensed = updatedItems.some((it) => it.dispensedQty > 0);
      const nextStatus: PharmacyRxQueueItem["status"] = allDispensed
        ? "Dispensed"
        : anyDispensed
        ? "Partial"
        : target.status;

      setPharmacyRxQueue((prev) =>
        prev.map((r) =>
          r.id === target.id
            ? {
                ...r,
                status: nextStatus,
                items: updatedItems,
                billNumber: createdBill?.billNumber ?? r.billNumber,
                paidAmount: createdBill?.amountReceived ?? r.paidAmount,
              }
            : r
        )
      );

      return createdBill;
    },
    [pharmacyRxQueue, saveBillOrDraft]
  );

  const issueWardIndentFromPharmacy = useCallback(
    (input: { wardPatientId: string; indentId: string; issueQty: number }) => {
      let medNameToDeduct = "";
      setWardPatients((prev) =>
        prev.map((wp) => {
          if (wp.id !== input.wardPatientId) return wp;
          return {
            ...wp,
            medicinesLast24h: wp.medicinesLast24h.map((m) => {
              if (m.id !== input.indentId) return m;
              medNameToDeduct = m.medicineName;
              const nextIssued = (m.issuedQty ?? 0) + input.issueQty;
              return {
                ...m,
                issuedQty: nextIssued,
                status: nextIssued >= (m.qty ?? 1) ? "Issued" : "Sent",
              };
            }),
          };
        })
      );

      if (medNameToDeduct && input.issueQty > 0) {
        setPharmacyInventory((prev) =>
          prev.map((med) =>
            med.name.toLowerCase() === medNameToDeduct.toLowerCase()
              ? { ...med, stock: Math.max(0, med.stock - input.issueQty) }
              : med
          )
        );
      }
    },
    []
  );

  const addMedicineBatch = useCallback(
    (input: {
      medicineId: string;
      batchNo: string;
      expiryDate: string;
      store: PharmacyStore;
      mrp: number;
      purchaseRate: number;
      qty: number;
    }) => {
      if (input.qty <= 0) return;
      setPharmacyInventory((prev) =>
        prev.map((med) => {
          if (med.id !== input.medicineId) return med;
          const newBatch: PharmacyBatchItem = {
            id: `bat_${Date.now()}`,
            medicineId: med.id,
            batchNo: input.batchNo.trim(),
            expiryDate: input.expiryDate,
            store: input.store,
            mrp: input.mrp,
            purchaseRate: input.purchaseRate,
            gstPercent: med.gstPercent,
            qtyAvailable: input.qty,
          };
          return {
            ...med,
            mrp: input.mrp,
            purchaseRate: input.purchaseRate,
            stock: med.stock + input.qty,
            batches: [newBatch, ...med.batches],
          };
        })
      );
    },
    []
  );

  const adjustMedicineStock = useCallback((medicineId: string, delta: number) => {
    setPharmacyInventory((prev) =>
      prev.map((med) =>
        med.id === medicineId
          ? { ...med, stock: Math.max(0, med.stock + delta) }
          : med
      )
    );
  }, []);

  const recordPharmacyReturn = useCallback(
    (input: {
      partyName: string;
      source: "Counter" | "Ward Return";
      medicineId: string;
      qty: number;
      refundAmount: number;
      reason: string;
    }) => {
      const med = pharmacyInventory.find((m) => m.id === input.medicineId);
      if (!med || input.qty <= 0) return;
      setPharmacyInventory((prev) =>
        prev.map((m) =>
          m.id === input.medicineId ? { ...m, stock: m.stock + input.qty } : m
        )
      );
      setCashInHand((c) => Math.max(0, c - Math.max(0, input.refundAmount)));
      setPharmacyReturns((prev) => [
        {
          id: `ret_${Date.now()}`,
          returnNumber: `RET2026-${String(prev.length + 1).padStart(4, "0")}`,
          date: TODAY_ISO,
          partyName: input.partyName.trim() || "Walk-in",
          source: input.source,
          medicineName: med.name,
          qty: input.qty,
          refundAmount: input.refundAmount,
          reason: input.reason.trim(),
        },
        ...prev,
      ]);
    },
    [pharmacyInventory]
  );

  const { collectionToday, receiptCountToday } = useMemo(() => {
    const paidList = encounters.filter((e) => e.paid && e.status !== "cancelled");
    const todayPatientReceipts = receipts.filter(
      (r) => r.date === TODAY_ISO && r.kind === "patient"
    );
    const receiptsSum = todayPatientReceipts.reduce((s, r) => s + r.amount, 0);
    return {
      collectionToday: paidList.reduce((sum, e) => sum + e.fee, 0) + ipdCollectionToday + receiptsSum,
      receiptCountToday: paidList.length + ipdReceiptsToday + todayPatientReceipts.length,
    };
  }, [encounters, ipdCollectionToday, ipdReceiptsToday, receipts]);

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
        bills,
        receipts,
        suppliers,
        expenses,
        vouchers,
        cashInHand,
        bankBalance,
        saveBillOrDraft,
        recordPatientReceipt,
        recordOtherReceipt,
        recordSupplierPayment,
        recordOtherPayment,
        recordExpense,
        recordContraEntry,
        recordJournalEntry,
        purchases,
        accountLedgers,
        counterClosings,
        recordPurchaseInvoice,
        addCustomLedger,
        closeCashCounter,
        pharmacyInventory,
        pharmacyRxQueue,
        pharmacyReturns,
        dispensePrescription,
        issueWardIndentFromPharmacy,
        addMedicineBatch,
        adjustMedicineStock,
        recordPharmacyReturn,
        labCatalog,
        departments,
        doctorsCatalog,
        staffUsers,
        receiveLabSample,
        enterLabResult,
        verifyLabOrder,
        logCriticalLabCall,
        addLabCatalogTest,
        addDepartment,
        toggleDepartmentActive,
        addDoctorProfile,
        addStaffUser,
        toggleStaffUserActive,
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
