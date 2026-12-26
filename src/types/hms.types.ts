export type Locale = "en" | "mr";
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
  | "setup";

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

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  message?: string;
}
