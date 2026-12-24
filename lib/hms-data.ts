export type Locale = "en" | "mr";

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

export const NAV_ITEMS: NavItemConfig[] = [
  { id: "dashboard", href: "/", section: "main" },
  { id: "reception", href: "/reception", section: "clinical" },
  { id: "doctor", href: "/doctor", section: "clinical" },
  { id: "ipd", href: "/ipd", section: "clinical" },
  { id: "billing", href: "/billing", section: "operations" },
  { id: "pharmacy", href: "/pharmacy", section: "operations" },
  { id: "laboratory", href: "/laboratory", section: "operations" },
  { id: "reports", href: "/reports", section: "admin" },
  { id: "setup", href: "/setup", section: "admin" },
];

export interface KpiCardItem {
  id: string;
  labelKey: string;
  value: string;
  sublabelKey: string;
  accent: "blue" | "purple" | "amber" | "green" | "sky" | "pink" | "red" | "indigo";
  href: string;
}

export const DASHBOARD_KPIS: KpiCardItem[] = [
  {
    id: "registrations",
    labelKey: "kpi.registrations.label",
    value: "0",
    sublabelKey: "kpi.registrations.sub",
    accent: "blue",
    href: "/reception",
  },
  {
    id: "opd",
    labelKey: "kpi.opd.label",
    value: "0",
    sublabelKey: "kpi.opd.sub",
    accent: "purple",
    href: "/doctor",
  },
  {
    id: "ipd",
    labelKey: "kpi.ipd.label",
    value: "16%",
    sublabelKey: "kpi.ipd.sub",
    accent: "amber",
    href: "/ipd",
  },
  {
    id: "collection",
    labelKey: "kpi.collection.label",
    value: "₹0",
    sublabelKey: "kpi.collection.sub",
    accent: "green",
    href: "/billing",
  },
  {
    id: "lab",
    labelKey: "kpi.lab.label",
    value: "19",
    sublabelKey: "kpi.lab.sub",
    accent: "sky",
    href: "/laboratory",
  },
  {
    id: "pharmacy",
    labelKey: "kpi.pharmacy.label",
    value: "7",
    sublabelKey: "kpi.pharmacy.sub",
    accent: "pink",
    href: "/pharmacy",
  },
  {
    id: "lowStock",
    labelKey: "kpi.lowStock.label",
    value: "6",
    sublabelKey: "kpi.lowStock.sub",
    accent: "red",
    href: "/pharmacy",
  },
  {
    id: "doctors",
    labelKey: "kpi.doctors.label",
    value: "7",
    sublabelKey: "kpi.doctors.sub",
    accent: "indigo",
    href: "/doctor",
  },
];

export interface CollectionDay {
  day: string;
  amount: number;
}

export const COLLECTION_LAST_7_DAYS: CollectionDay[] = [
  { day: "Fri", amount: 0 },
  { day: "Sat", amount: 0 },
  { day: "Sun", amount: 0 },
  { day: "Mon", amount: 0 },
  { day: "Tue", amount: 0 },
  { day: "Wed", amount: 0 },
  { day: "Today", amount: 0 },
];

export interface WardOccupancy {
  id: string;
  name: string;
  occupied: number;
  total: number;
}

export const IPD_WARDS: WardOccupancy[] = [
  { id: "general", name: "General Ward", occupied: 0, total: 7 },
  { id: "semi-private", name: "Semi-Private Ward", occupied: 1, total: 8 },
  { id: "private", name: "Private Rooms", occupied: 1, total: 2 },
  { id: "icu", name: "ICU", occupied: 2, total: 8 },
];

export const IPD_BED_SUMMARY = {
  occupancyPercent: 16,
  occupied: 4,
  available: 21,
  maintenance: 0,
  total: 25,
};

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

