export type LabTabId =
  | "samples"
  | "entry"
  | "verification"
  | "critical"
  | "completed"
  | "catalog";

export type LabScreenId =
  | "dashboard"
  | "today"
  | "new-bill"
  | "results"
  | "reports"
  | "setup"
  | "histopathology"
  | "home-collection"
  | "my-visits"
  | "rejected"
  | "critical-results"
  | "verify-report"
  | "report-delivery";

export type LabTodaySubTab = "collect" | "receive";
export type LabResultsSubTab = "enter" | "approval" | "verified";

export interface LabReportTile {
  id: string;
  section: "Daily work" | "Lab counter and money" | "Special sections" | "Everything";
  title: string;
  description: string;
}

export interface LabSetupTile {
  id: "tests" | "packages" | "settings" | "report-design" | "histo-templates";
  section: "Tests and prices" | "Settings" | "Histopathology";
  title: string;
  description: string;
}

export interface LabHomeVisitRecord {
  id: string;
  patientName: string;
  mobile: string;
  address: string;
  tests: string;
  slot: string;
  phlebotomist: string;
  status: "Booked" | "Collected" | "Cancelled";
}

export interface LabQcItem {
  id: string;
  instrument: string;
  task: string;
  dueDate: string;
  status: "Due soon" | "Passed today";
}

export interface LabSettingsConfig {
  defaultTatRoutineHours: number;
  defaultTatStatMinutes: number;
  requirePathologistApproval: boolean;
  includeQrOnReport: boolean;
  signatoryName: string;
}
