export type HospitalReportTabId =
  | "overview"
  | "opd"
  | "ipd"
  | "lab-pharmacy"
  | "revenue"
  | "audit";

export type ReportCategoryId =
  | "all"
  | "patients-opd"
  | "billing-collections"
  | "sales-purchase"
  | "parties"
  | "cash-bank"
  | "ipd-beds"
  | "laboratory"
  | "pharmacy-stock"
  | "pharmacy-registers"
  | "inventory"
  | "gst"
  | "accounts-gst"
  | "administration"
  | "charts-trends";

export interface HospitalReportCardDef {
  id: string;
  categoryId: Exclude<ReportCategoryId, "all">;
  categoryLabel: string;
  modeTag: "By date" | "As of now" | "Charts";
  title: string;
  description: string;
}

export interface HospitalReportCategoryMeta {
  id: Exclude<ReportCategoryId, "all">;
  label: string;
  tone: "blue" | "green" | "purple" | "amber" | "slate" | "rose";
}
