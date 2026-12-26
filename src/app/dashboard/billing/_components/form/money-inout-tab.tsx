"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Plus, Receipt, Trash2, Wallet } from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBilling } from "@/features/billing/hooks/use-billing";
import type { MoneyInOutTab } from "@/features/billing/types/billing.types";
import { EXPENSE_QUICK_CATEGORIES } from "@/lib/data/hms-seed";
import { TODAY_ISO } from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type {
  AccountExpenseRecord,
  AccountReceiptRecord,
  AccountsLedgerAccount,
  AccountVoucherRecord,
  BillingPaymentMode,
} from "@/types/hms.types";

const PAY_MODES: BillingPaymentMode[] = ["Cash", "Card", "UPI", "Cheque"];

function AccountSwitch({
  value,
  onChange,
  cashInHand,
  bankBalance,
  currencySymbol,
}: {
  value: AccountsLedgerAccount;
  onChange: (acc: AccountsLedgerAccount) => void;
  cashInHand: number;
  bankBalance: number;
  currencySymbol: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {(["Cash in hand", "Bank & digital receipts"] as const).map((acc) => {
        const bal = acc === "Cash in hand" ? cashInHand : bankBalance;
        return (
          <button
            key={acc}
            type="button"
            onClick={() => onChange(acc)}
            className={`rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
              value === acc
                ? "border-[var(--fy-600)] bg-[var(--fy-soft)] text-[var(--fy-text)]"
                : "border-border bg-muted text-muted-foreground"
            }`}
          >
            <div className="font-bold">{acc}</div>
            <div className="text-[11px]">
              {formatMoney(Math.round(bal * 100) / 100, currencySymbol)} Cr
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function MoneyInOutTabView({
  activeTab,
  onChangeTab,
  onToast,
}: {
  activeTab: MoneyInOutTab;
  onChangeTab: (t: MoneyInOutTab) => void;
  onToast: (msg: string) => void;
}) {
  const {
    config,
    patients,
    suppliers,
    receipts,
    expenses,
    vouchers,
    cashInHand,
    bankBalance,
    recordPatientReceipt,
    recordOtherReceipt,
    recordSupplierPayment,
    recordOtherPayment,
    recordExpense,
    recordContraEntry,
    recordJournalEntry,
  } = useBilling();

  const money = (n: number) => formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  // Receipt states
  const [receiptKind, setReceiptKind] = useState<"patient" | "other">("patient");
  const [rcPatientId, setRcPatientId] = useState(patients[0]?.id ?? "");
  const [rcAmount, setRcAmount] = useState("");
  const [rcMode, setRcMode] = useState<BillingPaymentMode>("Cash");
  const [otherSourceType, setOtherSourceType] = useState<"income" | "refund">("income");
  const [otherLedger, setOtherLedger] = useState("");
  const [otherInto, setOtherInto] = useState<AccountsLedgerAccount>("Cash in hand");
  const [otherAmount, setOtherAmount] = useState("");
  const [otherDate, setOtherDate] = useState(TODAY_ISO);
  const [otherRef, setOtherRef] = useState("");
  const [otherNarration, setOtherNarration] = useState("");

  // Payment states
  const [payKind, setPayKind] = useState<"supplier" | "other">("supplier");
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [payLedger, setPayLedger] = useState("");
  const [payFrom, setPayFrom] = useState<AccountsLedgerAccount>("Cash in hand");
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(TODAY_ISO);
  const [payRef, setPayRef] = useState("");
  const [payNarration, setPayNarration] = useState("");

  // Expense states
  const [expCategory, setExpCategory] = useState(EXPENSE_QUICK_CATEGORIES[0]);
  const [expName, setExpName] = useState("");
  const [expPaidTo, setExpPaidTo] = useState("");
  const [expPaidFrom, setExpPaidFrom] = useState<AccountsLedgerAccount>("Cash in hand");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState(TODAY_ISO);
  const [expSearch, setExpSearch] = useState("");

  // Advanced states
  const [advTab, setAdvTab] = useState<"contra" | "journal">("contra");
  const [contraFrom, setContraFrom] = useState<AccountsLedgerAccount>("Cash in hand");
  const [contraTo, setContraTo] = useState<AccountsLedgerAccount>("Bank & digital receipts");
  const [contraAmount, setContraAmount] = useState("");
  const [contraDate, setContraDate] = useState(TODAY_ISO);
  const [contraRef, setContraRef] = useState("");
  const [contraNarration, setContraNarration] = useState("");

  const [journalDate, setJournalDate] = useState(TODAY_ISO);
  const [journalLines, setJournalLines] = useState([
    { ledger: "", debit: "", credit: "" },
    { ledger: "", debit: "", credit: "" },
  ]);
  const [journalNarration, setJournalNarration] = useState("");

  const patientReceipts = useMemo(
    () => receipts.filter((r) => r.kind === "patient"),
    [receipts]
  );
  const otherReceipts = useMemo(
    () => receipts.filter((r) => r.kind === "other"),
    [receipts]
  );
  const paymentVouchers = useMemo(
    () => vouchers.filter((v) => v.type === "Payment"),
    [vouchers]
  );
  const contraVouchers = useMemo(
    () => vouchers.filter((v) => v.type === "Contra"),
    [vouchers]
  );

  const filteredExpenses = useMemo(() => {
    const q = expSearch.trim().toLowerCase();
    return expenses.filter(
      (e) =>
        !q ||
        `${e.expenseName} ${e.category} ${e.paidTo ?? ""}`
          .toLowerCase()
          .includes(q)
    );
  }, [expSearch, expenses]);

  const totalExpenseThisMonth = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const receiptCols: AppTableColumn<AccountReceiptRecord>[] = [
    { key: "no", header: "Receipt", render: (r) => <span className="font-bold">{r.receiptNumber}</span> },
    { key: "date", header: "Date", render: (r) => r.date },
    { key: "patient", header: "Patient", render: (r) => r.sourceLabel },
    { key: "for", header: "For", render: (r) => r.forCategory },
    { key: "mode", header: "Mode", render: (r) => r.mode },
    {
      key: "amt",
      header: "Amount",
      align: "right",
      render: (r) => <span className="font-bold text-[var(--fy-text)]">{money(r.amount)}</span>,
    },
  ];

  const voucherCols: AppTableColumn<AccountVoucherRecord>[] = [
    { key: "no", header: "Voucher", render: (v) => <span className="font-bold">{v.voucherNumber}</span> },
    { key: "date", header: "Date", render: (v) => v.date },
    { key: "summary", header: "Details", render: (v) => v.summary },
    { key: "amt", header: "Amount", align: "right", render: (v) => money(v.amount) },
  ];

  const expenseCols: AppTableColumn<AccountExpenseRecord>[] = [
    { key: "no", header: "Voucher", render: (e) => <span className="font-bold">{e.voucherNumber}</span> },
    { key: "cat", header: "Category", render: (e) => e.category },
    { key: "name", header: "Expense", render: (e) => e.expenseName },
    { key: "from", header: "Paid from", render: (e) => e.paidFrom },
    { key: "amt", header: "Amount", align: "right", render: (e) => money(e.amount) },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title="Money in / out"
        subtitle="Receipts, supplier payments, hospital expenses, contra transfers & journal entries"
      />

      {/* 4 Main Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-full bg-card p-1 shadow-[var(--fy-shadow)] w-fit">
        {(
          [
            { id: "receipt", label: "Receipt" },
            { id: "payment", label: "Payment" },
            { id: "expense", label: "Expense" },
            { id: "advanced", label: "Advanced" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChangeTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === t.id
                ? "fy-primary text-[#f2f8f4]"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* RECEIPT */}
      {activeTab === "receipt" && (
        <div className="space-y-4">
          <div className="inline-flex rounded-full bg-card p-1 text-xs font-semibold shadow-2xs">
            {(
              [
                { id: "patient", label: "From patient" },
                { id: "other", label: "Other receipt" },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setReceiptKind(k.id)}
                className={`rounded-full px-4 py-1.5 transition ${
                  receiptKind === k.id ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
              {receiptKind === "patient" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(rcAmount) || 0;
                    if (!rcPatientId || amt <= 0) return;
                    const created = recordPatientReceipt({
                      patientId: rcPatientId,
                      amount: amt,
                      mode: rcMode,
                    });
                    if (created) {
                      setRcAmount("");
                      onToast(`Receipt ${created.receiptNumber} saved (${money(amt)})`);
                    }
                  }}
                  className="space-y-4 text-xs"
                >
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Receive from a patient</h3>
                    <p className="text-muted-foreground">Settles their unpaid bills, oldest first.</p>
                  </div>
                  <SelectField
                    label="Patient (UHID, name or mobile) *"
                    value={rcPatientId}
                    placeholder=""
                    onChange={setRcPatientId}
                    options={patients.map((p) => ({
                      value: p.id,
                      label: `${p.fullName} (${p.uhid}) · Due ${money(p.balanceDue)}`,
                    }))}
                  />
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--fy-text)]">
                      Amount received *
                    </label>
                    <Input
                      type="number"
                      min={1}
                      required
                      value={rcAmount}
                      onChange={(e) => setRcAmount(e.target.value)}
                      placeholder="0"
                      className="border-border bg-muted"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--fy-text)]">Payment mode</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {PAY_MODES.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setRcMode(m)}
                          className={`rounded-full py-1.5 font-semibold ${
                            rcMode === m ? "fy-primary text-[#f2f8f4]" : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button type="submit" className="w-full">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Receive (Ctrl+S)</span>
                  </Button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(otherAmount) || 0;
                    if (amt <= 0) return;
                    const created = recordOtherReceipt({
                      sourceType: otherSourceType,
                      ledgerName: otherLedger,
                      receivedInto: otherInto,
                      amount: amt,
                      date: otherDate,
                      reference: otherRef,
                      narration: otherNarration,
                    });
                    setOtherAmount("");
                    setOtherLedger("");
                    setOtherRef("");
                    setOtherNarration("");
                    onToast(`Saved receipt ${created.receiptNumber}`);
                  }}
                  className="space-y-3.5 text-xs"
                >
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Other receipt</h3>
                    <p className="text-muted-foreground">
                      Other income, capital, a loan taken, or a supplier refund.
                    </p>
                  </div>
                  <div className="inline-flex rounded-full bg-muted p-1 font-semibold">
                    {(
                      [
                        { id: "income", label: "Income / capital / loan" },
                        { id: "refund", label: "Supplier refund" },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setOtherSourceType(s.id)}
                        className={`rounded-full px-3 py-1 ${
                          otherSourceType === s.id
                            ? "fy-primary text-[#f2f8f4]"
                            : "text-muted-foreground"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <Input
                    value={otherLedger}
                    onChange={(e) => setOtherLedger(e.target.value)}
                    placeholder="From ledger (e.g. Other income, Capital, Loan)"
                    className="border-border bg-muted"
                  />
                  <AccountSwitch value={otherInto} onChange={setOtherInto} cashInHand={cashInHand} bankBalance={bankBalance} currencySymbol={config.currencySymbol} />
                  <div className="grid grid-cols-2 gap-2.5">
                    <Input
                      type="number"
                      min={1}
                      required
                      value={otherAmount}
                      onChange={(e) => setOtherAmount(e.target.value)}
                      placeholder="Amount *"
                      className="border-border bg-muted"
                    />
                    <Input
                      type="date"
                      value={otherDate}
                      onChange={(e) => setOtherDate(e.target.value)}
                      className="border-border bg-muted"
                    />
                  </div>
                  <Input
                    value={otherRef}
                    onChange={(e) => setOtherRef(e.target.value)}
                    placeholder="Reference (cheque / UTR / bill no.)"
                    className="border-border bg-muted"
                  />
                  <Input
                    value={otherNarration}
                    onChange={(e) => setOtherNarration(e.target.value)}
                    placeholder="Narration (optional)"
                    className="border-border bg-muted"
                  />
                  <Button type="submit" className="w-full">Save receipt (Ctrl+S)</Button>
                </form>
              )}
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
              <h3 className="mb-3 text-sm font-bold text-foreground">
                {receiptKind === "patient" ? "Recent patient receipts" : "Other receipts"}
              </h3>
              <AppTable
                data={receiptKind === "patient" ? patientReceipts : otherReceipts}
                columns={receiptCols}
                rowKey={(r) => r.id}
                emptyIcon={<Receipt className="h-7 w-7 opacity-40" />}
                emptyMessage="No vouchers yet."
              />
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT */}
      {activeTab === "payment" && (
        <div className="space-y-4">
          <div className="inline-flex rounded-full bg-card p-1 text-xs font-semibold shadow-2xs">
            {(
              [
                { id: "supplier", label: "To supplier" },
                { id: "other", label: "Other payment" },
              ] as const
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setPayKind(k.id)}
                className={`rounded-full px-4 py-1.5 transition ${
                  payKind === k.id ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(payAmount) || 0;
                  if (amt <= 0) return;
                  if (payKind === "supplier") {
                    recordSupplierPayment({
                      supplierId,
                      paidFrom: payFrom,
                      amount: amt,
                      date: payDate,
                      reference: payRef,
                      narration: payNarration,
                    });
                  } else {
                    recordOtherPayment({
                      ledgerName: payLedger || "Other payment",
                      paidFrom: payFrom,
                      amount: amt,
                      date: payDate,
                      reference: payRef,
                      narration: payNarration,
                    });
                  }
                  setPayAmount("");
                  setPayRef("");
                  setPayNarration("");
                  onToast(`Saved payment voucher (${money(amt)})`);
                }}
                className="space-y-3.5 text-xs"
              >
                <h3 className="text-sm font-bold text-foreground">
                  {payKind === "supplier" ? "Pay a supplier" : "Other payment"}
                </h3>
                {payKind === "supplier" ? (
                  <SelectField
                    label="Supplier *"
                    value={supplierId}
                    placeholder=""
                    onChange={setSupplierId}
                    options={suppliers.map((s) => ({
                      value: s.id,
                      label: `${s.name} (Payable ${money(s.payableAmount)})`,
                    }))}
                  />
                ) : (
                  <Input
                    value={payLedger}
                    onChange={(e) => setPayLedger(e.target.value)}
                    placeholder="Paid for (ledger) *"
                    className="border-border bg-muted"
                  />
                )}
                <AccountSwitch value={payFrom} onChange={setPayFrom} cashInHand={cashInHand} bankBalance={bankBalance} currencySymbol={config.currencySymbol} />
                <div className="grid grid-cols-2 gap-2.5">
                  <Input
                    type="number"
                    min={1}
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="Amount *"
                    className="border-border bg-muted"
                  />
                  <Input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="border-border bg-muted"
                  />
                </div>
                <Input
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="Reference (cheque / UTR / bill no.)"
                  className="border-border bg-muted"
                />
                <Input
                  value={payNarration}
                  onChange={(e) => setPayNarration(e.target.value)}
                  placeholder="Narration (optional)"
                  className="border-border bg-muted"
                />
                <Button type="submit" className="w-full">Save payment (Ctrl+S)</Button>
              </form>
            </div>

            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
              <h3 className="mb-3 text-sm font-bold text-foreground">Payments</h3>
              <AppTable
                data={paymentVouchers}
                columns={voucherCols}
                rowKey={(v) => v.id}
                emptyMessage="No vouchers yet."
              />
            </div>
          </div>
        </div>
      )}

      {/* EXPENSE */}
      {activeTab === "expense" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-3.5 shadow-[var(--fy-shadow)]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Quick add:
            </span>
            {EXPENSE_QUICK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setExpCategory(cat);
                  setExpName(cat);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  expCategory === cat
                    ? "fy-primary text-[#f2f8f4]"
                    : "bg-muted text-foreground hover:bg-[var(--fy-soft)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = Number(expAmount) || 0;
                  if (amt <= 0 || !expName.trim()) return;
                  const created = recordExpense({
                    category: expCategory,
                    expenseName: expName,
                    paidFrom: expPaidFrom,
                    paidTo: expPaidTo,
                    amount: amt,
                    date: expDate,
                  });
                  setExpAmount("");
                  setExpPaidTo("");
                  onToast(`Saved expense ${created.voucherNumber}`);
                }}
                className="space-y-3.5 text-xs"
              >
                <h3 className="text-sm font-bold text-foreground">New expense</h3>
                <Input
                  required
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  placeholder="Expense (e.g. Electricity, Salary, Repairs)"
                  className="border-border bg-muted"
                />
                <AccountSwitch value={expPaidFrom} onChange={setExpPaidFrom} cashInHand={cashInHand} bankBalance={bankBalance} currencySymbol={config.currencySymbol} />
                <div className="grid grid-cols-2 gap-2.5">
                  <Input
                    type="number"
                    min={1}
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="Amount *"
                    className="border-border bg-muted"
                  />
                  <Input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="border-border bg-muted"
                  />
                </div>
                <Input
                  value={expPaidTo}
                  onChange={(e) => setExpPaidTo(e.target.value)}
                  placeholder="Paid to"
                  className="border-border bg-muted"
                />
                <Button type="submit" className="w-full">Save expense</Button>
              </form>
            </div>

            <div className="space-y-4 xl:col-span-7">
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Recent expenses</h3>
                    <p className="text-xs text-muted-foreground">
                      {expenses.length} vouchers · This month total {money(totalExpenseThisMonth)}
                    </p>
                  </div>
                  <input
                    type="text"
                    value={expSearch}
                    onChange={(e) => setExpSearch(e.target.value)}
                    placeholder="Search paid to, note or expense"
                    className="rounded-full bg-muted px-3.5 py-1.5 text-xs outline-none"
                  />
                </div>

                <div className="mt-4">
                  <AppTable
                    data={filteredExpenses}
                    columns={expenseCols}
                    rowKey={(e) => e.id}
                    emptyIcon={<Wallet className="h-7 w-7 opacity-40" />}
                    emptyMessage="No expenses this month yet."
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADVANCED (CONTRA & JOURNAL) */}
      {activeTab === "advanced" && (
        <div className="space-y-4">
          <div className="inline-flex rounded-full bg-card p-1 text-xs font-semibold shadow-2xs">
            {(
              [
                { id: "contra", label: "Contra (cash / bank)" },
                { id: "journal", label: "Journal" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAdvTab(t.id)}
                className={`rounded-full px-4 py-1.5 transition ${
                  advTab === t.id ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {advTab === "contra" ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const amt = Number(contraAmount) || 0;
                    if (amt <= 0 || contraFrom === contraTo) return;
                    recordContraEntry({
                      fromAccount: contraFrom,
                      toAccount: contraTo,
                      amount: amt,
                      date: contraDate,
                      reference: contraRef,
                      narration: contraNarration,
                    });
                    setContraAmount("");
                    onToast(`Saved contra (${money(amt)})`);
                  }}
                  className="space-y-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">Move money</h3>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setContraFrom("Cash in hand");
                          setContraTo("Bank & digital receipts");
                        }}
                        className="rounded-full bg-[var(--fy-soft)] px-2.5 py-1 font-semibold text-[var(--fy-text)]"
                      >
                        Deposit cash in bank
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setContraFrom("Bank & digital receipts");
                          setContraTo("Cash in hand");
                        }}
                        className="rounded-full bg-muted px-2.5 py-1 font-semibold text-foreground"
                      >
                        Withdraw cash
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">From (money goes out of)</label>
                    <AccountSwitch value={contraFrom} onChange={setContraFrom} cashInHand={cashInHand} bankBalance={bankBalance} currencySymbol={config.currencySymbol} />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">To (money comes into)</label>
                    <AccountSwitch value={contraTo} onChange={setContraTo} cashInHand={cashInHand} bankBalance={bankBalance} currencySymbol={config.currencySymbol} />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Input
                      type="number"
                      min={1}
                      required
                      value={contraAmount}
                      onChange={(e) => setContraAmount(e.target.value)}
                      placeholder="Amount *"
                      className="border-border bg-muted"
                    />
                    <Input
                      type="date"
                      value={contraDate}
                      onChange={(e) => setContraDate(e.target.value)}
                      className="border-border bg-muted"
                    />
                  </div>
                  <Input
                    value={contraRef}
                    onChange={(e) => setContraRef(e.target.value)}
                    placeholder="Reference"
                    className="border-border bg-muted"
                  />
                  <Input
                    value={contraNarration}
                    onChange={(e) => setContraNarration(e.target.value)}
                    placeholder="Narration"
                    className="border-border bg-muted"
                  />
                  <Button type="submit" className="w-full">
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Save contra (Ctrl+S)</span>
                  </Button>
                </form>
              </div>

              <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
                <h3 className="mb-3 text-sm font-bold text-foreground">Contra entries</h3>
                <AppTable
                  data={contraVouchers}
                  columns={voucherCols}
                  rowKey={(v) => v.id}
                  emptyMessage="No vouchers yet."
                />
              </div>
            </div>
          ) : (
            <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-foreground">Journal voucher</h3>
                  <p className="text-muted-foreground">Debit one ledger, credit another.</p>
                </div>
                <Input
                  type="date"
                  value={journalDate}
                  onChange={(e) => setJournalDate(e.target.value)}
                  className="w-40 border-border bg-muted"
                />
              </div>

              <div className="space-y-2.5">
                {journalLines.map((line, i) => (
                  <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <Input
                      value={line.ledger}
                      onChange={(e) =>
                        setJournalLines((prev) =>
                          prev.map((l, idx) => (idx === i ? { ...l, ledger: e.target.value } : l))
                        )
                      }
                      placeholder={`Ledger ${i + 1}`}
                      className="border-border bg-muted sm:col-span-6"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={line.debit}
                      onChange={(e) =>
                        setJournalLines((prev) =>
                          prev.map((l, idx) => (idx === i ? { ...l, debit: e.target.value } : l))
                        )
                      }
                      placeholder="Debit"
                      className="border-border bg-muted sm:col-span-2"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={line.credit}
                      onChange={(e) =>
                        setJournalLines((prev) =>
                          prev.map((l, idx) => (idx === i ? { ...l, credit: e.target.value } : l))
                        )
                      }
                      placeholder="Credit"
                      className="border-border bg-muted sm:col-span-2"
                    />
                    <Button
                      variant="secondary"
                      disabled={journalLines.length <= 2}
                      onClick={() =>
                        setJournalLines((prev) => prev.filter((_, idx) => idx !== i))
                      }
                      className="sm:col-span-2"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setJournalLines((prev) => [...prev, { ledger: "", debit: "", credit: "" }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add line</span>
                </Button>

                <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
                  <Input
                    value={journalNarration}
                    onChange={(e) => setJournalNarration(e.target.value)}
                    placeholder="Narration *"
                    className="max-w-xs border-border bg-muted"
                  />
                  <Button
                    onClick={() => {
                      const parsed = journalLines.map((l) => ({
                        ledger: l.ledger.trim(),
                        debit: Number(l.debit) || 0,
                        credit: Number(l.credit) || 0,
                      }));
                      const dr = parsed.reduce((s, l) => s + l.debit, 0);
                      const cr = parsed.reduce((s, l) => s + l.credit, 0);
                      if (dr <= 0 || dr !== cr || !journalNarration.trim()) {
                        onToast("Debit and Credit must balance and narration is required");
                        return;
                      }
                      recordJournalEntry({
                        date: journalDate,
                        lines: parsed,
                        narration: journalNarration,
                      });
                      setJournalLines([
                        { ledger: "", debit: "", credit: "" },
                        { ledger: "", debit: "", credit: "" },
                      ]);
                      setJournalNarration("");
                      onToast("Journal voucher saved");
                    }}
                  >
                    Save journal
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
