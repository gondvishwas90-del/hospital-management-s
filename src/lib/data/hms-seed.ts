import type {
  ActivityEvent,
  LowStockMedicine,
  PatientRecord,
} from "@/types/hms.types";

export const INITIAL_PATIENTS: PatientRecord[] = [
  { id: "p10", uhid: "HMS000087", initials: "M", fullName: "mahesh", mobile: "9365658545", gender: "Male", ageYears: 23, visitsCount: 0, balanceDue: 0, createdAt: "2026-12-23" },
  { id: "p9", uhid: "HMS000086", initials: "N", fullName: "narendra", mobile: "7666257192", gender: "Male", ageYears: 23, lastVisitDate: "9 Nov 2026", lastVisitDoctor: "Dr. Anil Mehta", visitsCount: 1, balanceDue: 0, createdAt: "2026-11-09" },
  { id: "p8", uhid: "HMS000085", initials: "AJ", fullName: "Aniket Joshi", mobile: "9876543211", gender: "Male", ageYears: 23, lastVisitDate: "21 Nov 2026", lastVisitDoctor: "Dr. Anil Mehta", visitsCount: 2, balanceDue: 0, createdAt: "2026-11-21" },
  { id: "p7", uhid: "HMS000084", initials: "D", fullName: "demo", mobile: "9999999999", gender: "Male", ageYears: 23, lastVisitDate: "1 Nov 2026", lastVisitDoctor: "Narendra", visitsCount: 1, balanceDue: 450, createdAt: "2026-11-01" },
  { id: "p6", uhid: "HMS000083", initials: "N", fullName: "naredra", mobile: "9876543210", gender: "Male", ageYears: 23, lastVisitDate: "31 Oct 2026", lastVisitDoctor: "Dr. Anil Mehta", visitsCount: 1, balanceDue: 0, createdAt: "2026-10-31" },
  { id: "p5", uhid: "HMS000082", initials: "RS", fullName: "Ramesh Shinde", mobile: "9822114455", gender: "Male", ageYears: 48, lastVisitDate: "18 Dec 2026", lastVisitDoctor: "Dr. Anil Mehta", visitsCount: 3, balanceDue: 350, admitted: true, createdAt: "2026-10-20" },
  { id: "p4", uhid: "HMS000081", initials: "SD", fullName: "Sunita Deshpande", mobile: "9765441122", gender: "Female", ageYears: 54, lastVisitDate: "20 Dec 2026", lastVisitDoctor: "Dr. Kavita Joshi", visitsCount: 2, balanceDue: 0, admitted: true, createdAt: "2026-10-15" },
  { id: "p3", uhid: "HMS000080", initials: "VP", fullName: "Vijay Pawar", mobile: "9890334411", gender: "Male", ageYears: 61, lastVisitDate: "22 Dec 2026", lastVisitDoctor: "Dr. Rahul Deshmukh", visitsCount: 4, balanceDue: 0, admitted: true, createdAt: "2026-10-10" },
  { id: "p2", uhid: "HMS000079", initials: "MK", fullName: "Meena Kulkarni", mobile: "9850778899", gender: "Female", ageYears: 34, lastVisitDate: "12 Dec 2026", lastVisitDoctor: "Dr. Priya Kulkarni", visitsCount: 1, balanceDue: 0, createdAt: "2026-10-05" },
  { id: "p1", uhid: "HMS000078", initials: "AK", fullName: "Amit Kale", mobile: "9422001122", gender: "Male", ageYears: 29, lastVisitDate: "5 Dec 2026", lastVisitDoctor: "Dr. Sneha Patil", visitsCount: 2, balanceDue: 0, createdAt: "2026-10-01" },
];

export const COLLECTION_LAST_7_DAYS = [
  { day: "Fri", amount: 0 },
  { day: "Sat", amount: 0 },
  { day: "Sun", amount: 0 },
  { day: "Mon", amount: 0 },
  { day: "Tue", amount: 0 },
  { day: "Wed", amount: 0 },
  { day: "Today", amount: 0 },
];

