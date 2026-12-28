"use client";

import React, { createContext, useContext, useState } from "react";
import { useHms } from "@/contexts/hms-context";
import type { BillingPaymentMode } from "@/types/hms.types";
import {
  INITIAL_LAB_QC_ITEMS,
  INITIAL_LAB_SETTINGS,
  LAB_PACKAGES,
} from "../services/laboratory.service";
import type {
  LabHomeVisitRecord,
  LabQcItem,
  LabSettingsConfig,
} from "../types/laboratory.types";

function useLaboratoryWorkspaceState() {
  const hms = useHms();
  const [qcItems, setQcItems] = useState<LabQcItem[]>(INITIAL_LAB_QC_ITEMS);
  const [homeVisits, setHomeVisits] = useState<LabHomeVisitRecord[]>([]);
  const [rejectedOrderIds, setRejectedOrderIds] = useState<
    Array<{ orderNumber: string; patientName: string; testName: string; reason: string }>
  >([]);
  const [deliveredIds, setDeliveredIds] = useState<string[]>([]);
  const [labSettings, setLabSettings] =
    useState<LabSettingsConfig>(INITIAL_LAB_SETTINGS);

  const runQcCheck = (qcId: string) => {
    setQcItems((prev) =>
      prev.map((q) => (q.id === qcId ? { ...q, status: "Passed today" } : q))
    );
  };

  const rejectLabSample = (orderId: string, reason = "Hemolyzed / insufficient sample") => {
    const target = hms.labOrders.find((o) => o.id === orderId);
    if (!target) return;
    setRejectedOrderIds((prev) => [
      {
        orderNumber: target.orderNumber,
        patientName: target.patientName,
        testName: target.testName,
        reason,
      },
      ...prev,
    ]);
    hms.cancelLabOrder(orderId);
  };

  const bookHomeVisit = (input: {
    patientName: string;
    mobile: string;
    address: string;
    tests: string;
    slot: string;
  }) => {
    setHomeVisits((prev) => [
      {
        id: `hv-${Date.now()}`,
        patientName: input.patientName,
        mobile: input.mobile,
        address: input.address,
        tests: input.tests,
        slot: input.slot,
        phlebotomist: "Rohan Kale",
        status: "Booked",
      },
      ...prev,
    ]);
  };

  const updateHomeVisitStatus = (
    visitId: string,
    status: LabHomeVisitRecord["status"]
  ) => {
    setHomeVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, status } : v))
    );
  };

  const markReportDelivered = (orderId: string) => {
    setDeliveredIds((prev) =>
      prev.includes(orderId) ? prev : [...prev, orderId]
    );
  };

  const createLabBillAndOrders = (input: {
    patientId: string;
    doctorId: string;
    testIds: string[];
    packageId?: string;
    discount: number;
    paymentMode: BillingPaymentMode;
    amountPaid: number;
  }) => {
    const patient = hms.patients.find((p) => p.id === input.patientId);
    const doctor = hms.doctorsCatalog.find((d) => d.id === input.doctorId);
    if (!patient) return null;

    const pkg = LAB_PACKAGES.find((p) => p.id === input.packageId);
    const tests = hms.labCatalog.filter((t) => input.testIds.includes(t.id));

    for (const test of tests) {
      hms.orderLabTest({
        patientId: patient.id,
        doctorId: doctor?.id ?? hms.doctorsCatalog[0]?.id ?? "dr-1",
        testId: test.id,
        testName: test.name,
        urgency: "Routine",
      });
    }

    const items = pkg
      ? [
          {
            id: `lab-pkg-${Date.now()}`,
            serviceId: pkg.id,
            serviceName: pkg.name,
            category: "Lab" as const,
            qty: 1,
            rate: pkg.price,
            discount: 0,
            gstPercent: 0,
          },
        ]
      : tests.map((t, idx) => ({
          id: `lab-it-${Date.now()}-${idx}`,
          serviceId: t.id,
          serviceName: t.name,
          category: "Lab" as const,
          qty: 1,
          rate: t.price,
          discount: 0,
          gstPercent: 0,
        }));

    const subTotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
    const netPayable = Math.max(0, subTotal - input.discount);

    return hms.saveBillOrDraft({
      patientId: patient.id,
      encounterLabel: `${doctor?.name ?? "Lab counter"} · Lab`,
      items,
      subTotal,
      discountValue: input.discount,
      discountUnit: "flat",
      discountAmount: input.discount,
      netPayable,
      amountReceived: input.amountPaid,
      paymentMode: input.paymentMode,
      isDraft: false,
    });
  };

  return {
    ...hms,
    qcItems,
    homeVisits,
    rejectedOrderIds,
    deliveredIds,
    labSettings,
    setLabSettings,
    runQcCheck,
    rejectLabSample,
    bookHomeVisit,
    updateHomeVisitStatus,
    markReportDelivered,
    createLabBillAndOrders,
  };
}

type LaboratoryWorkspaceContextValue = ReturnType<
  typeof useLaboratoryWorkspaceState
>;

const LaboratoryWorkspaceContext =
  createContext<LaboratoryWorkspaceContextValue | null>(null);

export function LaboratoryWorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useLaboratoryWorkspaceState();
  return React.createElement(
    LaboratoryWorkspaceContext.Provider,
    { value },
    children
  );
}

export function useLaboratory(): LaboratoryWorkspaceContextValue {
  const ctx = useContext(LaboratoryWorkspaceContext);
  const fallback = useLaboratoryWorkspaceState();
  return ctx ?? fallback;
}
