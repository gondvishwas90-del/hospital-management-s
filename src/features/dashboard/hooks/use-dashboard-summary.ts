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
    collectionToday,
    receiptCountToday,
  } = useHms();

  const pendingPharmacyRxCount = pharmacyRxQueue.filter(
    (r) => r.status === "Pending" || r.status === "Partial"
  ).length;
  const lowStockMedicinesCount = pharmacyInventory.filter(
    (m) => m.stock <= m.reorderLevel
  ).length;

  const summary = useMemo(
    () =>
      computeDashboardSummary({
        patients,
        encounters,
        pendingPharmacyRxCount,
        lowStockMedicinesCount,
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
