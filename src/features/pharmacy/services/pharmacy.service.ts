import type {
  PatientBillRecord,
  PharmacyBatchItem,
  PharmacyMedicineItem,
  PharmacyRxQueueItem,
  PharmacyStore,
  WardPatientRecord,
} from "@/types/hms.types";
import { collectAllWardIndents } from "@/features/ipd/services/ipd.service";
import type {
  PharmacyCounterSettings,
  PharmacyPurchaseInvoice,
  PharmacyReportTile,
  PharmacySetupTile,
  PharmacyShortBookItem,
  PharmacyStockMovement,
  PharmacyStockTransfer,
  PharmacySupplier,
} from "../types/pharmacy.types";

export const PHARMACY_STORES_LIST: PharmacyStore[] = [
  "Main Pharmacy",
  "Main Store",
  "OT Store",
  "ICU",
  "Laboratory",
  "Ward Sub-Store",
];

export function isBatchExpiredOrNear(expiryYm: string): "expired" | "near" | "ok" {
  if (expiryYm <= "2026-12") return "expired";
  if (expiryYm <= "2027-03") return "near";
  return "ok";
}

export function computePharmacyKpis(
  inventory: PharmacyMedicineItem[],
  storeFilter?: PharmacyStore | "All"
) {
  const scopedBatches: Array<PharmacyBatchItem & { medicineName: string; generic: string }> = [];
  let totalValuation = 0;

  const lowStock = inventory.filter((m) => m.stock <= m.reorderLevel);
  const outOfStock = inventory.filter((m) => m.stock === 0);

  for (const med of inventory) {
    for (const b of med.batches) {
      if (storeFilter && storeFilter !== "All" && b.store !== storeFilter) continue;
      scopedBatches.push({
        ...b,
        medicineName: med.name,
        generic: med.generic,
      });
      totalValuation += b.qtyAvailable * b.purchaseRate;
    }
  }

  const expiredBatches = scopedBatches.filter(
    (b) => isBatchExpiredOrNear(b.expiryDate) === "expired"
  );
  const nearExpiryBatches = scopedBatches.filter(
    (b) => isBatchExpiredOrNear(b.expiryDate) === "near"
  );
  const nearOrExpired = scopedBatches.filter(
    (b) => isBatchExpiredOrNear(b.expiryDate) !== "ok"
  );

  return {
    totalMedicines: inventory.length,
    lowStockCount: lowStock.length,
    lowStock,
    outOfStockCount: outOfStock.length,
    expiredCount: expiredBatches.length,
    expiredBatches,
    nearExpiryCount: nearExpiryBatches.length,
    nearExpiryBatches,
    nearOrExpiredCount: nearOrExpired.length,
    nearOrExpired,
    totalValuation: Math.round(totalValuation * 100) / 100,
    allBatches: scopedBatches,
  };
}

export function computePharmacyDashboardSummary(params: {
  todayIso: string;
  bills: PatientBillRecord[];
  rxQueue: PharmacyRxQueueItem[];
  wardPatients: WardPatientRecord[];
  inventory: PharmacyMedicineItem[];
  suppliers: PharmacySupplier[];
  heldCount: number;
  shortBookCount: number;
  pendingPoCount: number;
  storeFilter?: PharmacyStore | "All";
}) {
  const pharmacyBills = params.bills.filter(
    (b) =>
      b.status !== "Draft" &&
      b.items.some((it) => it.category === "Pharmacy")
  );
  const billsToday = pharmacyBills.filter((b) => b.date === params.todayIso);
  const salesToday = billsToday.reduce((sum, b) => sum + b.netPayable, 0);
  const marginToday = Math.round(salesToday * 0.22 * 100) / 100;
  const rxWaiting = params.rxQueue.filter(
    (r) => r.status === "Pending" || r.status === "Partial"
  );
  const allIndents = collectAllWardIndents(params.wardPatients);
  const indentsWaiting = allIndents.filter(
    (i) => i.status !== "Issued" && i.status !== "Cancelled"
  );
  const stockKpis = computePharmacyKpis(params.inventory, params.storeFilter);
  const totalSupplierDues = params.suppliers.reduce((s, x) => s + x.dues, 0);
  const overdueSupplierDues = params.suppliers.reduce((s, x) => s + x.overdue, 0);

  return {
    salesToday: Math.round(salesToday * 100) / 100,
    billsTodayCount: billsToday.length,
    rxWaiting,
    rxWaitingCount: rxWaiting.length,
    heldCount: params.heldCount,
    indentsWaiting,
    indentsWaitingCount: indentsWaiting.length,
    marginToday,
    shortBookCount: params.shortBookCount,
    pendingPoCount: params.pendingPoCount,
    totalSupplierDues,
    overdueSupplierDues,
    pharmacyBills,
    ...stockKpis,
  };
}

