import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function LaboratoryPage() {
  return (
    <ModuleStubView
      navId="laboratory"
      summary="Lab order intake, sample receiving, result entry, critical value approvals, and report verification."
      plannedFeatures={[
        "Samples to receive (3)",
        "Pending lab orders & result entry (19)",
        "Critical lab results approval & doctor notification",
        "Verified lab report publishing",
      ]}
    />
  );
}
