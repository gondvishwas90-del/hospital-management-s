"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  BarChart3,
  BedDouble,
  Bell,
  BriefcaseMedical,
  Calendar,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  CloudCheck,
  Compass,
  FlaskConical,
  Headset,
  HeartPulse,
  HelpCircle,
  Hourglass,
  KeyRound,
  Keyboard,
  Languages,
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  Microscope,
  PackagePlus,
  PhoneCall,
  Pill,
  PlayCircle,
  Plus,
  QrCode,
  Search,
  SlidersHorizontal,
  UserCheck,
  UserX,
  Wallet,
  X,
} from "lucide-react";
import {
  NAV_ITEMS,
  STATUS_BELL_ITEMS,
  type NavItemId,
  type StatusBellItem,
} from "@/lib/hms-data";
import { getNavLabel, t } from "@/lib/hms-i18n";
import { useHms } from "./HmsContext";
import { HmsModals } from "./HmsModals";

const NAV_ICONS: Record<NavItemId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutGrid,
  reception: Headset,
  doctor: BriefcaseMedical,
  ipd: BedDouble,
  billing: Wallet,
  pharmacy: PackagePlus,
  laboratory: Microscope,
  reports: BarChart3,
  setup: SlidersHorizontal,
};

function StatusRowIcon({ icon, tone }: Pick<StatusBellItem, "icon" | "tone">) {
  const toneClasses: Record<StatusBellItem["tone"], string> = {
    amber: "text-amber-500",
    green: "text-emerald-500",
    blue: "text-blue-600",
    rose: "text-rose-500",
    purple: "text-violet-600",
    red: "text-red-500",
    slate: "text-slate-500",
  };
  const cls = `h-4 w-4 shrink-0 ${toneClasses[tone]}`;
  switch (icon) {
    case "hourglass":
      return <Hourglass className={cls} />;
    case "verified":
      return <CheckCircle2 className={cls} />;
    case "microscope":
      return <Microscope className={cls} />;
    case "flask":
      return <FlaskConical className={cls} />;
    case "qr":
      return <QrCode className={cls} />;
    case "phone":
      return <PhoneCall className={cls} />;
    case "alert":
      return <AlertTriangle className={cls} />;
    case "calendar":
      return <CalendarCheck2 className={cls} />;
    case "rx":
      return <Pill className={cls} />;
    case "box":
      return <Archive className={cls} />;
    case "rounds":
      return <ClipboardCheck className={cls} />;
    case "vitals":
      return <HeartPulse className={cls} />;
    case "nurse":
      return <UserX className={cls} />;
    case "admission":
      return <UserCheck className={cls} />;
    case "bed":
      return <BedDouble className={cls} />;
  }
}