export const INITIAL_PHARMACY_SUPPLIERS: PharmacySupplier[] = [
  {
    id: "sup-1",
    name: "MedLife Distributors",
    gstin: "27AABCM4821L1Z5",
    mobile: "9820144110",
    creditDays: 30,
    dues: 48200,
    overdue: 0,
  },
  {
    id: "sup-2",
    name: "Apex Pharma Agencies",
    gstin: "27AADCA9120M1Z9",
    mobile: "9820911220",
    creditDays: 21,
    dues: 31450,
    overdue: 0,
  },
  {
    id: "sup-3",
    name: "Sane Surgical & Consumables",
    gstin: "27AAECS5022H1Z2",
    mobile: "9819200441",
    creditDays: 15,
    dues: 12800,
    overdue: 0,
  },
];

export const INITIAL_PURCHASE_INVOICES: PharmacyPurchaseInvoice[] = [
  {
    id: "pu-1",
    purchaseNo: "PU2026-00001",
    date: "2026-12-04",
    supplierId: "sup-1",
    supplierName: "MedLife Distributors",
    invoiceNo: "MLD/26-27/1148",
    store: "Main Pharmacy",
    itemsCount: 6,
    taxableAmount: 43035.71,
    gstAmount: 5164.29,
    netAmount: 48200,
    paymentMode: "Credit",
  },
  {
    id: "pu-2",
    purchaseNo: "PU2026-00002",
    date: "2026-12-10",
    supplierId: "sup-2",
    supplierName: "Apex Pharma Agencies",
    invoiceNo: "APA-99812",
    store: "Main Pharmacy",
    itemsCount: 4,
    taxableAmount: 28080.36,
    gstAmount: 3369.64,
    netAmount: 31450,
    paymentMode: "Credit",
  },
  {
    id: "pu-3",
    purchaseNo: "PU2026-00003",
    date: "2026-12-18",
    supplierId: "sup-3",
    supplierName: "Sane Surgical & Consumables",
    invoiceNo: "SSC-402",
    store: "OT Store",
    itemsCount: 3,
    taxableAmount: 11428.57,
    gstAmount: 1371.43,
    netAmount: 12800,
    paymentMode: "Credit",
  },
];

export function buildInitialShortBook(
  inventory: PharmacyMedicineItem[]
): PharmacyShortBookItem[] {
  return inventory
    .filter((m) => m.stock <= m.reorderLevel)
    .map((m, idx) => ({
      id: `sb-${m.id}`,
      medicineId: m.id,
      name: m.name,
      generic: m.generic,
      rack: idx % 2 === 0 ? "Rack A2" : "Rack B1",
      unit: m.form || "Strip",
      stock: m.stock,
      reorderLevel: m.reorderLevel,
      source: "Reorder",
      sold30d: Math.max(0, 6 - (idx % 5)),
      onOrder: 0,
      orderQty: Math.max(10, m.reorderLevel - m.stock + 5),
      supplierName: idx % 2 === 0 ? "MedLife Distributors" : "Apex Pharma Agencies",
      lastRate: m.purchaseRate,
      selected: true,
    }));
}

export const INITIAL_STOCK_MOVEMENTS: PharmacyStockMovement[] = [
  {
    id: "mv-1",
    date: "2026-12-05",
    productName: "Dolo 650",
    batchNo: "D650-A12",
    store: "Main Pharmacy",
    type: "Sale",
    inQty: 0,
    outQty: 2,
    batchBalance: 38,
    by: "System Administrator",
    reasonRef: "PH2026-00008 · Walk-in customer",
  },
  {
    id: "mv-2",
    date: "2026-12-05",
    productName: "Benadryl Syrup",
    batchNo: "BEN-19",
    store: "Main Pharmacy",
    type: "Sale",
    inQty: 0,
    outQty: 1,
    batchBalance: 5,
    by: "System Administrator",
    reasonRef: "PH2026-00008 · Walk-in customer",
  },
  {
    id: "mv-3",
    date: "2026-12-04",
    productName: "Electral ORS",
    batchNo: "EL-23",
    store: "Main Pharmacy",
    type: "Purchase",
    inQty: 50,
    outQty: 0,
    batchBalance: 50,
    by: "System Administrator",
    reasonRef: "PU2026-00001 · MedLife Distributors",
  },
];

