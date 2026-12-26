import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function PharmacyPage() {
  return (
    <ModuleStubView
      navId="pharmacy"
      summary="Prescription dispensing queue and medicine inventory management with reorder-level alerts."
      plannedFeatures={[
        "Pending pharmacy Rx queue (7 to be dispensed)",
        "Batch dispensing & stock deduction",
        "Low-stock alerts (Amlong 5, Dolo 650, Augmentin 625, etc.)",
        "Purchase & reorder threshold management",
      ]}
    />
  );
}
