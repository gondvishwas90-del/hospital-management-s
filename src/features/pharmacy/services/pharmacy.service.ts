import type { PharmacyBatchItem, PharmacyMedicineItem } from "@/types/hms.types";

export function isBatchExpiredOrNear(expiryYm: string): "expired" | "near" | "ok" {
  // Reference date Dec 2026
  if (expiryYm <= "2026-12") return "expired";
  if (expiryYm <= "2027-03") return "near";
  return "ok";
}

export function computePharmacyKpis(inventory: PharmacyMedicineItem[]) {
  const lowStock = inventory.filter((m) => m.stock <= m.reorderLevel);
  const outOfStock = inventory.filter((m) => m.stock === 0);
  const allBatches: Array<PharmacyBatchItem & { medicineName: string; generic: string }> = [];
  for (const med of inventory) {
    for (const b of med.batches) {
      allBatches.push({
        ...b,
        medicineName: med.name,
        generic: med.generic,
      });
    }
  }
  const nearOrExpired = allBatches.filter(
    (b) => isBatchExpiredOrNear(b.expiryDate) !== "ok"
  );
  const totalValuation = inventory.reduce(
    (s, m) => s + m.stock * m.purchaseRate,
    0
  );

  return {
    totalMedicines: inventory.length,
    lowStockCount: lowStock.length,
    outOfStockCount: outOfStock.length,
    nearOrExpiredCount: nearOrExpired.length,
    totalValuation: Math.round(totalValuation * 100) / 100,
    allBatches,
    nearOrExpired,
  };
}
