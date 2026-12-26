import type { EncounterStatus } from "@/types/hms.types";

export function getEncounterStatusTone(
  status: EncounterStatus
): "amber" | "blue" | "green" | "red" {
  switch (status) {
    case "waiting":
      return "amber";
    case "in-consultation":
      return "blue";
    case "completed":
      return "green";
    case "cancelled":
      return "red";
  }
}

export function toggleComplaintChip(current: string, chip: string): string {
  const parts = current
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.includes(chip)) {
    return parts.filter((c) => c !== chip).join(", ");
  }
  return [...parts, chip].join(", ");
}
