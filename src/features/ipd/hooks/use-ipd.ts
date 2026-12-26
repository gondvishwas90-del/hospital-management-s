"use client";

import { useHms } from "@/contexts/hms-context";

export function useIpd() {
  const {
    config,
    patients,
    admissionRequests,
    wardPatients,
    nurses,
    admitIpdPatient,
    transferIpdBed,
    collectIpdPayment,
    addIpdCharge,
    addIpdNote,
    recordWardVitalsAndVisit,
    directIssueIpdMedicine,
    cancelIpdTreatment,
    sendWardIndent,
    cancelWardIndent,
    saveDischargeSummary,
    finalizeIpdDischarge,
    updateNurseShift,
    copyPreviousWeekRoster,
    assignNurseToPatient,
    autoAssignNurses,
    markWardPatientVisited,
  } = useHms();

  return {
    config,
    patients,
    admissionRequests,
    wardPatients,
    nurses,
    admitIpdPatient,
    transferIpdBed,
    collectIpdPayment,
    addIpdCharge,
    addIpdNote,
    recordWardVitalsAndVisit,
    directIssueIpdMedicine,
    cancelIpdTreatment,
    sendWardIndent,
    cancelWardIndent,
    saveDischargeSummary,
    finalizeIpdDischarge,
    updateNurseShift,
    copyPreviousWeekRoster,
    assignNurseToPatient,
    autoAssignNurses,
    markWardPatientVisited,
  };
}
