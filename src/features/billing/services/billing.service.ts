import {
  BILLING_SERVICES_MASTER,
  INITIAL_ACCOUNTS_LEDGER,
} from "@/lib/data/hms-seed";
import type {
  AccountExpenseRecord,
  AccountReceiptRecord,
  BillLineItem,
  OpdEncounterRecord,
  PatientBillRecord,
  PatientRecord,
  SupplierPayableRecord,
} from "@/types/hms.types";

export function computeLineAmount(item: Pick<BillLineItem, "qty" | "rate" | "discount" | "gstPercent">): number {
  const base = Math.max(0, item.qty * item.rate - item.discount);
  return Math.round((base * (1 + item.gstPercent / 100)) * 100) / 100;
}

export function searchBillingServices(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return BILLING_SERVICES_MASTER.slice(0, 6);
  return BILLING_SERVICES_MASTER.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
  );
}

export function computeAccountsDashboardMetrics(params: {
  bills: PatientBillRecord[];
  receipts: AccountReceiptRecord[];
  encounters: OpdEncounterRecord[];
  patients: PatientRecord[];
  suppliers: SupplierPayableRecord[];
  expenses: AccountExpenseRecord[];
  todayIso: string;
}) {
  const { bills, receipts, encounters, patients, suppliers, expenses, todayIso } = params;
  const nonDraftBills = bills.filter((b) => b.status !== "Draft");
  const todayBills = nonDraftBills.filter((b) => b.date === todayIso);
  const todayOpdPaid = encounters.filter((e) => e.paid && e.status !== "cancelled");

  const billedToday =
    todayBills.reduce((s, b) => s + b.netPayable, 0) +
    encounters.filter((e) => e.status !== "cancelled").reduce((s, e) => s + e.fee, 0);

  const collectedToday =
    receipts.filter((r) => r.date === todayIso).reduce((s, r) => s + r.amount, 0) +
    todayOpdPaid.reduce((s, e) => s + e.fee, 0);

  const patientDuesList = patients
    .filter((p) => p.balanceDue > 0)
    .sort((a, b) => b.balanceDue - a.balanceDue);

  const totalDueFromPatients = patientDuesList.reduce((s, p) => s + p.balanceDue, 0);
  const totalPayableSuppliers = suppliers.reduce((s, p) => s + p.payableAmount, 0);
  const totalExpensesThisMonth = expenses.reduce((s, e) => s + e.amount, 0);
  const incomeThisMonth =
    INITIAL_ACCOUNTS_LEDGER.incomeThisMonthBase + collectedToday;
  const profitThisMonth = incomeThisMonth - totalExpensesThisMonth;

  const daySeries = [
    { day: "Sun", billed: 0, collected: 0 },
    { day: "Mon", billed: 0, collected: 0 },
    { day: "Tue", billed: 0, collected: 0 },
    { day: "Wed", billed: 600, collected: 600 },
    { day: "Thu", billed: 0, collected: 0 },
    { day: "Fri", billed: 0, collected: 0 },
    { day: "Today", billed: billedToday, collected: collectedToday },
  ];

  return {
    billedToday,
    collectedToday,
    totalDueFromPatients,
    totalPayableSuppliers,
    incomeThisMonth,
    profitThisMonth,
    patientDuesList,
    daySeries,
    draftsCount: bills.filter((b) => b.status === "Draft").length,
  };
}
