export type Locale = "en" | "hi" | "mr";
export type ThemeMode = "light" | "dark";

export type UserRole =
  | "Super Admin"
  | "Doctor"
  | "Reception"
  | "Nurse"
  | "Lab"
  | "Pharmacist";

export type NavItemId =
  | "dashboard"
  | "reception"
  | "doctor"
  | "ipd"
  | "billing"
  | "pharmacy"
  | "laboratory"
  | "reports"
  | "setup"
  | "settings";

export interface NavItemConfig {
  id: NavItemId;
  href: string;
  section: "main" | "clinical" | "operations" | "admin";
}

export type AccentColor =
  | "blue"
  | "purple"
  | "amber"
  | "green"
  | "sky"
  | "pink"
  | "red"
  | "indigo";

export interface DoctorInfo {
  id: string;
  initials: string;
  name: string;
  department: string;
  isOnOpd: boolean;
  opdBadge?: string;
  opdWindow: string;
  consultationFee: number;
}

export type PatientGender = "Male" | "Female" | "Other";

export interface PatientRecord {
  id: string;
  uhid: string;
  initials: string;
  fullName: string;
  mobile: string;
  alternateMobile?: string;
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
  lastVisitDate?: string;
  lastVisitDoctor?: string;
  visitsCount: number;
  balanceDue: number;
  admitted?: boolean;
  registeredToday?: boolean;
  visitedThisWeek?: boolean;
  createdAt: string;
}

export type AppointmentStatus =
  | "booked"
  | "confirmed"
  | "checked-in"
  | "waiting"
  | "in-consultation"
  | "completed"
  | "cancelled"
  | "no-show";

export interface AppointmentRecord {
  id: string;
  patientId: string;
  patientName: string;
  uhid: string;
  mobile: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  timeSlot: string;
  reason?: string;
  status: AppointmentStatus;
  followUpDue?: boolean;
}

export type EncounterStatus =
  | "waiting"
  | "in-consultation"
  | "completed"
  | "cancelled";

export type PaymentMode = "Cash" | "UPI" | "Card";

export interface OpdEncounterRecord {
  id: string;
  tokenNumber: string;
  visitNumber: string;
  patientId: string;
  patientName: string;
  uhid: string;
  mobile: string;
  ageGender: string;
  doctorId: string;
  doctorName: string;
  department: string;
  complaint?: string;
  fee: number;
  paid: boolean;
  paymentMode?: PaymentMode;
  status: EncounterStatus;
  source: "walk-in" | "appointment";
  createdAtTime: string;
  completedAtTime?: string;
  consultMinutes?: number;
}

export type PrescriptionRoute =
  | "Oral"
  | "Topical"
  | "IV/IM"
  | "IV"
  | "IM"
  | "Inhalation"
  | "Eye drops"
  | "Ear drops"
  | "Nasal";

export type UrgencyLevel = "Routine" | "Urgent" | "STAT";
export type AdmissionPriority = "Routine" | "Urgent" | "Emergency";
export type DictationLanguage = "en" | "mr" | "hi";

export interface ConsultationVitals {
  bp: string;
  pulse: string;
  temp: string;
  spo2: string;
  respRate: string;
  weight: string;
  height: string;
}

export interface PrescriptionItem {
  id: string;
  medicineId: string;
  name: string;
  composition: string;
  dose: string;
  frequency: string;
  route: PrescriptionRoute;
  days: number;
  instructions: string;
  lowStock?: boolean;
}

export interface PrescriptionTemplate {
  id: string;
  name: string;
  scope: "Shared" | "Personal";
  keywords: string[];
  items: Omit<PrescriptionItem, "id" | "lowStock">[];
}

export interface MedicineMasterItem {
  id: string;
  name: string;
  generic: string;
  strength: string;
  form: string;
  defaultDose: string;
  defaultFrequency: string;
  defaultRoute: PrescriptionRoute;
  defaultInstructions: string;
  stock: number;
  reorderLevel: number;
}

