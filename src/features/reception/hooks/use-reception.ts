"use client";

import { useHms } from "@/contexts/hms-context";

export function useReception() {
  const {
    config,
    patients,
    appointments,
    encounters,
    collectionToday,
    registerPatient,
    createOpdVisit,
    bookAppointment,
    updateAppointmentStatus,
    updateEncounterStatus,
    collectEncounterPayment,
  } = useHms();

  return {
    config,
    patients,
    appointments,
    encounters,
    collectionToday,
    registerPatient,
    createOpdVisit,
    bookAppointment,
    updateAppointmentStatus,
    updateEncounterStatus,
    collectEncounterPayment,
  };
}
