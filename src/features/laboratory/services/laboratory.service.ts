import type { LabOrderRecord, LabTestParameterDef } from "@/types/hms.types";
import type {
  LabQcItem,
  LabReportTile,
  LabSettingsConfig,
  LabSetupTile,
} from "../types/laboratory.types";

export function evaluateLabFlag(
  rawValue: string,
  param: LabTestParameterDef
): "Normal" | "Low" | "High" | "Critical" {
  const num = Number.parseFloat(rawValue);
  if (Number.isNaN(num)) {
    const low = rawValue.trim().toLowerCase();
    if (low === "reactive" || low === "positive") return "Critical";
    return "Normal";
  }
  if (
    (typeof param.minCritical === "number" && num < param.minCritical) ||
    (typeof param.maxCritical === "number" && num > param.maxCritical)
  ) {
    return "Critical";
  }
  if (typeof param.minNormal === "number" && num < param.minNormal) return "Low";
  if (typeof param.maxNormal === "number" && num > param.maxNormal) return "High";
  return "Normal";
}

export function computeLabQueueCounts(orders: LabOrderRecord[]) {
  const samples = orders.filter((o) => o.status === "Ordered");
  const received = orders.filter((o) => o.status === "Sample Received");
  const verification = orders.filter((o) => o.status === "Result Entered");
  const critical = orders.filter(
    (o) => o.hasCritical && !o.criticalInformedAt
  );
  const verified = orders.filter((o) => o.status === "Verified");
  const statOpen = orders.filter(
    (o) => o.urgency === "STAT" && o.status !== "Verified"
  );

  return {
    samplesCount: samples.length,
    entryCount: received.length,
    verificationCount: verification.length,
    criticalCount: critical.length,
    verifiedCount: verified.length,
    statOpenCount: statOpen.length,
    overdueCount: samples.length + received.length,
    pendingTotal: samples.length + received.length + verification.length,
  };
}

export function getContainerTagForSample(sampleType = "Blood") {
  const s = sampleType.toLowerCase();
  if (s.includes("edta") || s.includes("cbc") || s.includes("hba1c")) {
    return { label: "EDTA (purple)", tone: "purple" as const };
  }
  if (s.includes("fluoride") || s.includes("sugar")) {
    return { label: "Fluoride (grey)", tone: "slate" as const };
  }
  return { label: "Plain / Gel (red / yellow)", tone: "red" as const };
}

export const LAB_REPORT_CATALOG: LabReportTile[] = [
  {
    id: "dashboard",
    section: "Daily work",
    title: "Dashboard",
    description: "Today in numbers: stages, TAT, critical values, QC and workload.",
  },
  {
    id: "tat-report",
    section: "Daily work",
    title: "TAT report",
    description: "Turnaround per test and per stage, against the target.",
  },
  {
    id: "critical-register",
    section: "Daily work",
    title: "Critical value register",
    description: "Every critical value, who was told and when.",
  },
  {
    id: "workload",
    section: "Daily work",
    title: "Workload",
    description: "Tests per day, section and technician.",
  },
  {
    id: "rejected-samples",
    section: "Daily work",
    title: "Rejected samples",
    description: "Rejected samples and their reasons.",
  },
  {
    id: "delivery-register",
    section: "Daily work",
    title: "Delivery register",
    description: "Reports printed, sent or handed over.",
  },
  {
    id: "lab-bills",
    section: "Lab counter and money",
    title: "Lab bills",
    description: "Lab counter bills: collect dues, reprint, cancel.",
  },
  {
    id: "lab-collection",
    section: "Lab counter and money",
    title: "Lab bills / collection",
    description: "Lab bill collection by day and payment mode.",
  },
  {
    id: "package-sales",
    section: "Lab counter and money",
    title: "Package sales",
    description: "Health packages sold.",
  },
  {
    id: "test-revenue",
    section: "Lab counter and money",
    title: "Test-wise volume & revenue",
    description: "Tests done and revenue per test.",
  },
  {
    id: "month-over-month",
    section: "Lab counter and money",
    title: "Month-over-month",
    description: "This month against the months before.",
  },
  {
    id: "block-slide",
    section: "Special sections",
    title: "Block / slide register",
    description: "Blocks and slides of each histopathology case.",
  },
  {
    id: "histo-register",
    section: "Special sections",
    title: "Histopathology register",
    description: "Histopathology cases with their diagnosis.",
  },
  {
    id: "home-collection-reg",
    section: "Special sections",
    title: "Home collection register",
    description: "Home visits booked, collected and cancelled.",
  },
  {
    id: "all-lab-reports",
    section: "Everything",
    title: "All lab reports",
    description: "The full list of laboratory reports.",
  },
];

export const LAB_SETUP_TILES: LabSetupTile[] = [
  {
    id: "tests",
    section: "Tests and prices",
    title: "Lab tests & panels",
    description: "Tests, panels, parameters, ranges, rates and TAT.",
  },
  {
    id: "packages",
    section: "Tests and prices",
    title: "Packages",
    description: "Health packages at a package price.",
  },
  {
    id: "settings",
    section: "Settings",
    title: "Laboratory settings",
    description: "Lab features, approval, TAT targets, labels, counter.",
  },
  {
    id: "report-design",
    section: "Settings",
    title: "Report design & signatures",
    description: "Letterhead, margins, QR code and signatures.",
  },
  {
    id: "histo-templates",
    section: "Histopathology",
    title: "Histopathology templates",
    description: "Ready text for gross, microscopy and diagnosis.",
  },
];

export const LAB_PACKAGES = [
  { id: "pkg-1", name: "Full Body Checkup", price: 2999, singleTotal: 5720, testIds: ["lab-1", "lab-2", "lab-3", "lab-4"] },
  { id: "pkg-2", name: "Diabetic Profile", price: 1450, singleTotal: 2100, testIds: ["lab-2", "lab-3", "lab-5"] },
  { id: "pkg-3", name: "Fever Panel", price: 1199, singleTotal: 1650, testIds: ["lab-1", "lab-6"] },
];

export const INITIAL_LAB_QC_ITEMS: LabQcItem[] = [
  {
    id: "qc-1",
    instrument: "Biochemistry analyser",
    task: "Calibration",
    dueDate: "28-12-2026",
    status: "Due soon",
  },
  {
    id: "qc-2",
    instrument: "Biochemistry analyser",
    task: "Maintenance",
    dueDate: "28-12-2026",
    status: "Due soon",
  },
  {
    id: "qc-3",
    instrument: "Centrifuge",
    task: "Calibration",
    dueDate: "28-12-2026",
    status: "Due soon",
  },
  {
    id: "qc-4",
    instrument: "Centrifuge",
    task: "Maintenance",
    dueDate: "28-12-2026",
    status: "Due soon",
  },
];

export const INITIAL_LAB_SETTINGS: LabSettingsConfig = {
  defaultTatRoutineHours: 3,
  defaultTatStatMinutes: 45,
  requirePathologistApproval: true,
  includeQrOnReport: true,
  signatoryName: "Dr. Meera Deshpande (MD Pathology)",
};