export interface LabTestParameterDef {
  key: string;
  label: string;
  unit: string;
  referenceRange: string;
  minNormal?: number;
  maxNormal?: number;
  minCritical?: number;
  maxCritical?: number;
}

export interface LabTestMasterItem {
  id: string;
  name: string;
  category: string;
  sampleType: string;
  price: number;
  parameters?: LabTestParameterDef[];
}

export interface LabResultValue {
  key: string;
  label: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: "Normal" | "Low" | "High" | "Critical";
}

export interface LabOrderRecord {
  id: string;
  orderNumber: string;
  encounterId?: string;
  patientId: string;
  patientName: string;
  uhid: string;
  doctorId: string;
  doctorName: string;
  testId: string;
  testName: string;
  category?: string;
  sampleType?: string;
  sampleBarcode?: string;
  urgency: UrgencyLevel;
  status: "Ordered" | "Sample Received" | "Result Entered" | "Verified";
  orderedAt: string;
  sampleReceivedAt?: string;
  results?: LabResultValue[];
  resultEnteredBy?: string;
  resultEnteredAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  hasCritical?: boolean;
  criticalInformedTo?: string;
  criticalInformedAt?: string;
  notes?: string;
}

export interface HospitalDepartmentItem {
  id: string;
  name: string;
  code: string;
  headDoctor: string;
  active: boolean;
}

export interface StaffUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  active: boolean;
}

export interface IpdAdmissionRequest {
  id: string;
  patientId: string;
  patientName: string;
  uhid: string;
  doctorId: string;
  doctorName: string;
  reason: string;
  preferredWard: string;
  priority: AdmissionPriority;
  createdAt: string;
}

export interface ConsultationRecord {
  encounterId: string;
  patientId: string;
  doctorId: string;
  vitals: ConsultationVitals;
  chiefComplaint: string;
  clinicalExamination: string;
  clinicalNotes: string;
  knownAllergies: string;
  diagnoses: string[];
  prescription: PrescriptionItem[];
  scannedImages: string[];
  investigationsMode: "none" | "order";
  investigationUrgency: UrgencyLevel;
  followUpLabel?: string;
  followUpDate?: string;
  advice: string;
  recommendIpd: boolean;
  admissionReason: string;
  preferredWard: string;
  admissionPriority: AdmissionPriority;
  locked: boolean;
  savedAt?: string;
  completedAt?: string;
}

export interface ClinicalNoteTemplate {
  id: string;
  label: string;
  department: string;
  chiefComplaint: string;
  examination: string;
}

export interface WardVitalReading {
  id: string;
  time: string;
  bp: string;
  pulse: string;
  temp: string;
  spo2: string;
  rr: string;
  io: string;
  by: string;
  alertText?: string;
}

export interface WardRoundNote {
  id: string;
  doctorId: string;
  doctorName: string;
  noteType?: "Doctor" | "Nursing";
  timestamp: string;
  note: string;
}

export interface WardIndentRecord {
  id: string;
  indentNumber?: string;
  wardPatientId?: string;
  patientName?: string;
  ward?: string;
  bed?: string;
  medicineName: string;
  qty?: number;
  unit?: string;
  issuedQty?: number;
  urgency: "Routine" | "Urgent";
  status?: "Sent" | "Issued" | "Cancelled";
  note?: string;
  sentAt: string;
  by: string;
}

export type IpdChargeCategory =
  | "Room / bed"
  | "Consultation"
  | "Nursing"
  | "Medicines"
  | "Investigation"
  | "Other";

export interface IpdChargeItem {
  id: string;
  category: IpdChargeCategory;
  service: string;
  qty: number;
  rate: number;
  discount: number;
  date: string;
}

export interface IpdTreatmentEntry {
  id: string;
  time: string;
  medicineName: string;
  dose: string;
  frequency: string;
  route: PrescriptionRoute;
  qty: number;
  by: string;
  status: "Issued" | "Cancelled";
}

