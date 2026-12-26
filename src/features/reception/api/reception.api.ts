import { apiRequest } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  AppointmentRecord,
  OpdEncounterRecord,
  PatientRecord,
} from "@/types/hms.types";

export const receptionApi = {
  listPatients: () => apiRequest<PatientRecord[]>(API_ENDPOINTS.patients),
  listAppointments: () =>
    apiRequest<AppointmentRecord[]>(API_ENDPOINTS.appointments),
  listEncounters: () =>
    apiRequest<OpdEncounterRecord[]>(API_ENDPOINTS.encounters),
};
