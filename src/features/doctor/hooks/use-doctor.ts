"use client";

import { useHms } from "@/contexts/hms-context";

export function useDoctor() {
  const {
    config,
    patients,
    appointments,
    encounters,
    consultations,
    rxTemplates,
    labOrders,
    admissionRequests,
    wardPatients,
    updateEncounterStatus,
    saveConsultationDraft,
    completeConsultation,
    transferEncounterDoctor,
    saveRxTemplate,
    orderLabTest,
    cancelLabOrder,
    markWardPatientVisited,
    sendWardIndent,
    saveDischargeSummary,
  } = useHms();

  return {
    config,
    patients,
    appointments,
    encounters,
    consultations,
    rxTemplates,
    labOrders,
    admissionRequests,
    wardPatients,
    updateEncounterStatus,
    saveConsultationDraft,
    completeConsultation,
    transferEncounterDoctor,
    saveRxTemplate,
    orderLabTest,
    cancelLabOrder,
    markWardPatientVisited,
    sendWardIndent,
    saveDischargeSummary,
  };
}