export interface IpdWardDefinition {
  id: string;
  name: string;
  type: "General" | "Semi-Private" | "Private" | "ICU";
  floor: string;
  dailyRate: number;
  beds: string[];
}

export type NurseShiftType = "Day" | "Night" | "Off";

export interface NurseRecord {
  id: string;
  name: string;
  wardScope: string;
  weeklyShift: Record<string, NurseShiftType>;
}

export interface DischargeSummaryData {
  finalDiagnosis: string;
  courseInHospital: string;
  procedures: string;
  conditionAtDischarge: string;
  medicationsOnDischarge: string;
  advice: string;
  followUp: string;
  savedAt: string;
}

export interface WardPatientRecord {
  id: string;
  ipdNumber: string;
  bed: string;
  ward: string;
  status: "Active" | "Discharged";
  admittedAt: string;
  patientId: string;
  patientName: string;
  uhid: string;
  ageYears: number;
  gender: PatientGender;
  mobile: string;
  doctorId: string;
  doctorName: string;
  department: string;
  dayNumber: number;
  admissionReason: string;
  attendantName?: string;
  attendantPhone?: string;
  assignedNurse?: string;
  advancePaid: number;
  charges: IpdChargeItem[];
  treatmentLog: IpdTreatmentEntry[];
  finalBillDiscount?: number;
  finalBillDiscountReason?: string;
  finalBillGeneratedAt?: string;
  seenToday: boolean;
  newReportsCount: number;
  vitalsDue: boolean;
  vitalsTrend: WardVitalReading[];
  roundsToday: WardRoundNote[];
  recentNotes: WardRoundNote[];
  investigations: string[];
  medicinesLast24h: WardIndentRecord[];
  dischargeSummary?: DischargeSummaryData;
}

export interface ActivityEvent {
  id: string;
  action: string;
  module: string;
  detail?: string;
  actor: string;
  timestamp: string;
}

export interface LowStockMedicine {
  id: string;
  name: string;
  reorderLevel: number;
  left: number;
}

export interface StatusBellItem {
  id: string;
  label: string;
  count: number;
  tone: "amber" | "green" | "blue" | "rose" | "purple" | "red" | "slate";
  icon:
    | "hourglass"
    | "verified"
    | "microscope"
    | "flask"
    | "qr"
    | "phone"
    | "alert"
    | "calendar"
    | "rx"
    | "box"
    | "rounds"
    | "vitals"
    | "nurse"
    | "admission"
    | "bed";
  href: string;
}

export interface SetupChecklistItem {
  id: number;
  title: string;
  description: string;
  moduleHref: string;
  completed: boolean;
}

export type BillingPaymentMode = "Cash" | "Card" | "UPI" | "Cheque";
export type AccountsLedgerAccount = "Cash in hand" | "Bank & digital receipts";

export interface BillingServiceItem {
  id: string;
  name: string;
  category: "OPD" | "Consultation" | "Lab" | "Pharmacy" | "Procedure" | "Other";
  defaultRate: number;
  gstPercent: number;
}

export interface BillLineItem {
  id: string;
  serviceId: string;
  serviceName: string;
  category: BillingServiceItem["category"];
  qty: number;
  rate: number;
  discount: number;
  gstPercent: number;
}

export interface PatientBillRecord {
  id: string;
  billNumber: string;
  date: string;
  time: string;
  patientId: string;
  patientName: string;
  uhid: string;
  mobile: string;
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
  status: "Paid" | "Partial" | "Due" | "Draft";
}

export interface AccountReceiptRecord {
  id: string;
  receiptNumber: string;
  date: string;
  kind: "patient" | "other";
  sourceLabel: string; // e.g. Income / capital / loan | Supplier refund | Patient name
  patientId?: string;
  uhid?: string;
  forCategory: string;
  mode: BillingPaymentMode;
  receivedInto: AccountsLedgerAccount;
  amount: number;
  reference?: string;
  narration?: string;
}

