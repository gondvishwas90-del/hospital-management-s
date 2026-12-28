"use client";

import React, { useMemo, useState } from "react";
import { FlaskConical, Package, Printer, Stethoscope, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import { LAB_PACKAGES } from "@/features/laboratory/services/laboratory.service";
import { formatMoney } from "@/lib/utils";
import type { BillingPaymentMode } from "@/types/hms.types";

const PAY_MODES: BillingPaymentMode[] = ["Cash", "Card", "UPI", "Cheque"];

export function NewLabBillTab({
  onToast,
  onCreated,
}: {
  onToast: (msg: string) => void;
  onCreated: () => void;
}) {
  const {
    config,
    patients,
    doctorsCatalog,
    labCatalog,
    createLabBillAndOrders,
  } = useLaboratory();

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const [patientId, setPatientId] = useState(patients[0]?.id ?? "");
  const [doctorId, setDoctorId] = useState(doctorsCatalog[0]?.id ?? "");
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>([
    labCatalog[0]?.id ?? "",
  ]);
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [discount, setDiscount] = useState("0");
  const [payMode, setPayMode] = useState<BillingPaymentMode>("Cash");
  const [testSearch, setTestSearch] = useState("");

  const activePkg = LAB_PACKAGES.find((p) => p.id === selectedPackageId);

  const subTotal = useMemo(() => {
    if (activePkg) return activePkg.price;
    return labCatalog
      .filter((t) => selectedTestIds.includes(t.id))
      .reduce((s, t) => s + t.price, 0);
  }, [activePkg, labCatalog, selectedTestIds]);

  const discNum = Math.min(subTotal, Math.max(0, Number(discount) || 0));
  const netPayable = Math.max(0, subTotal - discNum);

  const toggleTest = (id: string) => {
    setSelectedPackageId("");
    setSelectedTestIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">New lab bill</h1>
        <p className="text-xs text-muted-foreground">
          Create a diagnostic counter bill, apply health packages, and queue lab orders directly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <div className="grid grid-cols-1 gap-3 rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] md:grid-cols-2">
            <label className="space-y-1 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-muted-foreground">
                <UserRound className="h-3.5 w-3.5" /> Patient *
              </span>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.uhid}) &middot; {p.mobile}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-muted-foreground">
                <Stethoscope className="h-3.5 w-3.5" /> Referring doctor
              </span>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3"
              >
                {doctorsCatalog.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.department})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Package className="h-4 w-4 text-[#2f55c9]" />
              <span>Health packages (quick select)</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {LAB_PACKAGES.map((pkg) => {
                const active = selectedPackageId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setSelectedPackageId("");
                      } else {
                        setSelectedPackageId(pkg.id);
                        setSelectedTestIds(pkg.testIds);
                      }
                    }}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      active
                        ? "border-[#2f55c9] bg-[#eef2fd]"
                        : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <div className="font-bold text-foreground">{pkg.name}</div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-bold text-[#2f55c9]">
                        {money(pkg.price)}
                      </span>
                      <span className="text-[11px] text-muted-foreground line-through">
                        {money(pkg.singleTotal)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground">
                <FlaskConical className="h-4 w-4 text-[#7a4bc9]" />
                <span>Individual lab tests &amp; panels</span>
              </div>
              <Input
                value={testSearch}
                onChange={(e) => setTestSearch(e.target.value)}
                placeholder="Search test..."
                className="max-w-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {labCatalog
                .filter(
                  (t) =>
                    !testSearch.trim() ||
                    `${t.name} ${t.category}`
                      .toLowerCase()
                      .includes(testSearch.trim().toLowerCase())
                )
                .map((t) => {
                  const picked = selectedTestIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTest(t.id)}
                      className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                        picked
                          ? "border-[#2f55c9] bg-[#eef2fd]"
                          : "border-border hover:bg-muted/40"
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-foreground">{t.name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {t.category} &middot; {t.sampleType}
                        </div>
                      </div>
                      <span className="font-bold text-foreground">
                        {money(t.price)}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-4 space-y-4">
          <h2 className="text-sm font-bold text-foreground">Bill summary</h2>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Selected items</span>
              <span className="font-semibold text-foreground">
                {activePkg ? `${activePkg.name} (Package)` : `${selectedTestIds.length} test(s)`}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-semibold text-foreground">
                {money(subTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Discount ({config.currencySymbol})</span>
              <Input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="h-8 w-24 text-right text-xs"
              />
            </div>
            <div className="border-t border-border pt-2 flex justify-between text-sm font-bold text-foreground">
              <span>Net payable</span>
              <span className="text-[#2f55c9]">{money(netPayable)}</span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-muted-foreground">Payment mode</div>
            <div className="flex flex-wrap gap-1.5">
              {PAY_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMode(m)}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    payMode === m
                      ? "bg-[#e8eefd] text-[#2f55c9] ring-1 ring-[#2f55c9]"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            disabled={selectedTestIds.length === 0 && !activePkg}
            onClick={() => {
              const bill = createLabBillAndOrders({
                patientId,
                doctorId,
                testIds: selectedTestIds,
                packageId: selectedPackageId || undefined,
                discount: discNum,
                paymentMode: payMode,
                amountPaid: netPayable,
              });
              onToast(
                `Created lab bill ${bill?.billNumber ?? ""} & queued orders`
              );
              onCreated();
            }}
            className="w-full gap-2 rounded-xl"
          >
            <Printer className="h-4 w-4" />
            <span>Save lab bill &amp; queue tests</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
