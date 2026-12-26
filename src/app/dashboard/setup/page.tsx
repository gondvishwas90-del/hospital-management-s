import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function SetupPage() {
  return (
    <ModuleStubView
      navId="setup"
      summary="Hospital master configuration (12/12 setup checklist items): departments, doctors, wards, tariffs, catalogs, and roles."
      plannedFeatures={[
        "Hospital profile & UHID configuration",
        "6 departments & 7 doctors master",
        "4 IPD wards & 25 beds setup",
        "Staff roles, bilingual labels (EN / मराठी), and audit rules",
      ]}
    />
  );
}