export const DOCTORS_MASTER: DoctorInfo[] = [
  {
    id: "d1",
    initials: "AM",
    name: "Dr. Anil Mehta",
    department: "General Medicine",
    isOnOpd: true,
    opdBadge: "On OPD till 20:00",
    opdWindow: "09:00–20:00",
    consultationFee: 500,
  },
  {
    id: "d2",
    initials: "PK",
    name: "Dr. Priya Kulkarni",
    department: "Pediatrics",
    isOnOpd: false,
    opdWindow: "10:00–14:00",
    consultationFee: 500,
  },
  {
    id: "d3",
    initials: "RD",
    name: "Dr. Rahul Deshmukh",
    department: "General Surgery",
    isOnOpd: false,
    opdWindow: "11:00–17:00",
    consultationFee: 600,
  },
  {
    id: "d4",
    initials: "SP",
    name: "Dr. Sneha Patil",
    department: "Orthopedics",
    isOnOpd: false,
    opdWindow: "10:00–16:00",
    consultationFee: 600,
  },
  {
    id: "d5",
    initials: "KJ",
    name: "Dr. Kavita Joshi",
    department: "Obstetrics & Gynecology",
    isOnOpd: false,
    opdWindow: "09:30–14:30",
    consultationFee: 600,
  },
  {
    id: "d6",
    initials: "SS",
    name: "Dr. Sameer Shah",
    department: "ENT",
    isOnOpd: false,
    opdWindow: "16:00–20:00",
    consultationFee: 450,
  },
  {
    id: "d7",
    initials: "N",
    name: "Narendra",
    department: "ENT",
    isOnOpd: true,
    opdBadge: "On OPD today",
    opdWindow: "09:00–20:00",
    consultationFee: 450,
  },
];

export interface DoctorQueueRow {
  id: string;
  doctor: string;
  department: string;
  waiting: number;
  inConsultation: number;
  completed: number;
}

export const DOCTOR_QUEUE: DoctorQueueRow[] = DOCTORS_MASTER.map((d) => ({
  id: d.id,
  doctor: d.name,
  department: d.department,
  waiting: 0,
  inConsultation: 0,
  completed: 0,
}));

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

export const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: "p10",
    uhid: "HMS000087",
    initials: "M",
    fullName: "mahesh",
    mobile: "9365658545",
    gender: "Male",
    ageYears: 23,
    visitsCount: 0,
    balanceDue: 0,
    createdAt: "2026-12-23",
  },
  {
    id: "p9",
    uhid: "HMS000086",
    initials: "N",
    fullName: "narendra",
    mobile: "7666257192",
    gender: "Male",
    ageYears: 23,
    lastVisitDate: "9 Nov 2026",
    lastVisitDoctor: "Dr. Anil Mehta",
    visitsCount: 1,
    balanceDue: 0,
    createdAt: "2026-11-09",
  },
  {
    id: "p8",
    uhid: "HMS000085",
    initials: "AJ",
    fullName: "Aniket Joshi",
    mobile: "9876543211",
    gender: "Male",
    ageYears: 23,
    lastVisitDate: "21 Nov 2026",
    lastVisitDoctor: "Dr. Anil Mehta",
    visitsCount: 2,
    balanceDue: 0,
    createdAt: "2026-11-21",
  },
  {
    id: "p7",
    uhid: "HMS000084",
    initials: "D",
    fullName: "demo",
    mobile: "9999999999",
    gender: "Male",
    ageYears: 23,
    lastVisitDate: "1 Nov 2026",
    lastVisitDoctor: "Narendra",
    visitsCount: 1,
    balanceDue: 450,
    createdAt: "2026-11-01",
  },
  {
    id: "p6",
    uhid: "HMS000083",
    initials: "N",
    fullName: "naredra",
    mobile: "9876543210",
    gender: "Male",
    ageYears: 23,
    lastVisitDate: "31 Oct 2026",
    lastVisitDoctor: "Dr. Anil Mehta",
    visitsCount: 1,
    balanceDue: 0,
    createdAt: "2026-10-31",
  },
  {
    id: "p5",
    uhid: "HMS000082",
    initials: "RS",
    fullName: "Ramesh Shinde",
    mobile: "9822114455",
    gender: "Male",
    ageYears: 48,
    lastVisitDate: "18 Dec 2026",
    lastVisitDoctor: "Dr. Anil Mehta",
    visitsCount: 3,
    balanceDue: 350,
    admitted: true,
    createdAt: "2026-10-20",
  },
  {
    id: "p4",
    uhid: "HMS000081",
    initials: "SD",
    fullName: "Sunita Deshpande",
    mobile: "9765441122",
    gender: "Female",
    ageYears: 54,
    lastVisitDate: "20 Dec 2026",
    lastVisitDoctor: "Dr. Kavita Joshi",
    visitsCount: 2,
    balanceDue: 0,
    admitted: true,
    createdAt: "2026-10-15",
  },
  {
    id: "p3",
    uhid: "HMS000080",
    initials: "VP",
    fullName: "Vijay Pawar",
    mobile: "9890334411",
    gender: "Male",
    ageYears: 61,
    lastVisitDate: "22 Dec 2026",
    lastVisitDoctor: "Dr. Rahul Deshmukh",
    visitsCount: 4,
    balanceDue: 0,
    admitted: true,
    createdAt: "2026-10-10",
  },
  {
    id: "p2",
    uhid: "HMS000079",
    initials: "MK",
    fullName: "Meena Kulkarni",
    mobile: "9850778899",
    gender: "Female",
    ageYears: 34,
    lastVisitDate: "12 Dec 2026",
    lastVisitDoctor: "Dr. Priya Kulkarni",
    visitsCount: 1,
    balanceDue: 0,
    createdAt: "2026-10-05",
  },
  {
    id: "p1",
    uhid: "HMS000078",
    initials: "AK",
    fullName: "Amit Kale",
    mobile: "9422001122",
    gender: "Male",
    ageYears: 29,
    lastVisitDate: "5 Dec 2026",
    lastVisitDoctor: "Dr. Sneha Patil",
    visitsCount: 2,
    balanceDue: 0,
    createdAt: "2026-10-01",
  },
];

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
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  reason?: string;
  status: AppointmentStatus;
  followUpDue?: boolean;
}

