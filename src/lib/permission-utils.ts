import type { NavItemId, UserRole } from "@/types/hms.types";
import { canAccessNav } from "./route-permissions";

export function hasPermission(role: UserRole, navId: NavItemId): boolean {
  return canAccessNav(role, navId);
}