function StatusBadgeTone({ tone }: { tone: StatusBellItem["tone"] }) {
  const map: Record<StatusBellItem["tone"], string> = {
    amber: "bg-amber-100/90 text-amber-700",
    green: "bg-emerald-100/90 text-emerald-700",
    blue: "bg-blue-100/90 text-blue-700",
    rose: "bg-rose-100/90 text-rose-700",
    purple: "bg-violet-100/90 text-violet-700",
    red: "bg-red-100/90 text-red-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return map[tone];
}

export function HmsShell({
  pageTitle,
  breadcrumbTrail,
  activeNav,
  children,
}: {
  pageTitle: string;
  breadcrumbTrail?: string;
  activeNav: NavItemId;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const {
    locale,
    setLocale,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    setSearchOpen,
    setChecklistOpen,
    setShortcutsOpen,
    setAllToursOpen,
    setChangePasswordOpen,
    setTourStep,
    signedOut,
    setSignedOut,
  } = useHms();

  const [openMenu, setOpenMenu] = useState<"help" | "status" | "user" | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (signedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C1322] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-7 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B5FD9] text-white shadow-sm">
              <Plus className="h-6 w-6 stroke-[2.75]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">HMS</h1>
              <p className="text-xs text-slate-500">Hospital Management System</p>
            </div>
          </div>
          <p className="mt-5 text-sm text-slate-600">
            You signed out of <span className="font-medium text-slate-900">admin@hms.local</span>.
          </p>
          <button
            type="button"
            onClick={() => setSignedOut(false)}
            className="mt-5 w-full rounded-xl bg-[#1B5FD9] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1550BA]"
          >
            Sign back in as System Administrator
          </button>
        </div>
      </div>
    );
  }

  const sections: Array<Array<(typeof NAV_ITEMS)[number]>> = [
    NAV_ITEMS.filter((i) => i.section === "main"),
    NAV_ITEMS.filter((i) => i.section === "clinical"),
    NAV_ITEMS.filter((i) => i.section === "operations"),
    NAV_ITEMS.filter((i) => i.section === "admin"),
  ];

  const totalBellCount = 67;

  const renderNavContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0C1322] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          href="/"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className="flex items-center gap-3 overflow-hidden"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1B5FD9] text-white shadow-sm">
            <Plus className="h-5 w-5 stroke-[2.8]" />
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <span className="truncate text-[17px] font-bold tracking-tight text-white">
              {t(locale, "brand.name")}
            </span>
          )}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Primary">
        {sections.map((group, idx) => (
          <div key={idx}>
            {idx > 0 && <div className="my-3 border-t border-white/10" />}
            <ul className="space-y-1">
              {group.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive =
                  item.id === activeNav ||
                  (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => isMobile && setMobileMenuOpen(false)}
                      title={sidebarCollapsed && !isMobile ? getNavLabel(locale, item.id) : undefined}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition ${
                        isActive
                          ? "bg-[#16294A] text-white shadow-[inset_0_0_0_1px_rgba(59,130,246,0.22)]"
                          : "text-slate-300/85 hover:bg-white/5 hover:text-white"
                      } ${sidebarCollapsed && !isMobile ? "justify-center px-2" : ""}`}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition ${
                          isActive
                            ? "text-[#4D8DF6]"
                            : "text-slate-400 group-hover:text-slate-200"
                        }`}
                      />
                      {(!sidebarCollapsed || isMobile) && (
                        <span className="truncate">{getNavLabel(locale, item.id)}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom User Card */}
      <div className="border-t border-white/10 p-3">
        <div
          className={`flex items-center gap-2.5 rounded-xl px-2 py-2 ${
            sidebarCollapsed && !isMobile ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B5FD9] text-xs font-bold text-white">
              SA
            </div>
            {(!sidebarCollapsed || isMobile) && (
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-white">
                  {t(locale, "user.name")}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {t(locale, "user.role")}
                </div>
              </div>
            )}
          </div>
          {(!sidebarCollapsed || isMobile) && (
            <button
              type="button"
              onClick={() => setSignedOut(true)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              title={t(locale, "user.signOut")}
              aria-label={t(locale, "user.signOut")}
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          sidebarCollapsed ? "w-[74px]" : "w-[236px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw]">
            {renderNavContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 sm:px-6">
          {/* Left: Hamburger + Title & Breadcrumb */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileMenuOpen(true);
                } else {
                  toggleSidebarCollapsed();
                }
              }}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold leading-tight text-slate-900">
                {pageTitle}
              </h1>
              <div className="truncate text-[11.5px] text-slate-400">
                <Link href="/" className="hover:text-slate-600">
                  {t(locale, "breadcrumb.home")}
                </Link>{" "}
                / <span>{breadcrumbTrail ?? pageTitle}</span>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div ref={popoverRef} className="relative flex items-center gap-2 sm:gap-3">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white md:flex"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="max-w-[140px] truncate">
                {t(locale, "search.placeholder")}
              </span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                Ctrl K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Date Pill */}
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-700 sm:flex">
              <Calendar className="h-3.5 w-3.5 text-blue-600" />
              <span>24 Dec 2026</span>
            </div>

            {/* Online Sync Icon */}
            <div
              className="hidden rounded-lg p-1.5 text-emerald-600 sm:flex"
              title="Connected & synced"
            >
              <CloudCheck className="h-5 w-5" />
            </div>

            {/* Help Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "help" ? null : "help"))}
                className={`rounded-lg p-1.5 transition ${
                  openMenu === "help"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
                aria-label="Help and language"
              >
                <HelpCircle className="h-5 w-5" />
              </button>

              {openMenu === "help" && (
                <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                  <div className="px-4 py-2 text-sm font-bold text-slate-900">
                    {t(locale, "help.title")}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setTourStep(0);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <PlayCircle className="h-4 w-4 text-blue-600" />
                    <span>{t(locale, "help.tourScreen")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setAllToursOpen(true);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <Compass className="h-4 w-4 text-blue-600" />
                    <span>{t(locale, "help.allTours")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setShortcutsOpen(true);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <Keyboard className="h-4 w-4 text-blue-600" />
                    <span>{t(locale, "help.shortcuts")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setChecklistOpen(true);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <ListChecks className="h-4 w-4 text-blue-600" />
                    <span>{t(locale, "help.checklist")}</span>
                  </button>
                  <div className="my-1.5 border-t border-slate-100" />
                  <div className="px-4 py-1.5 text-[11px] font-bold tracking-wider text-slate-400">
                    {t(locale, "help.language")}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLocale("en");
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-3">
                      <Languages className="h-4 w-4 text-blue-600" />
                      <span>English</span>
                    </span>
                    {locale === "en" && <Check className="h-4 w-4 text-emerald-600" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLocale("mr");
                      setOpenMenu(null);
                    }}
                    className="flex w-full items-center justify-between px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <span className="flex items-center gap-3">
                      <Languages className="h-4 w-4 text-blue-600" />
                      <span>मराठी</span>
                    </span>
                    {locale === "mr" && <Check className="h-4 w-4 text-emerald-600" />}
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "status" ? null : "status"))}
                className={`relative rounded-lg p-1.5 transition ${
                  openMenu === "status"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
                aria-label="Operational status alerts"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                  {totalBellCount}
                </span>
              </button>

              {openMenu === "status" && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-[330px]">
                  <div className="border-b border-slate-100 px-4 py-3 text-sm font-bold text-slate-900">
                    {t(locale, "status.title")}
                  </div>
                  <div className="max-h-[72vh] divide-y divide-slate-50 overflow-y-auto py-1">
                    {STATUS_BELL_ITEMS.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] text-slate-700 transition hover:bg-slate-50"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <StatusRowIcon icon={item.icon} tone={item.tone} />
                          <span className="leading-snug">{item.label}</span>
                        </span>
                        <span
                          className={`inline-flex h-6 min-w-[26px] shrink-0 items-center justify-center rounded-full px-2 text-xs font-semibold ${StatusBadgeTone({
                            tone: item.tone,
                          })}`}
                        >
                          {item.count}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "user" ? null : "user"))}
                className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-1.5 transition hover:bg-slate-100"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B5FD9] text-xs font-bold text-white">
                  SA
                </div>
                <div className="hidden text-left sm:block">
                  <div className="text-[12.5px] font-semibold leading-tight text-slate-900">
                    {t(locale, "user.name")}
                  </div>
                  <div className="text-[11px] leading-tight text-slate-500">
                    {t(locale, "user.role")}
                  </div>
                </div>
                <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
              </button>

              {openMenu === "user" && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <div className="text-sm font-bold text-slate-900">
                      {t(locale, "user.name")}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t(locale, "user.email")}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setChangePasswordOpen(true);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-50"
                  >
                    <KeyRound className="h-4 w-4 text-slate-500" />
                    <span>{t(locale, "user.changePassword")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      setSignedOut(true);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50/70"
                  >
                    <LogOut className="h-4 w-4 text-rose-600" />
                    <span>{t(locale, "user.signOut")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      <HmsModals />
    </div>
  );
}