export const INITIAL_STOCK_TRANSFERS: PharmacyStockTransfer[] = [
  {
    id: "st-1",
    transferNo: "ST2026-00001",
    date: "2026-11-10",
    fromStore: "Main Store",
    toStore: "Main Pharmacy",
    itemsSummary: "Gauze roll (GEN) × 10",
    note: "Weekly shelf replenishment",
    by: "System Administrator",
  },
];

export const INITIAL_COUNTER_SETTINGS: PharmacyCounterSettings = {
  maxDiscountPercent: 15,
  nearExpiryDays: 90,
  paperSize: "A5",
  autoRoundOff: true,
  printAfterSave: true,
};

export const PHARMACY_REPORT_CATALOG: PharmacyReportTile[] = [
  {
    id: "dashboard",
    section: "Summary",
    title: "Dashboard",
    description: "Today in numbers: sales, margin, what waits, low stock and expiry.",
  },
  {
    id: "sales-register",
    section: "Sales & Purchase",
    title: "Sales register",
    description: "Every bill with taxable value, GST, discount, net, paid and due.",
  },
  {
    id: "sale-return-register",
    section: "Sales & Purchase",
    title: "Sale return register",
    description: "Credit notes: what came back, against which bill, and why.",
  },
  {
    id: "purchase-return-register",
    section: "Sales & Purchase",
    title: "Purchase return register",
    description: "Debit notes: goods sent back to suppliers.",
  },
  {
    id: "pharmacy-sales-register",
    section: "Pharmacy & Stock",
    title: "Pharmacy sales register",
    description: "Pharmacy bills: customer, doctor, store, MRP, discount, returns, net, paid, due and mode.",
  },
  {
    id: "item-wise-margin",
    section: "Pharmacy & Stock",
    title: "Item-wise margin",
    description: "Packs sold, sales without GST, cost of the batches sold and margin per product.",
  },
  {
    id: "bill-wise-margin",
    section: "Pharmacy & Stock",
    title: "Bill-wise margin",
    description: "Sales without GST, cost and margin of every pharmacy bill.",
  },
  {
    id: "medicine-wise-sales",
    section: "Pharmacy & Stock",
    title: "Medicine-wise sales",
    description: "Units and value sold per medicine (returns deducted).",
  },
  {
    id: "stock-valuation",
    section: "Pharmacy & Stock",
    title: "Stock valuation",
    description: "Stock per product and store: packs, loose units, value at cost and at MRP.",
  },
  {
    id: "near-expiry-expired",
    section: "Pharmacy & Stock",
    title: "Near-expiry & expired stock",
    description: "Batches expired or expiring within the near-expiry days set at the counter.",
  },
  {
    id: "low-stock-reorder",
    section: "Pharmacy & Stock",
    title: "Low stock / reorder list",
    description: "Medicines at or below their reorder level.",
  },
  {
    id: "purchase-register",
    section: "Pharmacy & Stock",
    title: "Purchase register",
    description: "Supplier invoices with PO, store, taxable value, GST, net and payment mode.",
  },
  {
    id: "supplier-wise-purchases",
    section: "Pharmacy & Stock",
    title: "Supplier-wise purchases",
    description: "Invoices and value per supplier, and what is still payable.",
  },
  {
    id: "stock-movement",
    section: "Pharmacy & Stock",
    title: "Stock movement",
    description: "Every purchase, sale, return, IPD issue and adjustment.",
  },
];

export const PHARMACY_SETUP_TILES: PharmacySetupTile[] = [
  {
    id: "products",
    section: "Catalogue",
    title: "Products",
    description: "Medicines and other products: rates, GST, pack, rack and reorder level.",
  },
  {
    id: "categories",
    section: "Catalogue",
    title: "Product categories",
    description: "Categories that group products on reports.",
  },
  {
    id: "groups",
    section: "Catalogue",
    title: "Product groups",
    description: "Product groups for stock and sales reports.",
  },
  {
    id: "stores",
    section: "Places and Partners",
    title: "Stores",
    description: "Main Pharmacy, Main Store, OT Store, ICU: where the stock is kept.",
  },
  {
    id: "suppliers",
    section: "Places and Partners",
    title: "Suppliers",
    description: "Suppliers with GSTIN, credit days and their balance.",
  },
  {
    id: "counter",
    section: "Counter",
    title: "Counter settings",
    description: "Discounts, near-expiry days, paper size and round off.",
  },
];
