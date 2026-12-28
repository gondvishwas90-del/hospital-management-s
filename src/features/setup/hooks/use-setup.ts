"use client";

import { useHms } from "@/contexts/hms-context";

export function useSetup() {
  const {
    config,
    updateConfig,
    locale,
    setLocale,
    theme,
    setTheme,
    accent,
    setAccent,
    departments,
    doctorsCatalog,
    staffUsers,
    rxTemplates,
    labCatalog,
    pharmacyInventory,
    suppliers,
    wardPatients,
    addDepartment,
    toggleDepartmentActive,
    addDoctorProfile,
    addStaffUser,
    toggleStaffUserActive,
    addLabCatalogTest,
  } = useHms();

  return {
    config,
    updateConfig,
    locale,
    setLocale,
    theme,
    setTheme,
    accent,
    setAccent,
    departments,
    doctorsCatalog,
    staffUsers,
    rxTemplates,
    labCatalog,
    pharmacyInventory,
    suppliers,
    wardPatients,
    addDepartment,
    toggleDepartmentActive,
    addDoctorProfile,
    addStaffUser,
    toggleStaffUserActive,
    addLabCatalogTest,
  };
}
