import type { LabOrderRecord, LabTestParameterDef } from "@/types/hms.types";

export function evaluateLabFlag(
  rawValue: string,
  param: LabTestParameterDef
): "Normal" | "Low" | "High" | "Critical" {
  const num = Number.parseFloat(rawValue);
  if (Number.isNaN(num)) {
    const low = rawValue.trim().toLowerCase();
    if (low === "reactive" || low === "positive") return "Critical";
    return "Normal";
  }
  if (
    (typeof param.minCritical === "number" && num < param.minCritical) ||
    (typeof param.maxCritical === "number" && num > param.maxCritical)
  ) {
    return "Critical";
  }
  if (typeof param.minNormal === "number" && num < param.minNormal) return "Low";
  if (typeof param.maxNormal === "number" && num > param.maxNormal) return "High";
  return "Normal";
}

export function computeLabQueueCounts(orders: LabOrderRecord[]) {
  const samples = orders.filter((o) => o.status === "Ordered");
  const entry = orders.filter((o) => o.status === "Sample Received");
  const verification = orders.filter((o) => o.status === "Result Entered");
  const critical = orders.filter(
    (o) => o.hasCritical && !o.criticalInformedAt
  );
  const verified = orders.filter((o) => o.status === "Verified");
  return {
    samplesCount: samples.length,
    entryCount: entry.length,
    verificationCount: verification.length,
    criticalCount: critical.length,
    verifiedCount: verified.length,
    pendingTotal: samples.length + entry.length + verification.length,
  };
}
