import { ModuleStubView } from "@/components/hms/ModuleStubView";

export default function BillingPage() {
  return (
    <ModuleStubView
      navId="billing"
      summary="OPD/IPD/Lab/Pharmacy billing, multi-mode payment receipts (₹), and daily collection tracking."
      plannedFeatures={[
        "Generate OPD, IPD, Lab & Pharmacy bills",
        "Multi-mode payment receipts (Cash, UPI, Card)",
        "Today's collection & 7-day revenue tracking",
        "Pending dues & refunds",
      ]}
    />
  );
}
