import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function IpdPage() {
  return (
    <ModuleStubView
      navId="ipd"
      summary="In-patient ward & bed management across General Ward, Semi-Private Ward, Private Rooms, and ICU."
      plannedFeatures={[
        "IPD admission requests & bed allocation (25 beds)",
        "Bed status tracking: Occupied, Available, Maintenance",
        "Nurse assignment & vitals due tracking",
        "Doctor rounds & discharge workflow",
      ]}
    />
  );
}
