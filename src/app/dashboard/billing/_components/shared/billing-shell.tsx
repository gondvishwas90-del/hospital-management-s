"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  BedDouble,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FilePlus2,
  HelpCircle,
  LayoutGrid,
  Package,
  Plus,
  Receipt,
  RefreshCcw,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { HmsModals } from "@/app/dashboard/_components/hms-modals";
import { usePreferences } from "@/contexts/preferences-context";
import { useBilling } from "@/features/billing/hooks/use-billing";
import type { BillingScreenId, MoneyInOutTab } from "@/features/billing/types/billing.types";
import { makeInitials } from "@/lib/utils";

interface BillingNavItem {
  id: BillingScreenId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_ITEMS: BillingNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "new-bill", label: "New bill", icon: FilePlus2 },
  { id: "money-inout", label: "Money in / out", icon: ArrowLeftRight },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "setup", label: "Setup", icon: SlidersHorizontal },
];

const MORE_ITEMS: Array<{ group: string; id: BillingScreenId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { group: "Bills", id: "all-bills", label: "All bills", icon: Receipt },
  { group: "Bills", id: "ipd-billing", label: "IPD Billing", icon: BedDouble },
  { group: "Bills", id: "outstanding", label: "Outstanding", icon: Users },
  { group: "Sales & purchase", id: "sale", label: "Sale", icon: ShoppingCart },
  { group: "Sales & purchase", id: "sale-return", label: "Sale return", icon: RefreshCcw },
  { group: "Sales & purchase", id: "purchase", label: "Purchase", icon: Package },
  { group: "Sales & purchase", id: "purchase-return", label: "Purchase return", icon: RefreshCcw },
  { group: "Stock", id: "stock-summary", label: "Stock summary", icon: Package },
  { group: "Stock", id: "stock-movement", label: "Stock movement", icon: ArrowLeftRight },
  { group: "Stock", id: "stock-transfer", label: "Stock transfer", icon: ArrowLeftRight },
];

const SCREEN_TITLES: Record<BillingScreenId, string> = {
  dashboard: "Dashboard",
  today: "Today",
  "new-bill": "New bill",
  "money-inout": "Money in / out",
  "all-bills": "All bills",
  "ipd-billing": "IPD Billing",
  outstanding: "Outstanding",
  sale: "Sale",
  "sale-return": "Sale return",
  purchase: "Purchase",
  "purchase-return": "Purchase return",
  "stock-summary": "Stock summary",
  "stock-movement": "Stock movement",
  "stock-transfer": "Stock transfer",
  reports: "Reports",
  setup: "Setup",
};

