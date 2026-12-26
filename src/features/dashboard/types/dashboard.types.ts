import type { AccentColor } from "@/types/hms.types";

export interface DashboardKpiConfig {
  id: string;
  labelKey: string;
  value: string;
  sublabelKey: string;
  accent: AccentColor;
  href: string;
}

export interface DoctorQueueSummaryRow {
  id: string;
  doctor: string;
  department: string;
  waiting: number;
  inConsultation: number;
  completed: number;
}
