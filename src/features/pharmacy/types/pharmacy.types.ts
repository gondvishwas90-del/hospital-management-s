import type { PharmacyStore } from "@/types/hms.types";

export type PharmacyTabId =
  | "rx-queue"
  | "ward-indents"
  | "counter-sale"
  | "stock"
  | "returns";

export type PharmacyScreenId =
  | "dashboard"
  | "today"
  | "new-sale"
  | "returns"
  | "purchase"
  | "stock"
  | "reports"
  | "setup";

export type PharmacyTodaySubTab =
  | "rx-queue"
  | "ward-indents"
  | "today-bills"
  | "held";

export type PharmacyReturnsSubTab =
  | "sale-return"
  | "ipd-returns"
  | "expiry-writeoff";

export type PharmacyPurchaseSubTab =
  | "purchase-entry"
  | "purchase-orders"
  | "short-book"
  | "supplier-dues"
  | "expiry-returns"
  | "purchase-return"
  | "suppliers";

export type PharmacyStockSubTab =
  | "stock-list"
  | "batch-expiry"
  | "reorder"
  | "stock-movement"
  | "stock-transfer";

export type StockViewFilter = "all" | "low-stock" | "expiry" | "batches";

export interface PharmacySupplier {
  id: string;
  name: string;
  gstin: string;
  mobile: string;
  creditDays: number;
  dues: number;
  overdue: number;
}

export interface PharmacyPurchaseInvoice {
  id: string;
  purchaseNo: string;
  date: string;
  supplierId: string;
  supplierName: string;
  invoiceNo: string;
  store: PharmacyStore;
  itemsCount: number;
  taxableAmount: number;
  gstAmount: number;
  netAmount: number;
  paymentMode: "Credit" | "Cash" | "Bank" | "UPI";
}

export interface PharmacyPurchaseOrder {
  id: string;
  poNumber: string;
  date: string;
  supplierName: string;
  itemsCount: number;
  amount: number;
  status: "Draft" | "Sent" | "Partly received" | "Received" | "Closed" | "Cancelled";
}

export interface PharmacyShortBookItem {
  id: string;
  medicineId: string;
  name: string;
  generic: string;
  rack: string;
  unit: string;
  stock: number;
  reorderLevel: number;
  source: "Reorder" | "Counter" | "Prescription" | "Indent" | "Manual";
  sold30d: number;
  onOrder: number;
  orderQty: number;
  supplierName: string;
  lastRate: number;
  selected: boolean;
}

export interface PharmacyStockMovement {
  id: string;
  date: string;
  productName: string;
  batchNo: string;
  store: PharmacyStore;
  type: "Sale" | "Purchase" | "Return" | "Transfer" | "Indent" | "Write-off";
  inQty: number;
  outQty: number;
  batchBalance: number;
  by: string;
  reasonRef: string;
}

export interface PharmacyStockTransfer {
  id: string;
  transferNo: string;
  date: string;
  fromStore: PharmacyStore;
  toStore: PharmacyStore;
  itemsSummary: string;
  note: string;
  by: string;
}

export interface PharmacyPosLine {
  medicineId: string;
  name: string;
  generic: string;
  batchNo: string;
  expiryDate: string;
  qty: number;
  mrp: number;
  gstPercent: number;
  discountPercent: number;
}

export interface PharmacyHeldBill {
  id: string;
  label: string;
  time: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  lines: PharmacyPosLine[];
}

export interface PharmacyCounterSettings {
  maxDiscountPercent: number;
  nearExpiryDays: number;
  paperSize: "A5" | "Thermal 80mm" | "A4";
  autoRoundOff: boolean;
  printAfterSave: boolean;
}

export interface PharmacyReportTile {
  id: string;
  title: string;
  section: "Summary" | "Sales & Purchase" | "Pharmacy & Stock";
  description: string;
}

export interface PharmacySetupTile {
  id: "products" | "categories" | "groups" | "stores" | "suppliers" | "counter";
  section: "Catalogue" | "Places and Partners" | "Counter";
  title: string;
  description: string;
}
