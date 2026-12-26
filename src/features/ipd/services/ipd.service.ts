import { IPD_WARD_DEFINITIONS } from "@/lib/data/hms-seed";
import type { IpdChargeCategory, WardIndentRecord, WardPatientRecord } from "@/types/hms.types";

export interface WardBedOccupancySummary {
  wardId: string;
  name: string;
  type: string;
  floor: string;
  dailyRate: number;
  totalBeds: number;
  occupiedCount: number;
  freeCount: number;
  beds: Array<{
    bed: string;
    occupant: WardPatientRecord | null;
  }>;
}

export function computeWardOccupancy(
  wardPatients: WardPatientRecord[]
): {
  wards: WardBedOccupancySummary[];
  totalBeds: number;
  occupiedBeds: number;
  freeBeds: number;
  occupancyPercent: number;
} {
  const activePatients = wardPatients.filter((w) => w.status === "Active");
  const wards = IPD_WARD_DEFINITIONS.map((def) => {
    const beds = def.beds.map((bed) => ({
      bed,
      occupant:
        activePatients.find((w) => w.ward === def.name && w.bed === bed) ?? null,
    }));
    const occupiedCount = beds.filter((b) => b.occupant !== null).length;
    return {
      wardId: def.id,
      name: def.name,
      type: def.type,
      floor: def.floor,
      dailyRate: def.dailyRate,
      totalBeds: def.beds.length,
      occupiedCount,
      freeCount: def.beds.length - occupiedCount,
      beds,
    };
  });

  const totalBeds = wards.reduce((s, w) => s + w.totalBeds, 0);
  const occupiedBeds = wards.reduce((s, w) => s + w.occupiedCount, 0);
  const freeBeds = totalBeds - occupiedBeds;
  const occupancyPercent =
    totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  return { wards, totalBeds, occupiedBeds, freeBeds, occupancyPercent };
}

export function computeIpdFinancials(wp: WardPatientRecord) {
  const grossCharges = wp.charges.reduce(
    (sum, c) => sum + Math.max(0, c.qty * c.rate - c.discount),
    0
  );
  const discount = wp.finalBillDiscount ?? 0;
  const netCharges = Math.max(0, grossCharges - discount);
  const balance = Math.max(0, netCharges - wp.advancePaid);

  const byCategory: Record<IpdChargeCategory, number> = {
    "Room / bed": 0,
    Consultation: 0,
    Nursing: 0,
    Medicines: 0,
    Investigation: 0,
    Other: 0,
  };
  for (const ch of wp.charges) {
    byCategory[ch.category] += Math.max(0, ch.qty * ch.rate - ch.discount);
  }

  return { grossCharges, discount, netCharges, balance, byCategory };
}

export function filterWardPatientsSearch(
  list: WardPatientRecord[],
  query: string
): WardPatientRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (w) =>
      w.patientName.toLowerCase().includes(q) ||
      w.uhid.toLowerCase().includes(q) ||
      w.mobile.includes(q) ||
      w.ipdNumber.toLowerCase().includes(q) ||
      w.bed.toLowerCase().includes(q) ||
      w.doctorName.toLowerCase().includes(q) ||
      w.ward.toLowerCase().includes(q)
  );
}

export function collectAllWardIndents(
  wardPatients: WardPatientRecord[]
): Array<WardIndentRecord & { ownerWardPatientId: string }> {
  const items: Array<WardIndentRecord & { ownerWardPatientId: string }> = [];
  for (const wp of wardPatients) {
    for (const ind of wp.medicinesLast24h) {
      items.push({
        ...ind,
        ownerWardPatientId: wp.id,
        patientName: ind.patientName ?? wp.patientName,
        ward: ind.ward ?? wp.ward,
        bed: ind.bed ?? wp.bed,
      });
    }
  }
  return items;
}
