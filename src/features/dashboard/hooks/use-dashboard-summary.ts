"use client";

import { useMemo } from "react";
import { useHms } from "@/contexts/hms-context";
import { computeDashboardSummary } from "../services/dashboard.service";

export function useDashboardSummary() {
  const {
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    patients,
    encounters,
    collectionToday,
    receiptCountToday,
  } = useHms();

  const summary = useMemo(
    () =>
      computeDashboardSummary({
        patients,
        encounters,
        collectionToday,
        receiptCountToday,
      }),
    [collectionToday, encounters, patients, receiptCountToday]
  );

  return {
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    ...summary,
  };
}
