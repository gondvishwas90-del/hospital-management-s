import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { COLLECTION_LAST_7_DAYS } from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";
import type { OpdEncounterRecord, PatientRecord } from "@/types/hms.types";
import type {
  DashboardKpiConfig,
  DoctorQueueSummaryRow,
} from "../types/dashboard.types";

export const BASE_DASHBOARD_KPIS: DashboardKpiConfig[] = [
  { id: "registrations", labelKey: "kpi.registrations.label", value: "0", sublabelKey: "kpi.registrations.sub", accent: "blue", href: "/dashboard/reception" },
  { id: "opd", labelKey: "kpi.opd.label", value: "0", sublabelKey: "kpi.opd.sub", accent: "purple", href: "/dashboard/doctor" },
  { id: "ipd", labelKey: "kpi.ipd.label", value: "16%", sublabelKey: "kpi.ipd.sub", accent: "amber", href: "/dashboard/ipd" },
  { id: "collection", labelKey: "kpi.collection.label", value: "₹0", sublabelKey: "kpi.collection.sub", accent: "green", href: "/dashboard/billing" },
  { id: "lab", labelKey: "kpi.lab.label", value: "19", sublabelKey: "kpi.lab.sub", accent: "sky", href: "/dashboard/laboratory" },
  { id: "pharmacy", labelKey: "kpi.pharmacy.label", value: "7", sublabelKey: "kpi.pharmacy.sub", accent: "pink", href: "/dashboard/pharmacy" },
  { id: "lowStock", labelKey: "kpi.lowStock.label", value: "6", sublabelKey: "kpi.lowStock.sub", accent: "red", href: "/dashboard/pharmacy" },
  { id: "doctors", labelKey: "kpi.doctors.label", value: "7", sublabelKey: "kpi.doctors.sub", accent: "indigo", href: "/dashboard/doctor" },
];

export function computeDashboardSummary(params: {
  patients: PatientRecord[];
  encounters: OpdEncounterRecord[];
  pendingPharmacyRxCount?: number;
  lowStockMedicinesCount?: number;
  pendingLabOrdersCount?: number;
  collectionToday: number;
  receiptCountToday: number;
  currencySymbol?: string;
}) {
  const {
    patients,
    encounters,
    pendingPharmacyRxCount,
    lowStockMedicinesCount,
    pendingLabOrdersCount,
    collectionToday,
    receiptCountToday,
    currencySymbol = "₹",
  } = params;
  const registrationsToday = patients.filter((p) => p.registeredToday).length;
  const activeEncounters = encounters.filter((e) => e.status !== "cancelled");
  const waitingNow = activeEncounters.filter((e) => e.status === "waiting").length;

  const kpis = BASE_DASHBOARD_KPIS.map((kpi) => {
    if (kpi.id === "registrations") return { ...kpi, value: String(registrationsToday) };
    if (kpi.id === "opd") return { ...kpi, value: String(activeEncounters.length) };
    if (kpi.id === "collection") {
      return { ...kpi, value: formatMoney(collectionToday, currencySymbol) };
    }
    if (kpi.id === "lab" && typeof pendingLabOrdersCount === "number") {
      return { ...kpi, value: String(pendingLabOrdersCount) };
    }
    if (kpi.id === "pharmacy" && typeof pendingPharmacyRxCount === "number") {
      return { ...kpi, value: String(pendingPharmacyRxCount) };
    }
    if (kpi.id === "lowStock" && typeof lowStockMedicinesCount === "number") {
      return { ...kpi, value: String(lowStockMedicinesCount) };
    }
    return kpi;
  });

  const collectionDays = COLLECTION_LAST_7_DAYS.map((d) =>
    d.day === "Today" ? { ...d, amount: collectionToday } : d
  );

  const doctorQueue: DoctorQueueSummaryRow[] = DOCTORS_MASTER.map((doc) => {
    const docEncs = encounters.filter((e) => e.doctorId === doc.id);
    return {
      id: doc.id,
      doctor: doc.name,
      department: doc.department,
      waiting: docEncs.filter((e) => e.status === "waiting").length,
      inConsultation: docEncs.filter((e) => e.status === "in-consultation").length,
      completed: docEncs.filter((e) => e.status === "completed").length,
    };
  });

  return {
    registrationsToday,
    activeEncountersCount: activeEncounters.length,
    waitingNow,
    receiptCountToday,
    kpis,
    collectionDays,
    maxCollection: Math.max(2, ...collectionDays.map((d) => d.amount)),
    doctorQueue,
  };
}
