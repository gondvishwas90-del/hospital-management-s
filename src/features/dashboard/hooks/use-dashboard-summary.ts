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
        currencySymbol: config.currencySymbol,
      }),
    [collectionToday, config.currencySymbol, encounters, patients, receiptCountToday]
  );

  return {
    config,
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    ...summary,
  };
}
