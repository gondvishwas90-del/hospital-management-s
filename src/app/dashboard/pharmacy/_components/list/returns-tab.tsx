"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  Info,
  RefreshCcw,
  Trash2,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePharmacy } from "@/features/pharmacy/hooks/use-pharmacy";
import { computePharmacyKpis } from "@/features/pharmacy/services/pharmacy.service";
import type { PharmacyReturnsSubTab } from "@/features/pharmacy/types/pharmacy.types";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { PharmacyReturnRecord } from "@/types/hms.types";

export function ReturnsTab({
  subTab,
  onChangeSubTab,
  onToast,
}: {
  subTab: PharmacyReturnsSubTab;
  onChangeSubTab: (tab: PharmacyReturnsSubTab) => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    bills,
    pharmacyInventory,
    pharmacyReturns,
    activeStore,
    recordPharmacyReturn,
    adjustMedicineStock,
    logMovement,
  } = usePharmacy();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [billOrPatient, setBillOrPatient] = useState("");
  const [medId, setMedId] = useState(pharmacyInventory[0]?.id ?? "");
  const [qty, setQty] = useState("1");
  const [refund, setRefund] = useState("50");
  const [reason, setReason] = useState("");

  const kpis = useMemo(
    () => computePharmacyKpis(pharmacyInventory, activeStore),
    [activeStore, pharmacyInventory]
  );

  const returnCols: AppTableColumn<PharmacyReturnRecord>[] = [
    {
      key: "no",
      header: "Credit note",
      render: (r) => <span className="font-bold text-foreground">{r.returnNumber}</span>,
    },
    { key: "date", header: "Date", render: (r) => r.date },
    { key: "party", header: "Patient / Ward", render: (r) => r.partyName },
    {
      key: "med",
      header: "Items",
      render: (r) => `${r.medicineName} × ${r.qty}`,
    },
    { key: "reason", header: "Reason", render: (r) => r.reason },
    {
      key: "refund",
      header: "Credit / Refund",
      align: "right",
      render: (r) => (
        <span className="font-semibold text-[var(--fy-text)]">
          {money(r.refundAmount)}
        </span>
      ),
    },
  ];

  const matchingBills = useMemo(() => {
    const q = billOrPatient.trim().toLowerCase();
    if (!q) return [];
    return bills
      .filter(
        (b) =>
          b.items.some((it) => it.category === "Pharmacy") &&
          `${b.billNumber} ${b.patientName} ${b.uhid}`.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [billOrPatient, bills]);

  const filteredReturns = pharmacyReturns.filter((r) =>
    subTab === "ipd-returns" ? r.source === "Ward Return" : r.source === "Counter"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "sale-return" as const, label: "Sale return", icon: RefreshCcw },
          { id: "ipd-returns" as const, label: "IPD returns", icon: BedDouble },
          {
            id: "expiry-writeoff" as const,
            label: "Expiry / breakage write-off",
            icon: Trash2,
          },
        ].map((pill) => {
          const Icon = pill.icon;
          const active = subTab === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onChangeSubTab(pill.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[var(--fy-soft)] text-[var(--fy-text)] ring-1 ring-[var(--fy-400)]"
                  : "bg-card text-muted-foreground shadow-2xs hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{pill.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "expiry-writeoff" ? (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Expiry / breakage write-off
            </h1>
            <p className="text-xs text-muted-foreground">
              Write off expired or damaged stock so shelf balances stay clean.
            </p>
          </div>

          <div className="divide-y divide-border/70">
            {kpis.expiredBatches.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">
                      {b.medicineName}
                    </span>
                    <StatusBadge label={`Expired (${b.expiryDate})`} tone="red" />
                  </div>
                  <div className="mt-0.5 text-muted-foreground">
                    Batch {b.batchNo} &middot; {b.store} &middot; {b.qtyAvailable} unit(s)
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    adjustMedicineStock(b.medicineId, -b.qtyAvailable);
                    logMovement({
                      date: TODAY_ISO,
                      productName: b.medicineName,
                      batchNo: b.batchNo,
                      store: b.store,
                      type: "Write-off",
                      inQty: 0,
                      outQty: b.qtyAvailable,
                      batchBalance: 0,
                      by: config.adminName,
                      reasonRef: "Expired / damaged write-off",
                    });
                    onToast(`Wrote off expired batch ${b.batchNo} of ${b.medicineName}`);
                  }}
                >
                  Write off
                </Button>
              </div>
            ))}
            {kpis.expiredBatches.length === 0 && (
              <EmptyState
                icon={<AlertTriangle className="h-8 w-8 opacity-40" />}
                message="No expired batches awaiting write-off."
              />
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {subTab === "ipd-returns" ? "IPD returns" : "Sale return"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {subTab === "ipd-returns"
                ? "Return unused ward-issued medicines back to pharmacy inventory."
                : "Take back sold items and credit the patient. Ctrl+S save"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  {subTab === "ipd-returns"
                    ? "Return against a ward indent"
                    : "Return against a bill"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Find the bill or patient, enter how many came back and why.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  recordPharmacyReturn({
                    partyName:
                      billOrPatient.trim() ||
                      (subTab === "ipd-returns" ? "Ward / IPD Patient" : "Counter Return"),
                    source: subTab === "ipd-returns" ? "Ward Return" : "Counter",
                    medicineId: medId,
                    qty: Math.max(1, Number(qty) || 1),
                    refundAmount: Math.max(0, Number(refund) || 0),
                    reason: reason.trim() || "Returned unused units",
                  });
                  setBillOrPatient("");
                  setReason("");
                  onToast("Return saved & stock restocked");
                }}
                className="space-y-3 text-xs"
              >
                <div className="relative">
                  <Input
                    value={billOrPatient}
                    onChange={(e) => setBillOrPatient(e.target.value)}
                    placeholder={
                      subTab === "ipd-returns"
                        ? "Ward, bed or IPD patient name"
                        : "Bill no. or patient"
                    }
                  />
                  {matchingBills.length > 0 && (
                    <div className="mt-1 rounded-xl border border-border bg-card p-1 shadow-sm">
                      {matchingBills.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() =>
                            setBillOrPatient(`${b.billNumber} · ${b.patientName}`)
                          }
                          className="flex w-full justify-between rounded-lg px-2.5 py-1.5 text-left hover:bg-muted"
                        >
                          <span className="font-semibold">{b.billNumber}</span>
                          <span className="text-muted-foreground">
                            {b.patientName} ({money(b.netPayable)})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                    Medicine returned
                  </label>
                  <select
                    value={medId}
                    onChange={(e) => setMedId(e.target.value)}
                    className="h-9 w-full rounded-xl border border-border bg-card px-3 text-xs"
                  >
                    {pharmacyInventory.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (Stock {m.stock} {m.form})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                      Qty returned
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-muted-foreground">
                      Credit / refund ({config.currencySymbol})
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={refund}
                      onChange={(e) => setRefund(e.target.value)}
                    />
                  </div>
                </div>

                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason (e.g. Dose stopped, wrong pack)"
                />

                <div className="flex items-start gap-2 rounded-xl bg-[#eef2fd] p-3 text-[11px] text-[#2f55c9]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Pick a bill or enter customer/ward details. Saving immediately
                    updates batch stock and creates a credit note.
                  </span>
                </div>

                <Button type="submit" className="w-full rounded-xl">
                  Save return &amp; restock
                </Button>
              </form>
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7 space-y-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  {subTab === "ipd-returns" ? "IPD returns" : "Sale returns"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Credit notes appear here.
                </p>
              </div>
              <AppTable
                data={filteredReturns}
                columns={returnCols}
                rowKey={(r) => r.id}
                emptyMessage={
                  subTab === "ipd-returns"
                    ? "No IPD returns yet."
                    : "No sale returns yet."
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
