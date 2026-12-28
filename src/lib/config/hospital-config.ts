import type { Locale, ThemeMode } from "@/types/hms.types";

export interface HospitalConfig {
  hospitalName: string;
  hospitalFullName: string;
  adminName: string;
  adminRole: string;
  adminEmail: string;
  uhidPrefix: string;
  uhidPadLength: number;
  tokenPrefix: string;
  tokenPadLength: number;
  visitPrefix: string;
  labPrefix: string;
  ipdPrefix: string;
  indentPrefix: string;
  billPrefix: string;
  receiptPrefix: string;
  expensePrefix: string;
  pharmacyPrefix: string;
  currencySymbol: string;
  currencyLocale: string;
  opdStartHour: number;
  opdEndHour: number;
  opdSlotMinutes: number;
  defaultTheme: ThemeMode;
  defaultAccent: string;
  defaultLocale: Locale;
}

/**
 * Single source of truth for all tenant branding, numbering, currency,
 * OPD scheduling windows, and default appearance settings across HMS.
 */
export const DEFAULT_HOSPITAL_CONFIG: HospitalConfig = {
  hospitalName: "HMS",
  hospitalFullName: "Hospital Management System",
  adminName: "System Administrator",
  adminRole: "Super Admin",
  adminEmail: "admin@hms.local",
  uhidPrefix: "HMS",
  uhidPadLength: 6,
  tokenPrefix: "T-",
  tokenPadLength: 3,
  visitPrefix: "OPD2026-",
  labPrefix: "LAB2026-",
  ipdPrefix: "IPD2026-",
  indentPrefix: "IND2026-",
  billPrefix: "BL2026-",
  receiptPrefix: "RC2026-",
  expensePrefix: "EXP2026-",
  pharmacyPrefix: "PHM2026-",
  currencySymbol: "₹",
  currencyLocale: "en-IN",
  opdStartHour: 9,
  opdEndHour: 20,
  opdSlotMinutes: 15,
  defaultTheme: "light",
  defaultAccent: "#00bcd5",
  defaultLocale: "en",
};
