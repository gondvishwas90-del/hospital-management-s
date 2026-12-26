import type {
  AppointmentRecord,
  AppointmentStatus,
  OpdEncounterRecord,
  PatientRecord,
} from "@/types/hms.types";
import type {
  PatientFilterPill,
  QueuePillFilter,
} from "../types/reception.types";

export function filterPatientsDirectory(params: {
  patients: PatientRecord[];
  appointments: AppointmentRecord[];
  searchQuery: string;
  filterPill: PatientFilterPill;
  sortBy: "recent" | "name" | "visits";
}) {
  const { patients, appointments, searchQuery, filterPill, sortBy } = params;
  const upcomingIds = new Set(
    appointments
      .filter((a) => a.status === "booked" || a.status === "confirmed")
      .map((a) => a.patientId)
  );
  const q = searchQuery.trim().toLowerCase();

  const filtered = patients.filter((p) => {
    if (filterPill === "new-today" && !p.registeredToday) return false;
    if (filterPill === "visited-week" && !p.visitedThisWeek) return false;
    if (filterPill === "with-dues" && p.balanceDue <= 0) return false;
    if (filterPill === "admitted" && !p.admitted) return false;
    if (filterPill === "upcoming-appt" && !upcomingIds.has(p.id)) return false;

    if (q) {
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.mobile.includes(q)
      );
    }
    return true;
  });

  if (sortBy === "name") {
    return [...filtered].sort((a, b) => a.fullName.localeCompare(b.fullName));
  }
  if (sortBy === "visits") {
    return [...filtered].sort((a, b) => b.visitsCount - a.visitsCount);
  }
  return filtered;
}

export function computePatientsSummary(patients: PatientRecord[]) {
  const duesPatients = patients.filter((p) => p.balanceDue > 0);
  return {
    total: patients.length,
    newToday: patients.filter((p) => p.registeredToday).length,
    visitedWeek: patients.filter((p) => p.visitedThisWeek).length,
    duesCount: duesPatients.length,
    totalDues: duesPatients.reduce((sum, p) => sum + p.balanceDue, 0),
    admittedCount: patients.filter((p) => p.admitted).length,
  };
}

export function filterOpdEncounters(params: {
  encounters: OpdEncounterRecord[];
  selectedDoctorId: string;
  statusPill: QueuePillFilter;
  searchQuery: string;
}) {
  const { encounters, selectedDoctorId, statusPill, searchQuery } = params;
  const q = searchQuery.trim().toLowerCase();
  return encounters.filter((e) => {
    if (selectedDoctorId !== "all" && e.doctorId !== selectedDoctorId) {
      return false;
    }
    if (statusPill === "active") {
      if (e.status !== "waiting" && e.status !== "in-consultation") return false;
    } else if (statusPill === "waiting" && e.status !== "waiting") {
      return false;
    } else if (statusPill === "in-consultation" && e.status !== "in-consultation") {
      return false;
    } else if (statusPill === "completed" && e.status !== "completed") {
      return false;
    } else if (statusPill === "cancelled" && e.status !== "cancelled") {
      return false;
    } else if (statusPill === "appointments" && e.source !== "appointment") {
      return false;
    }

    if (q) {
      return (
        e.patientName.toLowerCase().includes(q) ||
        e.uhid.toLowerCase().includes(q) ||
        e.mobile.includes(q) ||
        e.tokenNumber.toLowerCase().includes(q)
      );
    }
    return true;
  });
}

export function computeAppointmentCounts(dayAppointments: AppointmentRecord[]) {
  const byStatus = (s: AppointmentStatus) =>
    dayAppointments.filter((a) => a.status === s).length;
  return {
    today: dayAppointments.length,
    booked: byStatus("booked"),
    confirmed: byStatus("confirmed"),
    checkedIn: byStatus("checked-in"),
    waiting: byStatus("waiting"),
    inConsultation: byStatus("in-consultation"),
    completed: byStatus("completed"),
    cancelled: byStatus("cancelled"),
    noShow: byStatus("no-show"),
    followUps: dayAppointments.filter((a) => a.followUpDue).length,
  };
}
