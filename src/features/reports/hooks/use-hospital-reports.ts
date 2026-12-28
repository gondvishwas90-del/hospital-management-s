"use client";

import { useHms } from "@/contexts/hms-context";

export function useHospitalReports() {
  const {
    config,
    patients,
    appointments,
    encounters,
    wardPatients,
    labOrders,
    pharmacyRxQueue,
    pharmacyInventory,
    bills,
    receipts,
    expenses,
    collectionToday,
    doctorsCatalog,
  } = useHms();

  return {
    config,
    patients,
    appointments,
    encounters,
    wardPatients,
    labOrders,
    pharmacyRxQueue,
    pharmacyInventory,
    bills,
    receipts,
    expenses,
    collectionToday,
    doctorsCatalog,
  };
}