export function BillingShell({
  activeScreen,
  onSelectScreen,
  onQuickJump,
  children,
}: {
  activeScreen: BillingScreenId;
  onSelectScreen: (screen: BillingScreenId) => void;
  onQuickJump: (screen: BillingScreenId, subTab?: MoneyInOutTab) => void;
  children: React.ReactNode;
}) {
  const { config, theme, accent } = useBilling();
  const { effectivePrefs } = usePreferences();
  const [collapsed, setCollapsed] = useState(
    activeScreen === "new-bill" ||
      effectivePrefs.layout.sidebarBehavior === "collapsed" ||
      effectivePrefs.layout.navStyle === "icon-only"
  );
  const [moreOpen, setMoreOpen] = useState(true);
  const [navSearch, setNavSearch] = useState("");
  const widthMap = {
    compact: "max-w-[1180px]",
    standard: "max-w-[1440px]",
    wide: "max-w-[100rem]",
    full: "max-w-none",
  } as const;
  const maxWidthClass = widthMap[effectivePrefs.layout.contentWidth];
  const sidebarOnRight = effectivePrefs.layout.sidebarPosition === "right";
  const showLabel = !collapsed && effectivePrefs.layout.navStyle !== "icon-only";

  const q = navSearch.trim().toLowerCase();
  const filteredPrimary = PRIMARY_ITEMS.filter(
    (i) => !q || i.label.toLowerCase().includes(q)
  );
  const filteredMore = MORE_ITEMS.filter(
    (i) => !q || i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
  );

  return (
    <div
      className={`fy-root ${theme === "dark" ? "fy-dark" : ""} min-h-screen w-full bg-background text-foreground`}
      style={{ "--fy-a": accent } as React.CSSProperties}
    >
      <div
        className={`mx-auto flex min-h-[100dvh] w-full ${maxWidthClass} gap-[14px] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden ${
          sidebarOnRight ? "lg:flex-row-reverse" : ""
        }`}
      >
        {/* Dedicated Billing & Accounts Left Sidebar */}
        <aside
          className={`hidden shrink-0 transition-all duration-200 lg:block ${
            !showLabel ? "w-[82px]" : "w-[248px]"
          }`}
        >
          <div className="fy-scroll fy-shell-sidebar flex h-full flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-muted pb-4 pt-5">
            <div className="flex items-center justify-between gap-2 px-5">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="fy-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]">
                  <Wallet className="h-5 w-5" />
                </div>
                {!collapsed && (
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-foreground">
                      Billing &amp; Accounts
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {config.hospitalName}
                    </div>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                className="rounded-full p-1 text-muted-foreground hover:bg-card hover:text-foreground"
                aria-label="Toggle billing sidebar"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            </div>

            {!collapsed && (
              <div className="mt-4 px-4">
                <div className="flex items-center gap-2 rounded-full bg-card px-3 py-2 text-xs shadow-2xs">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={navSearch}
                    onChange={(e) => setNavSearch(e.target.value)}
                    placeholder="Find a screen..."
                    className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
                  />
                </div>
              </div>
            )}

            <nav className="mt-4 flex-1 space-y-1 px-2" aria-label="Billing navigation">
              {filteredPrimary.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectScreen(item.id)}
                    title={item.label}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[13.5px] font-medium transition ${
                      active
                        ? "fy-primary text-[#f2f8f4]"
                        : "text-muted-foreground hover:bg-card hover:text-foreground"
                    } ${collapsed ? "justify-center px-2" : ""}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}

              {/* Expandable More Accordion */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setMoreOpen((m) => !m)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:bg-card hover:text-foreground ${
                    collapsed ? "justify-center px-2" : ""
                  }`}
                >
                  <span>{collapsed ? "•••" : "More"}</span>
                  {!collapsed &&
                    (moreOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ))}
                </button>

                {moreOpen && (
                  <div className="mt-1 space-y-1">
                    {filteredMore.map((m) => {
                      const Icon = m.icon;
                      const active = activeScreen === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onSelectScreen(m.id)}
                          title={m.label}
                          className={`flex w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-[13px] font-medium transition ${
                            active
                              ? "fy-primary text-[#f2f8f4]"
                              : "text-muted-foreground hover:bg-card hover:text-foreground"
                          } ${collapsed ? "justify-center px-2" : ""}`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!collapsed && <span className="truncate">{m.label}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            <div className="mt-4 space-y-2 border-t border-border px-4 pt-3">
              {!collapsed && (
                <div className="flex items-center gap-2.5 text-xs">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#b3f6ff] font-bold text-[#002429]">
                    {makeInitials(config.adminName)}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-foreground">
                      {config.adminName}
                    </div>
                    <div className="truncate text-[10.5px] text-muted-foreground">
                      {config.adminRole}
                    </div>
                  </div>
                </div>
              )}

              <Link
                href="/dashboard"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {!collapsed && <span>Back to hospital</span>}
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Column */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
          <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 rounded-[22px] bg-muted px-4 py-3 sm:rounded-[26px]">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="rounded-full bg-card p-2 text-foreground shadow-2xs hover:bg-[var(--fy-soft)] lg:hidden"
                aria-label="Back to hospital"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div>
                <div className="text-sm font-bold leading-tight text-foreground">
                  {SCREEN_TITLES[activeScreen]}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Billing &amp; Accounts › Overview
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickJump("new-bill")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                <span>Bill</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickJump("money-inout", "receipt")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
              >
                <Receipt className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                <span>Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickJump("money-inout", "expense")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
              >
                <Wallet className="h-3.5 w-3.5 text-[var(--fy-amber)]" />
                <span>Expense</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectScreen("dashboard")}
                className="hidden h-9 w-9 place-items-center rounded-full bg-card text-muted-foreground hover:text-foreground sm:grid"
                title="Billing overview"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1 rounded-full bg-[var(--fy-rose-bg)] px-3 text-xs font-semibold text-[var(--fy-rose)] hover:brightness-95"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Close</span>
              </Link>
            </div>
          </header>

          {/* Mobile Screen Switcher Strip */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {[...PRIMARY_ITEMS.slice(0, 4), ...MORE_ITEMS.slice(0, 3)].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  activeScreen === item.id
                    ? "fy-primary text-[#f2f8f4]"
                    : "bg-card text-muted-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <main className="fy-scroll min-w-0 flex-1 rounded-[22px] bg-muted px-3 pb-10 pt-5 sm:rounded-[26px] sm:px-6 lg:min-h-0 lg:overflow-y-auto">
            {effectivePrefs.accessibility.reducedMotion ? (
              children
            ) : (
              <motion.div
                key={activeScreen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, ease: "easeOut" }}
              >
                {children}
              </motion.div>
            )}
          </main>
        </div>
      </div>

      <HmsModals />
    </div>
  );
}
