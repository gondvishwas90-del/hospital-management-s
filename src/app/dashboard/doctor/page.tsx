import { ModuleStubView } from "@/app/dashboard/_components/module-stub-view";

export default function DoctorPage() {
  return (
    <ModuleStubView
      navId="doctor"
      summary="Doctor OPD consultation workbench, clinical notes, e-prescriptions, lab test orders, and IPD admission requests."
      plannedFeatures={[
        "Waiting / In consultation / Completed OPD queue",
        "Clinical notes & vitals review",
        "Pharmacy Rx ordering",
        "Laboratory test ordering & IPD admission requests",
      ]}
    />
  );
}