export const IPD_WARDS = [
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

export const RECENT_ACTIVITY: ActivityEvent[] = [
  { id: "a1", action: "LOGIN", module: "Auth", actor: "admin@hms.local", timestamp: "24 Dec 2026, 7:00 PM" },
  { id: "a2", action: "LOGIN", module: "Auth", actor: "admin@hms.local", timestamp: "24 Dec 2026, 5:50 PM" },
  { id: "a3", action: "LOGOUT", module: "Auth", actor: "admin@hms.local", timestamp: "24 Dec 2026, 5:50 PM" },
  { id: "a4", action: "LOGIN", module: "Auth", actor: "admin@hms.local", timestamp: "24 Dec 2026, 5:48 PM" },
  { id: "a5", action: "LOGIN", module: "Auth", actor: "admin@hms.local", timestamp: "23 Dec 2026, 7:32 PM" },
  { id: "a6", action: "LOGIN FAILED", module: "Auth", detail: "Invalid credentials", actor: "admin@hms.local", timestamp: "23 Dec 2026, 7:31 PM" },
  { id: "a7", action: "SESSION TIMEOUT", module: "Auth", actor: "admin@hms.local", timestamp: "23 Dec 2026, 6:43 PM" },
];

export const LOW_STOCK_ALERTS: LowStockMedicine[] = [
  { id: "m1", name: "Amlong 5", reorderLevel: 30, left: 28 },
  { id: "m2", name: "Dolo 650", reorderLevel: 40, left: 0 },
  { id: "m3", name: "Augmentin 625", reorderLevel: 25, left: 6 },
  { id: "m4", name: "Azithral 500", reorderLevel: 20, left: 9 },
  { id: "m5", name: "Benadryl", reorderLevel: 15, left: 5 },
  { id: "m6", name: "Pan 40", reorderLevel: 30, left: 12 },
];

export const SEARCHABLE_RECORDS = [
  { id: "q1", type: "Module", title: "Reception — Patient Registration & Appointments", meta: "UHID & Check-in", href: "/dashboard/reception" },
  { id: "q2", type: "Module", title: "Doctor — OPD Queue & Consultations", meta: "7 active doctors", href: "/dashboard/doctor" },
  { id: "q3", type: "Module", title: "IPD — Wards, Beds & Nursing Rounds", meta: "4/25 beds occupied", href: "/dashboard/ipd" },
  { id: "q4", type: "Module", title: "Billing & Accounts — Invoices & Receipts", meta: "₹0 collected today", href: "/dashboard/billing" },
  { id: "q5", type: "Module", title: "Medical / Pharmacy — Rx Dispensing & Stock", meta: "7 pending Rx · 6 low stock", href: "/dashboard/pharmacy" },
  { id: "q6", type: "Module", title: "Laboratory — Samples, Results & Verification", meta: "19 pending orders", href: "/dashboard/laboratory" },
  { id: "q7", type: "Doctor", title: "Dr. Anil Mehta", meta: "General Medicine", href: "/dashboard/doctor" },
  { id: "q8", type: "Doctor", title: "Dr. Priya Kulkarni", meta: "Pediatrics", href: "/dashboard/doctor" },
  { id: "q9", type: "Doctor", title: "Dr. Rahul Deshmukh", meta: "General Surgery", href: "/dashboard/doctor" },
  { id: "q10", type: "Doctor", title: "Dr. Sneha Patil", meta: "Orthopedics", href: "/dashboard/doctor" },
  { id: "q11", type: "Doctor", title: "Dr. Kavita Joshi", meta: "Obstetrics & Gynecology", href: "/dashboard/doctor" },
  { id: "q12", type: "Doctor", title: "Dr. Sameer Shah", meta: "ENT", href: "/dashboard/doctor" },
  { id: "q13", type: "Medicine", title: "Amlong 5", meta: "28 left (Reorder at 30)", href: "/dashboard/pharmacy" },
  { id: "q14", type: "Medicine", title: "Dolo 650", meta: "0 left (Reorder at 40)", href: "/dashboard/pharmacy" },
  { id: "q15", type: "Medicine", title: "Augmentin 625", meta: "6 left (Reorder at 25)", href: "/dashboard/pharmacy" },
  { id: "q16", type: "Medicine", title: "Azithral 500", meta: "9 left (Reorder at 20)", href: "/dashboard/pharmacy" },
  { id: "q17", type: "Medicine", title: "Benadryl", meta: "5 left (Reorder at 15)", href: "/dashboard/pharmacy" },
];
