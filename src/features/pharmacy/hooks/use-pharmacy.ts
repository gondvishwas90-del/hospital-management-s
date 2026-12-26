"use client";

import { useHms } from "@/contexts/hms-context";

export function usePharmacy() {
  const {
    config,
    patients,
    bills,
    wardPatients,
    pharmacyInventory,
    pharmacyRxQueue,
    pharmacyReturns,
    dispensePrescription,
    issueWardIndentFromPharmacy,
    cancelWardIndent,
    addMedicineBatch,
    adjustMedicineStock,
    saveBillOrDraft,
    recordPharmacyReturn,
  } = useHms();

  return {
    config,
    patients,
    bills,
    wardPatients,
    pharmacyInventory,
    pharmacyRxQueue,
    pharmacyReturns,
    dispensePrescription,
    issueWardIndentFromPharmacy,
    cancelWardIndent,
    addMedicineBatch,
    adjustMedicineStock,
    saveBillOrDraft,
    recordPharmacyReturn,
  };
}