export type EncounterStatus =
  | "waiting"
  | "in-consultation"
  | "completed"
  | "cancelled";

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
  paymentMode?: "Cash" | "UPI" | "Card";
  status: EncounterStatus;
  source: "walk-in" | "appointment";
  createdAtTime: string;
}

export const TODAY_ISO = "2026-12-24";
export const TOMORROW_ISO = "2026-12-25";

export function generateTimeSlots(startHour = 9, endHour = 20, stepMinutes = 15): string[] {
  const slots: string[] = [];
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += stepMinutes) {
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return slots;
}

export const STANDARD_OPD_SLOTS = generateTimeSlots(9, 20, 15); // 44 slots: 09:00 .. 19:45

export const REASON_CHIPS = [
  "Fever",
  "Cough / Cold",
  "Headache",
  "Stomach pain",
  "Vomiting",
  "Injury",
  "Fracture",
];

export const RELATION_OPTIONS = [
  "Father",
  "Mother",
  "Husband",
  "Wife",
  "Son",
  "Daughter",
  "Guardian",
  "Other",
];

export const MARITAL_STATUS_OPTIONS = [
  "Single",
  "Married",
  "Widowed",
  "Divorced",
];

export const BLOOD_GROUP_OPTIONS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export const ID_PROOF_OPTIONS = [
  "Aadhaar Card",
  "PAN Card",
  "Voter ID",
  "Passport",
  "Driving License",
];

export interface ActivityEvent {
  id: string;
  action: string;
  module: string;
  detail?: string;
  actor: string;
  timestamp: string;
}

export const RECENT_ACTIVITY: ActivityEvent[] = [
  {
    id: "a1",
    action: "LOGIN",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "24 Dec 2026, 7:00 PM",
  },
  {
    id: "a2",
    action: "LOGIN",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "24 Dec 2026, 5:50 PM",
  },
  {
    id: "a3",
    action: "LOGOUT",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "24 Dec 2026, 5:50 PM",
  },
  {
    id: "a4",
    action: "LOGIN",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "24 Dec 2026, 5:48 PM",
  },
  {
    id: "a5",
    action: "LOGIN",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "23 Dec 2026, 7:32 PM",
  },
  {
    id: "a6",
    action: "LOGIN FAILED",
    module: "Auth",
    detail: "Invalid credentials",
    actor: "admin@hms.local",
    timestamp: "23 Dec 2026, 7:31 PM",
  },
  {
    id: "a7",
    action: "SESSION TIMEOUT",
    module: "Auth",
    actor: "admin@hms.local",
    timestamp: "23 Dec 2026, 6:43 PM",
  },
];

