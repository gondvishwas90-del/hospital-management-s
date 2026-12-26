export type ReceptionTabId = "desk" | "appointments" | "queue" | "patients";

export type QueuePillFilter =
  | "active"
  | "waiting"
  | "in-consultation"
  | "completed"
  | "cancelled"
  | "appointments"
  | "all";

export type PatientFilterPill =
  | "all"
  | "new-today"
  | "visited-week"
  | "with-dues"
  | "admitted"
  | "upcoming-appt";
