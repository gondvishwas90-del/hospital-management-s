import type { NavItemId, UserRole } from "@/types/hms.types";

export const ROUTE_PERMISSIONS: Record<NavItemId, UserRole[]> = {
  dashboard: ["Super Admin", "Doctor", "Reception", "Nurse", "Lab", "Pharmacist"],
  reception: ["Super Admin", "Reception"],
  doctor: ["Super Admin", "Doctor"],
  ipd: ["Super Admin", "Doctor", "Nurse"],
  billing: ["Super Admin", "Reception"],
  pharmacy: ["Super Admin", "Pharmacist"],
  laboratory: ["Super Admin", "Lab", "Doctor"],
  reports: ["Super Admin"],
  setup: ["Super Admin"],
  settings: ["Super Admin", "Doctor", "Reception", "Nurse", "Lab", "Pharmacist"],
};

export function canAccessNav(role: UserRole, navId: NavItemId): boolean {
  return ROUTE_PERMISSIONS[navId]?.includes(role) ?? false;
}
