"use client";

import { useMemo } from "react";
import { useHms } from "@/contexts/hms-context";
import { computeDashboardSummary } from "../services/dashboard.service";

export function useDashboardSummary() {
  const {
    config,
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    patients,
    encounters,
    pharmacyRxQueue,
    pharmacyInventory,
    labOrders,
    collectionToday,
    receiptCountToday,
  } = useHms();

  const pendingPharmacyRxCount = pharmacyRxQueue.filter(
    (r) => r.status === "Pending" || r.status === "Partial"
  ).length;
  const lowStockMedicinesCount = pharmacyInventory.filter(
    (m) => m.stock <= m.reorderLevel
  ).length;
  const pendingLabOrdersCount = labOrders.filter(
    (o) => o.status !== "Verified"
  ).length;

  const summary = useMemo(
    () =>
      computeDashboardSummary({
        patients,
        encounters,
        pendingPharmacyRxCount,
        lowStockMedicinesCount,
        pendingLabOrdersCount,
        collectionToday,
        receiptCountToday,
        currencySymbol: config.currencySymbol,
      }),
    [
      collectionToday,
      config.currencySymbol,
      encounters,
      lowStockMedicinesCount,
      patients,
      pendingLabOrdersCount,
      pendingPharmacyRxCount,
      receiptCountToday,
    ]
  );

  return {
    config,
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    ...summary,
  };
}
