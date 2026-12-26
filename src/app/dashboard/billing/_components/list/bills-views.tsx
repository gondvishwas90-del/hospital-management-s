"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BedDouble, CheckCircle2, ExternalLink, Receipt, Users } from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { useBilling } from "@/features/billing/hooks/use-billing";
import type { BillingScreenId } from "@/features/billing/types/billing.types";
import { computeIpdFinancials } from "@/features/ipd/services/ipd.service";
import { formatMoney } from "@/lib/utils";
import type { PatientBillRecord, PatientRecord, WardPatientRecord } from "@/types/hms.types";

export function MoreBillingViews({
  screen,
  onOpenNewBill,
  onToast,
}: {
  screen: Extract<
    BillingScreenId,
    "all-bills" | "ipd-billing" | "outstanding" | "reports" | "setup" | "sales-purchase"
  >;
  onOpenNewBill: () => void;
  onToast: (msg: string) => void;
}) {
  const { config, bills, patients, wardPatients, recordPatientReceipt, collectIpdPayment } =
    useBilling();
  const [search, setSearch] = useState("");
  const money = (n: number) => formatMoney(n, config.currencySymbol);

  const nonDraftBills = useMemo(
    () =>
      bills
        .filter((b) => b.status !== "Draft")
        .filter(
          (b) =>
            !search.trim() ||
            `${b.billNumber} ${b.patientName} ${b.uhid}`
              .toLowerCase()
              .includes(search.trim().toLowerCase())
        ),
    [bills, search]
  );

  const duesPatients = useMemo(
    () => patients.filter((p) => p.balanceDue > 0),
    [patients]
  );

  if (screen === "all-bills") {
    const cols: AppTableColumn<PatientBillRecord>[] = [
      { key: "no", header: "Bill No.", render: (b) => <span className="font-bold">{b.billNumber}</span> },
      { key: "date", header: "Date", render: (b) => `${b.date} · ${b.time}` },
      { key: "patient", header: "Patient", render: (b) => `${b.patientName} (${b.uhid})` },
      { key: "net", header: "Net Payable", render: (b) => money(b.netPayable) },
      { key: "paid", header: "Received", render: (b) => money(b.amountReceived) },
      {
        key: "status",
        header: "Status",
        render: (b) => (
          <StatusBadge
            label={b.status}
            tone={b.status === "Paid" ? "green" : b.status === "Partial" ? "amber" : "red"}
          />
        ),
      },
    ];
    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="All bills"
          subtitle="Complete register of OPD, Lab, Pharmacy & Misc patient bills"
          actions={<Button onClick={onOpenNewBill}>New bill</Button>}
        />
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bill no., patient or UHID..."
            className="w-full max-w-sm rounded-full bg-muted px-4 py-2 text-xs text-foreground outline-none"
          />
          <AppTable data={nonDraftBills} columns={cols} rowKey={(b) => b.id} />
        </div>
      </div>
    );
  }

  if (screen === "ipd-billing") {
    const cols: AppTableColumn<WardPatientRecord>[] = [
      { key: "ipd", header: "Admission", render: (w) => <span className="font-bold">{w.ipdNumber}</span> },
      { key: "patient", header: "Patient", render: (w) => `${w.patientName} (${w.uhid})` },
      { key: "ward", header: "Ward · Bed", render: (w) => `${w.ward} · ${w.bed}` },
      {
        key: "charges",
        header: "Charges",
        render: (w) => money(computeIpdFinancials(w).netCharges),
      },
      { key: "adv", header: "Advance Paid", render: (w) => money(w.advancePaid) },
      {
        key: "bal",
        header: "Balance",
        render: (w) => {
          const bal = computeIpdFinancials(w).balance;
          return (
            <span className={bal > 0 ? "font-bold text-[var(--fy-rose)]" : ""}>
              {money(bal)}
            </span>
          );
        },
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        render: (w) => (
          <div className="inline-flex items-center gap-2">
            {w.status === "Active" && (
              <Button
                size="sm"
                onClick={() => {
                  collectIpdPayment(w.id, 5000);
                  onToast(`Collected ${money(5000)} IPD advance for ${w.patientName}`);
                }}
              >
                + {money(5000)} Adv
              </Button>
            )}
            <Link href="/dashboard/ipd">
              <Button variant="secondary" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                <span>IPD</span>
              </Button>
            </Link>
          </div>
        ),
      },
    ];
    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="IPD Billing"
          subtitle="Live in-patient room/bed tariffs, advances & final settlements synced with IPD wards"
        />
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <AppTable
            data={wardPatients}
            columns={cols}
            rowKey={(w) => w.id}
            emptyIcon={<BedDouble className="h-7 w-7 opacity-40" />}
            emptyMessage="No IPD accounts active."
          />
        </div>
      </div>
    );
  }

  if (screen === "outstanding") {
    const cols: AppTableColumn<PatientRecord>[] = [
      { key: "patient", header: "Patient", render: (p) => <span className="font-bold">{p.fullName}</span> },
      { key: "uhid", header: "UHID", render: (p) => p.uhid },
      { key: "mobile", header: "Mobile", render: (p) => p.mobile },
      {
        key: "due",
        header: "Balance Due",
        render: (p) => (
          <span className="font-bold text-[var(--fy-rose)]">{money(p.balanceDue)}</span>
        ),
      },
      {
        key: "settle",
        header: "Action",
        align: "right",
        render: (p) => (
          <Button
            size="sm"
            onClick={() => {
              recordPatientReceipt({
                patientId: p.id,
                amount: p.balanceDue,
                mode: "Cash",
                forCategory: "Dues settlement",
              });
              onToast(`Settled ${money(p.balanceDue)} for ${p.fullName}`);
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Collect full due</span>
          </Button>
        ),
      },
    ];
    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Outstanding patient dues"
          subtitle="Customers with unpaid OPD, Lab, or general bills"
        />
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <AppTable
            data={duesPatients}
            columns={cols}
            rowKey={(p) => p.id}
            emptyIcon={<Users className="h-7 w-7 opacity-40" />}
            emptyMessage="Zero outstanding patient dues."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={
          screen === "reports"
            ? "Accounts Reports"
            : screen === "setup"
            ? "Accounts Setup"
            : "Sales & purchase"
        }
        subtitle="Ready to inspect and wire next in your Billing & Accounts rollout"
      />
      <div className="rounded-[20px] bg-card p-8 text-center shadow-[var(--fy-shadow)]">
        <Receipt className="mx-auto h-10 w-10 text-[var(--fy-mark)] opacity-70" />
        <h3 className="mt-3 text-base font-bold text-foreground">
          {screen === "sales-purchase"
            ? "Sales, Purchase & Inventory Valuation"
            : screen === "reports"
            ? "Trial Balance, P&L, Day Book & GST Reports"
            : "Ledgers, Tax Slabs & Cost Centers"}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs text-muted-foreground">
          This secondary Billing screen will be expanded next right after you review Dashboard, Today, New Bill, Money In/Out, IPD Billing &amp; Outstanding.
        </p>
      </div>
    </div>
  );
}