export interface SupplierPayableRecord {
  id: string;
  name: string;
  category: string;
  payableAmount: number;
}

export interface AccountExpenseRecord {
  id: string;
  voucherNumber: string;
  date: string;
  category: string;
  expenseName: string;
  paidTo?: string;
  paidFrom: AccountsLedgerAccount;
  amount: number;
  reference?: string;
  narration?: string;
}

export interface AccountVoucherRecord {
  id: string;
  voucherNumber: string;
  type: "Payment" | "Contra" | "Journal";
  date: string;
  summary: string;
  fromAccount?: AccountsLedgerAccount;
  toAccount?: AccountsLedgerAccount;
  amount: number;
  reference?: string;
  narration?: string;
}

export type AccountNature =
  | "Assets"
  | "Liabilities"
  | "Capital"
  | "Income"
  | "Expenses";

export interface AccountGroupItem {
  id: string;
  name: string;
  nature: AccountNature;
  ledgerCount: number;
  balance: number;
  side: "Dr" | "Cr";
  parentGroup?: string;
}

export interface AccountLedgerItem {
  id: string;
  code: string;
  name: string;
  nature: AccountNature;
  groupName: string;
  openingBalance: number;
  openingSide: "Dr" | "Cr";
  currentBalance: number;
  currentSide: "Dr" | "Cr";
  builtIn: boolean;
}

export interface PurchaseInvoiceRecord {
  id: string;
  purchaseNumber: string;
  date: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  itemsCount: number;
  taxableValue: number;
  gstAmount: number;
  netTotal: number;
  paymentType: "Credit" | "Cash" | "Bank";
}

export interface CounterClosingRecord {
  id: string;
  closedAt: string;
  cashCollected: number;
  digitalCollected: number;
  totalCollected: number;
  receiptCount: number;
  closedBy: string;
  note?: string;
}

export interface BillingReportDef {
  id: string;
  title: string;
  category:
    | "Billing & collections"
    | "Sales & purchase"
    | "Parties"
    | "Cash & bank"
    | "Pharmacy & stock"
    | "Inventory"
    | "GST"
    | "Accounts & GST";
  overviewGroup?: "COLLECTIONS" | "BOOKS" | "GST";
  description: string;
}

export type PharmacyStore =
  | "Main Pharmacy"
  | "Main Store"
  | "OT Store"
  | "ICU"
  | "Laboratory"
  | "Ward Sub-Store";

export interface PharmacyBatchItem {
  id: string;
  medicineId: string;
  batchNo: string;
  expiryDate: string; // YYYY-MM
  store: PharmacyStore;
  mrp: number;
  purchaseRate: number;
  gstPercent: number;
  qtyAvailable: number;
}

export interface PharmacyMedicineItem extends MedicineMasterItem {
  hsn: string;
  mrp: number;
  purchaseRate: number;
  gstPercent: number;
  batches: PharmacyBatchItem[];
}

export interface PharmacyRxLine {
  id: string;
  medicineId: string;
  name: string;
  dose: string;
  frequency: string;
  days: number;
  prescribedQty: number;
  dispensedQty: number;
  substituteName?: string;
  substituteReason?: string;
  batchNo?: string;
  unitPrice: number;
  gstPercent: number;
}

export interface PharmacyRxQueueItem {
  id: string;
  rxNumber: string;
  encounterId?: string;
  patientId: string;
  patientName: string;
  uhid: string;
  mobile: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  time: string;
  status: "Pending" | "Partial" | "Dispensed" | "Cancelled";
  hasScannedRx?: boolean;
  scannedImages?: string[];
  items: PharmacyRxLine[];
  billNumber?: string;
  paidAmount?: number;
}

export interface PharmacyReturnRecord {
  id: string;
  returnNumber: string;
  date: string;
  partyName: string;
  source: "Counter" | "Ward Return";
  medicineName: string;
  qty: number;
  refundAmount: number;
  reason: string;
}

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
}