export interface LowStockMedicine {
  id: string;
  name: string;
  reorderLevel: number;
  left: number;
}

export const LOW_STOCK_ALERTS: LowStockMedicine[] = [
  { id: "m1", name: "Amlong 5", reorderLevel: 30, left: 28 },
  { id: "m2", name: "Dolo 650", reorderLevel: 40, left: 0 },
  { id: "m3", name: "Augmentin 625", reorderLevel: 25, left: 6 },
  { id: "m4", name: "Azithral 500", reorderLevel: 20, left: 9 },
  { id: "m5", name: "Benadryl", reorderLevel: 15, left: 5 },
  { id: "m6", name: "Pan 40", reorderLevel: 30, left: 12 },
];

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

export const STATUS_BELL_ITEMS: StatusBellItem[] = [
  {
    id: "s1",
    label: "Waiting in doctor queue",
    count: 0,
    tone: "amber",
    icon: "hourglass",
    href: "/doctor",
  },
  {
    id: "s2",
    label: "Lab reports verified today",
    count: 0,
    tone: "green",
    icon: "verified",
    href: "/laboratory",
  },
  {
    id: "s3",
    label: "Pending lab orders",
    count: 19,
    tone: "blue",
    icon: "microscope",
    href: "/laboratory",
  },
  {
    id: "s4",
    label: "Lab: samples / results / verification",
    count: 19,
    tone: "blue",
    icon: "flask",
    href: "/laboratory",
  },
  {
    id: "s5",
    label: "Lab: samples to receive",
    count: 3,
    tone: "blue",
    icon: "qr",
    href: "/laboratory",
  },
  {
    id: "s6",
    label: "Critical results: doctor not yet informed",
    count: 0,
    tone: "rose",
    icon: "phone",
    href: "/laboratory",
  },
  {
    id: "s7",
    label: "Critical lab results to approve",
    count: 0,
    tone: "rose",
    icon: "alert",
    href: "/laboratory",
  },
  {
    id: "s8",
    label: "Appointments to check in today",
    count: 0,
    tone: "blue",
    icon: "calendar",
    href: "/reception",
  },
  {
    id: "s9",
    label: "Prescriptions pending at pharmacy",
    count: 7,
    tone: "purple",
    icon: "rx",
    href: "/pharmacy",
  },
  {
    id: "s10",
    label: "Low-stock medicines",
    count: 6,
    tone: "red",
    icon: "box",
    href: "/pharmacy",
  },
  {
    id: "s11",
    label: "In-patients to see on rounds",
    count: 3,
    tone: "amber",
    icon: "rounds",
    href: "/ipd",
  },
  {
    id: "s12",
    label: "In-patients with vitals due",
    count: 3,
    tone: "rose",
    icon: "vitals",
    href: "/ipd",
  },
  {
    id: "s13",
    label: "In-patients without a nurse",
    count: 3,
    tone: "amber",
    icon: "nurse",
    href: "/ipd",
  },
  {
    id: "s14",
    label: "IPD admission requests",
    count: 0,
    tone: "amber",
    icon: "admission",
    href: "/ipd",
  },
  {
    id: "s15",
    label: "IPD beds available",
    count: 21,
    tone: "green",
    icon: "bed",
    href: "/ipd",
  },
];

export interface SetupChecklistItem {
  id: number;
  title: string;
  description: string;
  moduleHref: string;
  completed: boolean;
}

