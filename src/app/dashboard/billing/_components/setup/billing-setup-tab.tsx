"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  ChevronRight,
  FolderTree,
  Landmark,
  Package,
  Plus,
  Search,
  Tags,
  Users,
  Wallet,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { SelectField } from "@/components/forms/form-fields";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBilling } from "@/features/billing/hooks/use-billing";
import {
  ACCOUNT_GROUPS_SEED,
  BILLING_SERVICES_MASTER,
  EXPENSE_QUICK_CATEGORIES,
} from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";
import type { AccountLedgerItem, AccountNature } from "@/types/hms.types";

type SetupCardId =
  | "hub"
  | "account-groups"
  | "ledgers"
  | "cash-bank"
  | "customers"
  | "suppliers"
  | "products"
  | "product-groups"
  | "product-categories"
  | "stores"
  | "expense-categories"
  | "expense-names";

const SETUP_SECTIONS: Array<{
  section: string;
  cards: Array<{
    id: Exclude<SetupCardId, "hub">;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    section: "Accounts",
    cards: [
      { id: "account-groups", title: "Account groups", desc: "Hierarchy of Assets, Liabilities, Capital, Income & Expenses.", icon: FolderTree },
      { id: "ledgers", title: "Ledgers", desc: "Built-in and custom ledgers with opening & closing Dr/Cr balances.", icon: BookOpen },
      { id: "cash-bank", title: "Cash & bank", desc: "Cash drawers, UPI terminals & hospital bank accounts.", icon: Landmark },
    ],
  },
  {
    section: "Parties",
    cards: [
      { id: "customers", title: "Customers (patients)", desc: "Permanent UHIDs, dues limits & receivable ledgers.", icon: Users },
      { id: "suppliers", title: "Suppliers", desc: "Pharmacy & surgical distributors with payable balances.", icon: Building2 },
    ],
  },
  {
    section: "Products & stores",
    cards: [
      { id: "products", title: "Products", desc: "Products sold and bought, with GST and HSN.", icon: Package },
      { id: "product-groups", title: "Product groups", desc: "Medicines, consumables & surgical kits.", icon: Tags },
      { id: "product-categories", title: "Product categories", desc: "Schedules & tax classification.", icon: Tags },
      { id: "stores", title: "Stores", desc: "Main Pharmacy, OT Store & Nursing Sub-Stores.", icon: Building2 },
    ],
  },
  {
    section: "Expenses",
    cards: [
      { id: "expense-categories", title: "Expense categories", desc: "Staff, utilities, equipment AMC & overheads.", icon: Wallet },
      { id: "expense-names", title: "Expense names", desc: "Quick-add ledger names for cashiers.", icon: Wallet },
    ],
  },
];

