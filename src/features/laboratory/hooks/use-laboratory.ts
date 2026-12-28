"use client";

import { useHms } from "@/contexts/hms-context";

export function useLaboratory() {
  const {
    config,
    patients,
    labOrders,
    labCatalog,
    doctorsCatalog,
    orderLabTest,
    cancelLabOrder,
    receiveLabSample,
    enterLabResult,
    verifyLabOrder,
    logCriticalLabCall,
    addLabCatalogTest,
  } = useHms();

  return {
    config,
    patients,
    labOrders,
    labCatalog,
    doctorsCatalog,
    orderLabTest,
    cancelLabOrder,
    receiveLabSample,
    enterLabResult,
    verifyLabOrder,
    logCriticalLabCall,
    addLabCatalogTest,
  };
}
