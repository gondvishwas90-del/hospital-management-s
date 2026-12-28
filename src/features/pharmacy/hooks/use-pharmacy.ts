"use client";

import React, { createContext, useContext, useState } from "react";
import { useHms } from "@/contexts/hms-context";
import { TODAY_ISO } from "@/lib/date-utils";
import type { BillingPaymentMode, PharmacyStore } from "@/types/hms.types";
import {
  buildInitialShortBook,
  INITIAL_COUNTER_SETTINGS,
  INITIAL_PHARMACY_SUPPLIERS,
  INITIAL_PURCHASE_INVOICES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_STOCK_TRANSFERS,
} from "../services/pharmacy.service";
import type {
  PharmacyCounterSettings,
  PharmacyHeldBill,
  PharmacyPurchaseInvoice,
  PharmacyPurchaseOrder,
  PharmacyShortBookItem,
  PharmacyStockMovement,
  PharmacyStockTransfer,
  PharmacySupplier,
} from "../types/pharmacy.types";

function usePharmacyWorkspaceState() {
  const hms = useHms();

  const [activeStore, setActiveStore] = useState<PharmacyStore | "All">(
    "Main Pharmacy"
  );
  const [suppliers, setSuppliers] = useState<PharmacySupplier[]>(
    INITIAL_PHARMACY_SUPPLIERS
  );
  const [purchaseInvoices, setPurchaseInvoices] = useState<
    PharmacyPurchaseInvoice[]
  >(INITIAL_PURCHASE_INVOICES);
  const [purchaseOrders, setPurchaseOrders] = useState<PharmacyPurchaseOrder[]>(
    []
  );
  const [shortBook, setShortBook] = useState<PharmacyShortBookItem[]>(() =>
    buildInitialShortBook(hms.pharmacyInventory)
  );
  const [stockMovements, setStockMovements] = useState<PharmacyStockMovement[]>(
    INITIAL_STOCK_MOVEMENTS
  );
  const [stockTransfers, setStockTransfers] = useState<PharmacyStockTransfer[]>(
    INITIAL_STOCK_TRANSFERS
  );
  const [heldBills, setHeldBills] = useState<PharmacyHeldBill[]>([]);
  const [counterSettings, setCounterSettings] =
    useState<PharmacyCounterSettings>(INITIAL_COUNTER_SETTINGS);

  const logMovement = (mv: Omit<PharmacyStockMovement, "id">) => {
    setStockMovements((prev) => [
      { ...mv, id: `mv-${Date.now()}-${prev.length + 1}` },
      ...prev,
    ]);
  };

  const recordPurchaseInvoice = (input: {
    supplierId: string;
    invoiceNo: string;
    store: PharmacyStore;
    medicineId: string;
    batchNo: string;
    expiryDate: string;
    qty: number;
    purchaseRate: number;
    mrp: number;
    paymentMode: "Credit" | "Cash" | "Bank" | "UPI";
  }) => {
    const sup = suppliers.find((s) => s.id === input.supplierId) ?? suppliers[0];
    const med = hms.pharmacyInventory.find((m) => m.id === input.medicineId);
    if (!sup || !med) return;

    hms.addMedicineBatch({
      medicineId: med.id,
      batchNo: input.batchNo,
      expiryDate: input.expiryDate,
      store: input.store,
      mrp: input.mrp,
      purchaseRate: input.purchaseRate,
      qty: input.qty,
    });

    const taxable = Math.round(input.qty * input.purchaseRate * 100) / 100;
    const gst = Math.round(taxable * (med.gstPercent / 100) * 100) / 100;
    const net = Math.round((taxable + gst) * 100) / 100;
    const purchaseNo = `PU2026-${String(purchaseInvoices.length + 1).padStart(5, "0")}`;

    setPurchaseInvoices((prev) => [
      {
        id: `pu-${Date.now()}`,
        purchaseNo,
        date: TODAY_ISO,
        supplierId: sup.id,
        supplierName: sup.name,
        invoiceNo: input.invoiceNo || `INV-${Date.now().toString().slice(-4)}`,
        store: input.store,
        itemsCount: 1,
        taxableAmount: taxable,
        gstAmount: gst,
        netAmount: net,
        paymentMode: input.paymentMode,
      },
      ...prev,
    ]);

    if (input.paymentMode === "Credit") {
      setSuppliers((prev) =>
        prev.map((s) => (s.id === sup.id ? { ...s, dues: s.dues + net } : s))
      );
    }

    logMovement({
      date: TODAY_ISO,
      productName: med.name,
      batchNo: input.batchNo,
      store: input.store,
      type: "Purchase",
      inQty: input.qty,
      outQty: 0,
      batchBalance: input.qty,
      by: hms.config.adminName,
      reasonRef: `${purchaseNo} · ${sup.name}`,
    });
  };

  const addSupplier = (input: {
    name: string;
    gstin: string;
    mobile: string;
    creditDays: number;
  }) => {
    setSuppliers((prev) => [
      {
        id: `sup-${Date.now()}`,
        name: input.name,
        gstin: input.gstin,
        mobile: input.mobile,
        creditDays: input.creditDays,
        dues: 0,
        overdue: 0,
      },
      ...prev,
    ]);
  };

  const createPurchaseOrdersFromShortBook = () => {
    const picked = shortBook.filter((x) => x.selected && x.orderQty > 0);
    if (picked.length === 0) return 0;
    const bySupplier = new Map<string, PharmacyShortBookItem[]>();
    for (const item of picked) {
      const key = item.supplierName || "MedLife Distributors";
      bySupplier.set(key, [...(bySupplier.get(key) ?? []), item]);
    }
    const created: PharmacyPurchaseOrder[] = [];
    let nextSeq = purchaseOrders.length + 1;
    bySupplier.forEach((items, supplierName) => {
      const amount = items.reduce((s, i) => s + i.orderQty * i.lastRate, 0);
      created.push({
        id: `po-${Date.now()}-${nextSeq}`,
        poNumber: `PO2026-${String(nextSeq).padStart(5, "0")}`,
        date: TODAY_ISO,
        supplierName,
        itemsCount: items.length,
        amount: Math.round(amount * 100) / 100,
        status: "Draft",
      });
      nextSeq += 1;
    });
    setPurchaseOrders((prev) => [...created, ...prev]);
    return created.length;
  };

  const createManualPo = (input: {
    supplierName: string;
    itemsCount: number;
    amount: number;
  }) => {
    const poNumber = `PO2026-${String(purchaseOrders.length + 1).padStart(5, "0")}`;
    setPurchaseOrders((prev) => [
      {
        id: `po-${Date.now()}`,
        poNumber,
        date: TODAY_ISO,
        supplierName: input.supplierName,
        itemsCount: input.itemsCount,
        amount: input.amount,
        status: "Sent",
      },
      ...prev,
    ]);
    return poNumber;
  };

  const addShortBookItem = (medicineId: string, orderQty = 10) => {
    const med = hms.pharmacyInventory.find((m) => m.id === medicineId);
    if (!med) return;
    setShortBook((prev) => [
      {
        id: `sb-${Date.now()}`,
        medicineId: med.id,
        name: med.name,
        generic: med.generic,
        rack: "Rack A1",
        unit: med.form || "Strip",
        stock: med.stock,
        reorderLevel: med.reorderLevel,
        source: "Manual",
        sold30d: 0,
        onOrder: 0,
        orderQty,
        supplierName: suppliers[0]?.name ?? "MedLife Distributors",
        lastRate: med.purchaseRate,
        selected: true,
      },
      ...prev,
    ]);
  };

  const createStockTransfer = (input: {
    fromStore: PharmacyStore;
    toStore: PharmacyStore;
    medicineId: string;
    batchNo: string;
    qty: number;
    note: string;
  }) => {
    const med = hms.pharmacyInventory.find((m) => m.id === input.medicineId);
    if (!med || input.qty <= 0) return null;
    const transferNo = `ST2026-${String(stockTransfers.length + 1).padStart(5, "0")}`;

    hms.adjustMedicineStock(med.id, -input.qty);
    hms.addMedicineBatch({
      medicineId: med.id,
      batchNo: `${input.batchNo}-TR`,
      expiryDate: med.batches[0]?.expiryDate ?? "2028-06",
      store: input.toStore,
      mrp: med.mrp,
      purchaseRate: med.purchaseRate,
      qty: input.qty,
    });

    setStockTransfers((prev) => [
      {
        id: `st-${Date.now()}`,
        transferNo,
        date: TODAY_ISO,
        fromStore: input.fromStore,
        toStore: input.toStore,
        itemsSummary: `${med.name} × ${input.qty}`,
        note: input.note || "Inter-store transfer",
        by: hms.config.adminName,
      },
      ...prev,
    ]);

    logMovement({
      date: TODAY_ISO,
      productName: med.name,
      batchNo: input.batchNo,
      store: input.fromStore,
      type: "Transfer",
      inQty: 0,
      outQty: input.qty,
      batchBalance: Math.max(0, med.stock - input.qty),
      by: hms.config.adminName,
      reasonRef: `${transferNo} · ${input.fromStore} -> ${input.toStore}`,
    });

    return transferNo;
  };

  const savePosBill = (input: {
    patientId: string;
    doctorId: string;
    lines: Array<{
      medicineId: string;
      name: string;
      qty: number;
      mrp: number;
      gstPercent: number;
      discountPercent: number;
      batchNo: string;
    }>;
    billDiscountAmount: number;
    paymentMode: BillingPaymentMode;
    amountPaid: number;
    note?: string;
  }) => {
    const patient = hms.patients.find((p) => p.id === input.patientId);
    const doctor = hms.doctorsCatalog.find((d) => d.id === input.doctorId);
    const storeLabel = activeStore === "All" ? "Main Pharmacy" : activeStore;

    const items = input.lines.map((l, idx) => {
      const rate = Math.round(l.mrp * (1 - l.discountPercent / 100) * 100) / 100;
      return {
        id: `pos-item-${Date.now()}-${idx}`,
        serviceId: l.medicineId,
        serviceName: l.name,
        category: "Pharmacy" as const,
        qty: l.qty,
        rate,
        discount: 0,
        gstPercent: l.gstPercent,
      };
    });

    const subTotal = Math.round(
      items.reduce((sum, it) => sum + it.qty * it.rate, 0) * 100
    ) / 100;
    const netPayable = Math.max(
      0,
      Math.round((subTotal - input.billDiscountAmount) * 100) / 100
    );

    const bill = hms.saveBillOrDraft({
      patientId: patient?.id ?? hms.patients[0]?.id ?? "pt-walkin",
      encounterLabel: `${doctor?.name ?? "Counter"} · ${storeLabel}`,
      items,
      subTotal,
      discountValue: input.billDiscountAmount,
      discountUnit: "flat",
      discountAmount: input.billDiscountAmount,
      netPayable,
      amountReceived: input.amountPaid,
      paymentMode: input.paymentMode,
      isDraft: false,
    });

    for (const l of input.lines) {
      hms.adjustMedicineStock(l.medicineId, -l.qty);
      logMovement({
        date: TODAY_ISO,
        productName: l.name,
        batchNo: l.batchNo,
        store: storeLabel,
        type: "Sale",
        inQty: 0,
        outQty: l.qty,
        batchBalance: Math.max(
          0,
          (hms.pharmacyInventory.find((m) => m.id === l.medicineId)?.stock ?? 0) -
            l.qty
        ),
        by: hms.config.adminName,
        reasonRef: `${bill?.billNumber ?? "POS"} · ${patient?.fullName ?? "Walk-in customer"}`,
      });
    }

    return bill;
  };

  const holdPosBill = (bill: Omit<PharmacyHeldBill, "id" | "time">) => {
    setHeldBills((prev) => [
      {
        ...bill,
        id: `held-${Date.now()}`,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
  };

  const removeHeldBill = (id: string) => {
    setHeldBills((prev) => prev.filter((b) => b.id !== id));
  };

  return {
    ...hms,
    activeStore,
    setActiveStore,
    suppliers,
    purchaseInvoices,
    purchaseOrders,
    shortBook,
    setShortBook,
    stockMovements,
    stockTransfers,
    heldBills,
    counterSettings,
    setCounterSettings,
    recordPurchaseInvoice,
    addSupplier,
    createPurchaseOrdersFromShortBook,
    createManualPo,
    addShortBookItem,
    createStockTransfer,
    savePosBill,
    holdPosBill,
    removeHeldBill,
    logMovement,
  };
}

type PharmacyWorkspaceContextValue = ReturnType<typeof usePharmacyWorkspaceState>;

const PharmacyWorkspaceContext =
  createContext<PharmacyWorkspaceContextValue | null>(null);

export function PharmacyWorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = usePharmacyWorkspaceState();
  return React.createElement(
    PharmacyWorkspaceContext.Provider,
    { value },
    children
  );
}

export function usePharmacy(): PharmacyWorkspaceContextValue {
  const ctx = useContext(PharmacyWorkspaceContext);
  const fallback = usePharmacyWorkspaceState();
  return ctx ?? fallback;
}
