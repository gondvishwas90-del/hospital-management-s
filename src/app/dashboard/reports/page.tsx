import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function ReportsPage() {
  return (
    <ModuleStubView
      navId="reports"
      summary="Operational, financial, clinical, inventory, and security audit reports."
      plannedFeatures={[
        "OPD & IPD occupancy reports",
        "Daily & 7-day collection reports",
        "Pharmacy stock & expiry reports",
        "Security & authentication audit log",
      ]}
    />
  );
}
