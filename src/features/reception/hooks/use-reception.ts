"use client";

import { useHms } from "@/contexts/hms-context";

export function useReception() {
  const {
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