export function BillingSetupTab({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const {
    config,
    accountLedgers,
    patients,
    suppliers,
    cashInHand,
    bankBalance,
    addCustomLedger,
  } = useBilling();

  const [view, setView] = useState<SetupCardId>("hub");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [natureFilter, setNatureFilter] = useState<"All" | AccountNature>("All");
  const [addLedgerOpen, setAddLedgerOpen] = useState(false);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [nature, setNature] = useState<AccountNature>("Expenses");
  const [groupName, setGroupName] = useState("Indirect Admin & Utilities");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [openingSide, setOpeningSide] = useState<"Dr" | "Cr">("Dr");

  const money = (n: number) =>
    formatMoney(Math.round(n * 100) / 100, config.currencySymbol);

  const filteredLedgers = useMemo(() => {
    const q = ledgerSearch.trim().toLowerCase();
    return accountLedgers.filter((l) => {
      if (natureFilter !== "All" && l.nature !== natureFilter) return false;
      if (q && !`${l.name} ${l.code} ${l.groupName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [accountLedgers, ledgerSearch, natureFilter]);

  if (view === "hub") {
    return (
      <div className="mx-auto max-w-[1440px] space-y-6">
        <PageHeader
          title="Accounts Setup"
          subtitle="Account groups, chart of ledgers, cash & bank accounts, parties, products & GST slabs"
        />

        {SETUP_SECTIONS.map((sec) => (
          <section key={sec.section} className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {sec.section}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sec.cards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setView(card.id)}
                    className="flex items-center justify-between gap-3 rounded-[20px] bg-card p-4 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-foreground">{card.title}</div>
                        <div className="line-clamp-2 text-[11px] text-muted-foreground">
                          {card.desc}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    );
  }

  const backButton = (
    <Button variant="secondary" onClick={() => setView("hub")}>
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>Setup hub</span>
    </Button>
  );

  if (view === "account-groups") {
    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Account groups"
          subtitle="Structured chart-of-accounts hierarchy"
          actions={backButton}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(["Assets", "Liabilities", "Capital", "Income", "Expenses"] as AccountNature[]).map((n) => {
            const count = ACCOUNT_GROUPS_SEED.filter((g) => g.nature === n).length;
            return (
              <div key={n} className="rounded-[20px] bg-card p-4 shadow-[var(--fy-shadow)]">
                <div className="text-xs text-muted-foreground">{n}</div>
                <div className="mt-1 text-lg font-bold text-foreground">{count} groups</div>
              </div>
            );
          })}
        </div>
        <div className="divide-y divide-border/70 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] text-xs">
          {ACCOUNT_GROUPS_SEED.map((g) => (
            <div key={g.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">{g.name}</div>
                <div className="text-muted-foreground">
                  {g.nature} · {g.ledgerCount} ledger(s)
                </div>
              </div>
              <span className="font-bold text-foreground">
                {money(g.balance)} {g.side}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === "ledgers") {
    const cols: AppTableColumn<AccountLedgerItem>[] = [
      {
        key: "ledger",
        header: "Ledger",
        render: (l) => (
          <div className="flex items-center gap-2">
            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">{l.code}</span>
            <span className="font-bold text-foreground">{l.name}</span>
            {l.builtIn && <StatusBadge label="built-in" tone="slate" />}
          </div>
        ),
      },
      { key: "nature", header: "Type", render: (l) => l.nature },
      {
        key: "opening",
        header: "Opening",
        render: (l) => `${money(l.openingBalance)} ${l.openingSide}`,
      },
      {
        key: "current",
        header: "Balance today",
        render: (l) => (
          <span className="font-bold text-foreground">
            {money(l.currentBalance)} {l.currentSide}
          </span>
        ),
      },
      { key: "group", header: "Group", render: (l) => l.groupName },
    ];

    return (
      <div className="mx-auto max-w-[1440px] space-y-5">
        <PageHeader
          title="Ledgers"
          subtitle="Built-in & custom accounting ledgers"
          actions={
            <div className="flex gap-2">
              {backButton}
              <Button onClick={() => setAddLedgerOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add ledger</span>
              </Button>
            </div>
          }
        />

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full bg-muted px-4 py-2">
              <Search className="h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search ledger, code or group"
                className="w-full bg-transparent text-xs outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", "Assets", "Liabilities", "Capital", "Income", "Expenses"] as const).map(
                (nat) => (
                  <button
                    key={nat}
                    type="button"
                    onClick={() => setNatureFilter(nat)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      natureFilter === nat
                        ? "fy-primary text-[#f2f8f4]"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {nat}
                  </button>
                )
              )}
            </div>
          </div>

          <AppTable data={filteredLedgers} columns={cols} rowKey={(l) => l.id} />
        </div>

        {addLedgerOpen && (
          <AppFormModal
            open
            onClose={() => setAddLedgerOpen(false)}
            title="Add ledger"
            maxWidth="max-w-md"
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!code.trim() || !name.trim()) return;
                addCustomLedger({
                  code,
                  name,
                  nature,
                  groupName,
                  openingBalance: Number(openingBalance) || 0,
                  openingSide,
                });
                setCode("");
                setName("");
                setAddLedgerOpen(false);
                onToast(`Added ledger ${name}`);
              }}
              className="space-y-3.5 p-5 text-xs"
            >
              <div className="grid grid-cols-3 gap-2">
                <Input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Code *"
                  className="border-border bg-muted"
                />
                <Input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ledger name *"
                  className="col-span-2 border-border bg-muted"
                />
              </div>
              <SelectField
                label="Nature"
                value={nature}
                placeholder=""
                onChange={(v) => setNature(v as AccountNature)}
                options={["Assets", "Liabilities", "Capital", "Income", "Expenses"]}
              />
              <SelectField
                label="Group"
                value={groupName}
                placeholder=""
                onChange={setGroupName}
                options={ACCOUNT_GROUPS_SEED.map((g) => g.name)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  placeholder="Opening balance"
                  className="border-border bg-muted"
                />
                <SelectField
                  value={openingSide}
                  placeholder=""
                  onChange={(v) => setOpeningSide(v as "Dr" | "Cr")}
                  options={["Dr", "Cr"]}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setAddLedgerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save ledger</Button>
              </div>
            </form>
          </AppFormModal>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={
          view === "cash-bank"
            ? "Cash & bank accounts"
            : view === "products"
            ? "Products & services (GST & HSN)"
            : view === "customers"
            ? "Customers (Patients)"
            : view === "suppliers"
            ? "Suppliers"
            : "Master configuration"
        }
        subtitle="Configured account & tariff masters"
        actions={backButton}
      />

      <div className="divide-y divide-border/70 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] text-xs">
        {view === "cash-bank" ? (
          <>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">Cash in hand (Main Counter)</div>
                <div className="text-muted-foreground">Ledger 1000 · Cash account</div>
              </div>
              <span className="font-bold text-[var(--fy-text)]">{money(cashInHand)} Cr</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">Bank &amp; digital receipts</div>
                <div className="text-muted-foreground">Ledger 1010 · UPI / Card settlement</div>
              </div>
              <span className="font-bold text-[var(--fy-text)]">{money(bankBalance)} Cr</span>
            </div>
          </>
        ) : view === "products" ? (
          BILLING_SERVICES_MASTER.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">{s.name}</div>
                <div className="text-muted-foreground">
                  {s.category} · GST {s.gstPercent}%
                </div>
              </div>
              <span className="font-bold text-foreground">{money(s.defaultRate)}</span>
            </div>
          ))
        ) : view === "customers" ? (
          patients.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">{p.fullName}</div>
                <div className="text-muted-foreground">
                  {p.uhid} · {p.mobile}
                </div>
              </div>
              <span className="font-bold text-foreground">
                Due {money(p.balanceDue)}
              </span>
            </div>
          ))
        ) : view === "suppliers" ? (
          suppliers.map((s) => (
            <div key={s.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-foreground">{s.name}</div>
                <div className="text-muted-foreground">{s.category}</div>
              </div>
              <span className="font-bold text-[var(--fy-rose)]">
                Payable {money(s.payableAmount)}
              </span>
            </div>
          ))
        ) : (
          EXPENSE_QUICK_CATEGORIES.map((cat) => (
            <div key={cat} className="flex items-center justify-between py-3">
              <span className="font-bold text-foreground">{cat}</span>
              <StatusBadge label="Active" tone="green" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
