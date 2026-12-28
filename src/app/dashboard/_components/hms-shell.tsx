"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig, useAnimate, useReducedMotion } from "motion/react";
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
  Ellipsis,
  Flag,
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
  Moon,
  PackagePlus,
  PhoneCall,
  Pill,
  PlayCircle,
  Plus,
  QrCode,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  UserCheck,
  UserX,
  Wallet,
  X,
} from "lucide-react";
import { E_OUT } from "@/components/ui/fernly-primitives";
import { HMS_ACCENTS, useHms } from "@/contexts/hms-context";
import { usePreferences } from "@/contexts/preferences-context";
import {
  getNavLabel,
  NAV_ITEMS,
  STATUS_BELL_ITEMS,
  translate,
} from "@/lib/constants/hms-constants";
import {
  formatDateWithPreference,
  TODAY_ISO,
} from "@/lib/date-utils";
import { makeInitials, maskContactValue } from "@/lib/utils";
import type { NavItemId, StatusBellItem } from "@/types/hms.types";
import { HmsModals } from "./hms-modals";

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
  settings: Settings,
};

function StatusRowIcon({ icon, tone }: Pick<StatusBellItem, "icon" | "tone">) {
  const toneClasses: Record<StatusBellItem["tone"], string> = {
    amber: "text-[var(--fy-amber)]",
    green: "text-[var(--fy-text)]",
    blue: "text-blue-500",
    rose: "text-[var(--fy-rose)]",
    purple: "text-violet-500",
    red: "text-[var(--fy-rose)]",
    slate: "text-muted-foreground",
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
    amber: "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]",
    green: "bg-[var(--fy-soft)] text-[var(--fy-text)]",
    blue: "bg-blue-500/15 text-blue-600",
    rose: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
    purple: "bg-violet-500/15 text-violet-600",
    red: "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]",
    slate: "bg-muted text-muted-foreground",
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
  const reduce = useReducedMotion();
  const {
    config,
    locale,
    setLocale,
    theme,
    toggleTheme,
    accent,
    setAccent,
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
    encounters,
  } = useHms();
  const { effectivePrefs, updateSection, recordLastRoute } = usePreferences();

  useEffect(() => {
    recordLastRoute(pathname);
  }, [pathname, recordLastRoute]);

  const effectiveSidebarCollapsed =
    effectivePrefs.layout.navStyle === "icon-only" ||
    effectivePrefs.layout.sidebarBehavior === "collapsed" ||
    sidebarCollapsed;

  const showNavText =
    effectivePrefs.layout.navStyle !== "icon-only" && !effectiveSidebarCollapsed;

  const widthClassMap = {
    compact: "max-w-[1180px]",
    standard: "max-w-[1440px]",
    wide: "max-w-[100rem]",
    full: "max-w-none",
  } as const;
  const maxWidthClass = widthClassMap[effectivePrefs.layout.contentWidth];
  const sidebarOnRight = effectivePrefs.layout.sidebarPosition === "right";
  const displayEmail = maskContactValue(
    config.adminEmail,
    effectivePrefs.security.maskSensitiveContact
  );
  const formattedHeaderDate = formatDateWithPreference(
    TODAY_ISO,
    effectivePrefs.regional.dateFormat
  );

  const [openMenu, setOpenMenu] = useState<"help" | "status" | "user" | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [railScope, runRail] = useAnimate<HTMLSpanElement>();
  const navRefs = useRef<Partial<Record<NavItemId, HTMLAnchorElement | null>>>({});
  const lastRailY = useRef<number | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useLayoutEffect(() => {
    const el = navRefs.current[activeNav];
    const rail = railScope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 36) / 2;
    if (lastRailY.current === null || reduce) {
      runRail(rail, { y, opacity: 1 }, { duration: 0 });
    } else {
      runRail(rail, { y }, { duration: 0.45, ease: [0.65, 0, 0.35, 1] });
    }
    lastRailY.current = y;
  }, [activeNav, reduce, runRail, railScope, effectiveSidebarCollapsed]);

  const rootStyle = { "--fy-a": accent } as React.CSSProperties;
  const dark = theme === "dark";
  const activeOpdCount = encounters.filter((e) => e.status !== "cancelled").length;

  if (signedOut) {
    return (
      <div
        className={`fy-root ${dark ? "fy-dark" : ""} flex min-h-screen items-center justify-center bg-background p-4`}
        style={rootStyle}
      >
        <div className="w-full max-w-md rounded-[26px] bg-card p-7 shadow-[var(--fy-pop)]">
          <div className="flex items-center gap-3">
            <div className="fy-primary flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm">
              <Plus className="h-6 w-6 stroke-[2.75]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">{config.hospitalName}</h1>
              <p className="text-xs text-muted-foreground">{config.hospitalFullName}</p>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            You signed out of <span className="font-semibold text-foreground">{config.adminEmail}</span>.
          </p>
          <button
            type="button"
            onClick={() => setSignedOut(false)}
            className="fy-primary fy-focus mt-5 h-11 w-full rounded-full text-sm font-semibold"
          >
            Sign back in as {config.adminName}
          </button>
        </div>
      </div>
    );
  }

  const menuNav = NAV_ITEMS.filter(
    (i) => i.section === "main" || i.section === "clinical" || i.section === "operations"
  );
  const generalNav = NAV_ITEMS.filter((i) => i.section === "admin");
  const totalBellCount = 67;

  const renderSidebarBody = (isMobile = false) => (
    <div className="fy-scroll fy-shell-sidebar flex h-full flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-muted pb-4 pt-5 text-foreground">
      {/* Brand */}
      <div className="flex items-center justify-between px-6">
        <Link
          href="/dashboard"
          onClick={() => isMobile && setMobileMenuOpen(false)}
          className="flex items-center gap-3 overflow-hidden"
        >
          <div className="fy-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] shadow-xs">
            <Plus className="h-5 w-5 stroke-[2.8]" />
          </div>
          {(showNavText || isMobile) && (
            <span className="truncate text-[21px] font-semibold tracking-[-0.03em] text-foreground">
              {config.hospitalName}
            </span>
          )}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-card hover:text-foreground"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav Groups with Animated Rail */}
      <div className="relative mt-7 flex-1">
        {!isMobile && showNavText && (
          <span
            ref={railScope}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-[1] h-9 w-[5px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0"
          />
        )}

        {[
          { id: "menu", label: "Menu", items: menuNav },
          { id: "general", label: "General", items: generalNav },
        ].map((group, gi) => (
          <nav key={group.id} className={gi > 0 ? "mt-5" : ""} aria-label={group.label}>
            {(showNavText || isMobile) && (
              <p className="px-6 pb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive =
                  item.id === activeNav ||
                  (item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href));
                return (
                  <li key={item.id}>
                    <Link
                      ref={(el) => {
                        if (!isMobile) navRefs.current[item.id] = el;
                      }}
                      href={item.href}
                      onClick={() => isMobile && setMobileMenuOpen(false)}
                      title={
                        !showNavText && !isMobile
                          ? getNavLabel(locale, item.id)
                          : undefined
                      }
                      className={`fy-focus-in relative flex items-center gap-3.5 py-2.5 text-[14.5px] transition-colors duration-200 ${
                        !showNavText && !isMobile
                          ? "justify-center px-2"
                          : "px-6"
                      } ${
                        isActive
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon
                        className={`h-[19px] w-[19px] shrink-0 transition-colors ${
                          isActive ? "text-[var(--fy-mark)]" : ""
                        }`}
                      />
                      {(showNavText || isMobile) && (
                        <>
                          <span className="truncate">{getNavLabel(locale, item.id)}</span>
                          {item.id === "reception" && (
                            <span className="ml-auto rounded-md bg-[var(--fy-950)] px-1.5 py-0.5 text-[10px] font-semibold text-[#f0f7f2]">
                              {activeOpdCount}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ))}
      </div>

      {/* Bottom Fernly Swirl Card */}
      {(showNavText || isMobile) && (
        <div className="fy-swirl mx-4 mt-4 rounded-[20px] px-4 pb-4 pt-[18px]">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
            <Flag className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <p className="mt-3 text-[17px] font-semibold leading-[1.2] tracking-[-0.02em]">
            Setup 12/12 Complete
          </p>
          <p className="mt-1.5 text-xs text-[#b9d4c3]">
            4/25 IPD beds occupied · 67 alerts
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgb(238_246_241/0.18)]">
            <div className="h-full w-full rounded-full bg-[#eef6f1]" />
          </div>
          <button
            type="button"
            onClick={() => {
              if (isMobile) setMobileMenuOpen(false);
              setChecklistOpen(true);
            }}
            className="mt-4 block w-full rounded-full bg-[var(--fy-800)] p-2.5 text-center text-[13px] font-semibold text-[#f2f8f4] transition-colors hover:bg-[var(--fy-700)]"
          >
            {translate(locale, "setup.button")}
          </button>
        </div>
      )}
    </div>
  );

  const mobileMainNav: Array<{ id: NavItemId; href: string; label: string }> = [
    { id: "dashboard", href: "/dashboard", label: "Dashboard" },
    { id: "reception", href: "/dashboard/reception", label: "Reception" },
    { id: "doctor", href: "/dashboard/doctor", label: "Doctor" },
  ];

  return (
    <MotionConfig reducedMotion={effectivePrefs.accessibility.reducedMotion ? "always" : "user"}>
      <div
        className={`fy-root ${dark ? "fy-dark" : ""} min-h-screen w-full bg-background text-foreground`}
        style={rootStyle}
      >
        <div
          className={`mx-auto flex min-h-[100dvh] w-full ${maxWidthClass} gap-[14px] p-2.5 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden ${
            sidebarOnRight ? "lg:flex-row-reverse" : ""
          }`}
        >
          {/* Desktop Floating Sidebar */}
          <aside
            className={`hidden shrink-0 transition-all duration-200 lg:block ${
              !showNavText ? "w-[82px]" : "w-[238px] xl:w-[254px]"
            }`}
          >
            <div className="h-full">{renderSidebarBody(false)}</div>
          </aside>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 flex p-2.5 lg:hidden">
              <div
                className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative z-10 h-full w-64 max-w-[82vw]">
                {renderSidebarBody(true)}
              </div>
            </div>
          )}

          {/* Right Column: Floating Header + Floating Main Canvas */}
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            <motion.header
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: E_OUT }}
              className="relative z-30 flex items-center gap-2 rounded-[22px] bg-muted p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3"
            >
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setMobileMenuOpen(true);
                  } else {
                    toggleSidebarCollapsed();
                  }
                }}
                className="fy-focus grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-foreground transition hover:bg-[var(--fy-soft)]"
                aria-label="Toggle sidebar"
              >
                <Menu className="h-4 w-4" />
              </button>

              {/* Pill Breadcrumb / Title */}
              <div className="hidden min-w-0 sm:block">
                <div className="truncate text-[13.5px] font-semibold leading-tight text-foreground">
                  {pageTitle}
                </div>
                <div className="truncate text-[11px] text-muted-foreground">
                  <Link href="/dashboard" className="hover:text-foreground">
                    {translate(locale, "breadcrumb.home")}
                  </Link>{" "}
                  / <span>{breadcrumbTrail ?? pageTitle}</span>
                </div>
              </div>

              {/* Pill Search Button */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="fy-focus flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-card px-4 text-xs text-muted-foreground transition hover:ring-1 hover:ring-[var(--fy-600)] sm:max-w-[300px]"
              >
                <Search className="h-4 w-4 shrink-0 text-foreground" />
                <span className="truncate">{translate(locale, "search.placeholder")}</span>
                <kbd className="ml-auto hidden rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground sm:inline-block">
                  Ctrl K
                </kbd>
              </button>

              {/* Right Controls */}
              <div ref={popoverRef} className="relative ml-auto flex items-center gap-1.5 sm:gap-2.5">
                <div className="hidden items-center gap-2 rounded-full bg-card px-3.5 py-2 text-xs font-semibold text-foreground md:flex">
                  <Calendar className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
                  <span>{formattedHeaderDate}</span>
                </div>

                <div
                  className="hidden h-10 w-10 items-center justify-center rounded-full bg-card text-[var(--fy-mark)] xl:flex"
                  title="Connected & synced"
                >
                  <CloudCheck className="h-4 w-4" />
                </div>

                {/* Light/Dark Theme Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    const next = dark ? "light" : "dark";
                    toggleTheme();
                    updateSection("appearance", { themeMode: next });
                  }}
                  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  className="fy-focus grid h-10 w-10 shrink-0 place-items-center rounded-full bg-card text-foreground transition hover:-translate-y-0.5"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>

                {/* Help, Language & Accent Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === "help" ? null : "help"))}
                    className={`fy-focus grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:-translate-y-0.5 ${
                      openMenu === "help"
                        ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                        : "bg-card text-foreground"
                    }`}
                    aria-label="Help, language, and theme accent"
                  >
                    <HelpCircle className="h-4 w-4" />
                  </button>

                  {openMenu === "help" && (
                    <div className="absolute right-0 mt-2 w-68 overflow-hidden rounded-[20px] bg-card py-2 shadow-[var(--fy-pop)]">
                      <div className="px-4 py-2 text-sm font-bold text-foreground">
                        {translate(locale, "help.title")}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setTourStep(0);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <PlayCircle className="h-4 w-4 text-[var(--fy-mark)]" />
                        <span>{translate(locale, "help.tourScreen")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setAllToursOpen(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <Compass className="h-4 w-4 text-[var(--fy-mark)]" />
                        <span>{translate(locale, "help.allTours")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setShortcutsOpen(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <Keyboard className="h-4 w-4 text-[var(--fy-mark)]" />
                        <span>{translate(locale, "help.shortcuts")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setChecklistOpen(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <ListChecks className="h-4 w-4 text-[var(--fy-mark)]" />
                        <span>{translate(locale, "help.checklist")}</span>
                      </button>

                      <div className="my-1.5 border-t border-border" />
                      <div className="px-4 py-1.5 text-[11px] font-bold tracking-wider text-muted-foreground">
                        ACCENT THEME
                      </div>
                      <div className="flex flex-wrap items-center gap-2 px-4 py-1.5">
                        {HMS_ACCENTS.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              setAccent(a.id);
                              updateSection("appearance", { accentHex: a.id });
                            }}
                            title={a.label}
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-white transition ${
                              accent === a.id
                                ? "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                                : "opacity-80 hover:opacity-100"
                            }`}
                            style={{ background: a.id }}
                          >
                            {accent === a.id && <Check className="h-3.5 w-3.5" />}
                          </button>
                        ))}
                      </div>

                      <div className="my-1.5 border-t border-border" />
                      <div className="px-4 py-1.5 text-[11px] font-bold tracking-wider text-muted-foreground">
                        {translate(locale, "help.language")}
                      </div>
                      {(
                        [
                          { id: "en", label: "English" },
                          { id: "hi", label: "हिन्दी" },
                          { id: "mr", label: "मराठी" },
                        ] as const
                      ).map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => {
                            setLocale(lang.id);
                            updateSection("regional", { language: lang.id });
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center justify-between px-4 py-2 text-sm text-foreground transition hover:bg-muted"
                        >
                          <span className="flex items-center gap-3">
                            <Languages className="h-4 w-4 text-[var(--fy-mark)]" />
                            <span>{lang.label}</span>
                          </span>
                          {locale === lang.id && (
                            <Check className="h-4 w-4 text-[var(--fy-mark)]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status Bell Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === "status" ? null : "status"))}
                    className={`fy-focus relative grid h-10 w-10 shrink-0 place-items-center rounded-full transition hover:-translate-y-0.5 ${
                      openMenu === "status"
                        ? "bg-[var(--fy-soft)] text-[var(--fy-text)]"
                        : "bg-card text-foreground"
                    }`}
                    aria-label="Operational status alerts"
                  >
                    <Bell className="h-4 w-4" />
                    {effectivePrefs.notifications.inAppAlerts && (
                      <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[22px] items-center justify-center rounded-full bg-[var(--fy-rose)] px-1 text-[10px] font-bold text-white shadow-[0_0_0_2px_var(--muted)]">
                        {totalBellCount}
                      </span>
                    )}
                  </button>

                  {openMenu === "status" && (
                    <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-[20px] bg-card shadow-[var(--fy-pop)] sm:w-[340px]">
                      <div className="border-b border-border px-4 py-3 text-sm font-bold text-foreground">
                        {translate(locale, "status.title")}
                      </div>
                      <div className="fy-scroll max-h-[70vh] divide-y divide-border/60 overflow-y-auto py-1">
                        {STATUS_BELL_ITEMS.map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => setOpenMenu(null)}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px] text-foreground transition hover:bg-muted"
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

                {/* User Avatar Pill */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === "user" ? null : "user"))}
                    className="fy-focus flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-1.5 transition hover:bg-card"
                  >
                    {effectivePrefs.profile.avatarDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={effectivePrefs.profile.avatarDataUrl}
                        alt={config.adminName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b3f6ff] text-xs font-bold text-[#002429]">
                        {makeInitials(config.adminName)}
                      </div>
                    )}
                    <div className="hidden text-left xl:block">
                      <div className="text-[13px] font-semibold leading-tight text-foreground">
                        {config.adminName}
                      </div>
                      <div className="text-[11px] leading-tight text-muted-foreground">
                        {displayEmail}
                      </div>
                    </div>
                    <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
                  </button>

                  {openMenu === "user" && (
                    <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-[20px] bg-card py-2 shadow-[var(--fy-pop)]">
                      <div className="border-b border-border px-4 py-2.5">
                        <div className="text-sm font-bold text-foreground">
                          {config.adminName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {displayEmail} · {config.adminRole}
                        </div>
                      </div>
                      <Link
                        href="/dashboard/preferences"
                        onClick={() => setOpenMenu(null)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <SlidersHorizontal className="h-4 w-4 text-[var(--fy-mark)]" />
                        <span>Profile &amp; Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setChangePasswordOpen(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition hover:bg-muted"
                      >
                        <KeyRound className="h-4 w-4 text-muted-foreground" />
                        <span>{translate(locale, "user.changePassword")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu(null);
                          setSignedOut(true);
                        }}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-[var(--fy-rose)] transition hover:bg-[var(--fy-rose-bg)]"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{translate(locale, "user.signOut")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.header>

            {/* Main Rounded Surface */}
            <main className="fy-scroll min-w-0 flex-1 rounded-[22px] bg-muted px-3 pb-28 pt-5 sm:rounded-[26px] sm:px-6 lg:min-h-0 lg:overflow-y-auto lg:pb-6">
              {children}
            </main>
          </div>
        </div>

        {/* Mobile Floating Bottom Tab Bar (Fernly style) */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 lg:hidden"
        >
          <ul className="grid w-full max-w-[360px] grid-cols-4 gap-1 rounded-full bg-card p-1.5 shadow-[var(--fy-pop)]">
            {mobileMainNav.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isActive = item.id === activeNav;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`relative flex h-13 w-full flex-col items-center justify-center gap-1 rounded-full text-[11px] font-semibold leading-none transition-colors ${
                      isActive
                        ? "fy-primary text-[#f2f8f4]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex h-13 w-full flex-col items-center justify-center gap-1 rounded-full text-[11px] font-semibold leading-none text-muted-foreground hover:text-foreground"
              >
                <Ellipsis className="h-4 w-4" />
                <span>More</span>
              </button>
            </li>
          </ul>
        </nav>

        <HmsModals />
      </div>
    </MotionConfig>
  );
}
