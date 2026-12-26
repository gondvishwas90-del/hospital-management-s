"use client";

import { useHms } from "@/contexts/hms-context";

export function useBilling() {
  const {
    config,
    locale,
    theme,
    accent,
    patients,
    encounters,
    wardPatients,
    bills,
    receipts,
    suppliers,
    expenses,
    vouchers,
    cashInHand,
    bankBalance,
    saveBillOrDraft,
    recordPatientReceipt,
    recordOtherReceipt,
    recordSupplierPayment,
    recordOtherPayment,
    recordExpense,
    recordContraEntry,
    recordJournalEntry,
    collectIpdPayment,
    setAuditDrawerOpen,
  } = useHms();

  return {
    config,
    locale,
    theme,
    accent,
    patients,
    encounters,
    wardPatients,
    bills,
    receipts,
    suppliers,
    expenses,
    vouchers,
    cashInHand,
    bankBalance,
    saveBillOrDraft,
    recordPatientReceipt,
    recordOtherReceipt,
    recordSupplierPayment,
    recordOtherPayment,
    recordExpense,
    recordContraEntry,
    recordJournalEntry,
    collectIpdPayment,
    setAuditDrawerOpen,
  };
}