export const SETUP_CHECKLIST: SetupChecklistItem[] = [
  { id: 1, title: "Hospital profile & registration", description: "Configure hospital name, address, and contact details", moduleHref: "/setup", completed: true },
  { id: 2, title: "Departments configured", description: "6 clinical departments active (Medicine, Pediatrics, Surgery, Ortho, OBG, ENT)", moduleHref: "/setup", completed: true },
  { id: 3, title: "Doctors & consultation fees", description: "7 active doctors mapped with OPD schedules and tariffs", moduleHref: "/doctor", completed: true },
  { id: 4, title: "Wards & bed inventory", description: "25 beds across General, Semi-Private, Private Rooms & ICU", moduleHref: "/ipd", completed: true },
  { id: 5, title: "UHID numbering sequence", description: "Automatic patient UHID generation format active", moduleHref: "/reception", completed: true },
  { id: 6, title: "OPD billing & receipt rules", description: "Cash, UPI, Card, and Insurance payment modes enabled", moduleHref: "/billing", completed: true },
  { id: 7, title: "Pharmacy medicine catalog", description: "Medicine master with batch tracking & reorder thresholds", moduleHref: "/pharmacy", completed: true },
  { id: 8, title: "Laboratory test catalog", description: "Test panels, reference ranges, and critical value thresholds", moduleHref: "/laboratory", completed: true },
  { id: 9, title: "Staff roles & permissions", description: "Super Admin, Doctor, Reception, Nurse, Lab & Pharmacist roles", moduleHref: "/setup", completed: true },
  { id: 10, title: "Print & report templates", description: "OPD prescription, lab report, and billing receipt layouts", moduleHref: "/reports", completed: true },
  { id: 11, title: "Bilingual labels (EN / मराठी)", description: "English and Marathi translations enabled", moduleHref: "/setup", completed: true },
  { id: 12, title: "Audit & session security", description: "Auth events, failed login tracking, and session timeouts active", moduleHref: "/reports", completed: true },
];

export const SEARCHABLE_RECORDS = [
  { id: "q1", type: "Module", title: "Reception — Patient Registration & Appointments", meta: "UHID & Check-in", href: "/reception" },
  { id: "q2", type: "Module", title: "Doctor — OPD Queue & Consultations", meta: "7 active doctors", href: "/doctor" },
  { id: "q3", type: "Module", title: "IPD — Wards, Beds & Nursing Rounds", meta: "4/25 beds occupied", href: "/ipd" },
  { id: "q4", type: "Module", title: "Billing & Accounts — Invoices & Receipts", meta: "₹0 collected today", href: "/billing" },
  { id: "q5", type: "Module", title: "Medical / Pharmacy — Rx Dispensing & Stock", meta: "7 pending Rx · 6 low stock", href: "/pharmacy" },
  { id: "q6", type: "Module", title: "Laboratory — Samples, Results & Verification", meta: "19 pending orders", href: "/laboratory" },
  { id: "q7", type: "Doctor", title: "Dr. Anil Mehta", meta: "General Medicine", href: "/doctor" },
  { id: "q8", type: "Doctor", title: "Dr. Priya Kulkarni", meta: "Pediatrics", href: "/doctor" },
  { id: "q9", type: "Doctor", title: "Dr. Rahul Deshmukh", meta: "General Surgery", href: "/doctor" },
  { id: "q10", type: "Doctor", title: "Dr. Sneha Patil", meta: "Orthopedics", href: "/doctor" },
  { id: "q11", type: "Doctor", title: "Dr. Kavita Joshi", meta: "Obstetrics & Gynecology", href: "/doctor" },
  { id: "q12", type: "Doctor", title: "Dr. Sameer Shah", meta: "ENT", href: "/doctor" },
  { id: "q13", type: "Medicine", title: "Amlong 5", meta: "28 left (Reorder at 30)", href: "/pharmacy" },
  { id: "q14", type: "Medicine", title: "Dolo 650", meta: "0 left (Reorder at 40)", href: "/pharmacy" },
  { id: "q15", type: "Medicine", title: "Augmentin 625", meta: "6 left (Reorder at 25)", href: "/pharmacy" },
  { id: "q16", type: "Medicine", title: "Azithral 500", meta: "9 left (Reorder at 20)", href: "/pharmacy" },
  { id: "q17", type: "Medicine", title: "Benadryl", meta: "5 left (Reorder at 15)", href: "/pharmacy" },
];
