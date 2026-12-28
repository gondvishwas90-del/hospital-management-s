"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  HelpCircle,
  Menu,
  Search,
  X,
} from "lucide-react";
import { HmsModals } from "@/app/dashboard/_components/hms-modals";
import { useHms } from "@/contexts/hms-context";
import { usePreferences } from "@/contexts/preferences-context";
import { makeInitials } from "@/lib/utils";

export interface WorkspaceNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ModuleWorkspaceShellProps<T extends string> {
  moduleTitle: string;
  breadcrumbModule: string;
  screenTitle: string;
  breadcrumbScreen?: string;
  brandIcon: React.ReactNode;
  navItems: WorkspaceNavItem<T>[];
  moreItems?: WorkspaceNavItem<T>[];
  defaultMoreOpen?: boolean;
  searchPlaceholder?: string;
  activeScreen: T;
  onSelectScreen: (id: T) => void;
  autoCollapseOnScreens?: T[];
  topActions?: React.ReactNode;
  children: React.ReactNode;
}

export function ModuleWorkspaceShell<T extends string>({
  moduleTitle,
  breadcrumbModule,
  screenTitle,
  breadcrumbScreen = "Overview",
  brandIcon,
  navItems,
  moreItems,
  defaultMoreOpen = false,
  searchPlaceholder = "Find a screen...",
  activeScreen,
  onSelectScreen,
  autoCollapseOnScreens = [],
  topActions,
  children,
}: ModuleWorkspaceShellProps<T>) {
  const { config, theme, accent } = useHms();
  const { effectivePrefs } = usePreferences();
  const [collapsed, setCollapsed] = useState(
    autoCollapseOnScreens.includes(activeScreen) ||
      effectivePrefs.layout.sidebarBehavior === "collapsed" ||
      effectivePrefs.layout.navStyle === "icon-only"
  );
  const [moreOpen, setMoreOpen] = useState(defaultMoreOpen);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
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
  const filteredNav = navItems.filter(
    (item) => !q || item.label.toLowerCase().includes(q)
  );
  const filteredMore = (moreItems ?? []).filter(
    (item) => !q || item.label.toLowerCase().includes(q)
  );

  const handleSelect = (id: T) => {
    onSelectScreen(id);
    setMobileNavOpen(false);
    if (autoCollapseOnScreens.includes(id)) {
      setCollapsed(true);
    } else if (collapsed && !autoCollapseOnScreens.includes(id)) {
      setCollapsed(false);
    }
  };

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
        {/* Desktop Left Sidebar */}
        <aside
          className={`hidden shrink-0 transition-all duration-200 lg:block ${
            !showLabel ? "w-[82px]" : "w-[248px]"
          }`}
        >
          <div className="fy-scroll fy-shell-sidebar flex h-full flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-muted pb-4 pt-5">
            <div className="flex items-center justify-between gap-2 px-5">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="fy-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px]">
                  {brandIcon}
                </div>
                {!collapsed && (
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-foreground">
                      {moduleTitle}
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
                aria-label={`Toggle ${moduleTitle} sidebar`}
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
                    placeholder={searchPlaceholder}
                    className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
                  />
                </div>
              </div>
            )}

            <nav
              className="mt-4 flex-1 space-y-1 px-2"
              aria-label={`${moduleTitle} navigation`}
            >
              {filteredNav.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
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

              {moreItems && moreItems.length > 0 && (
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
                      (moreOpen || Boolean(q) ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ))}
                  </button>

                  {(moreOpen || Boolean(q)) && (
                    <div className="mt-1 space-y-1">
                      {filteredMore.map((m) => {
                        const Icon = m.icon;
                        const active = activeScreen === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleSelect(m.id)}
                            title={m.label}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-2 text-left text-[13px] font-medium transition ${
                              active
                                ? "fy-primary text-[#f2f8f4]"
                                : "text-muted-foreground hover:bg-card hover:text-foreground"
                            } ${collapsed ? "justify-center px-2" : ""}`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            {!collapsed && (
                              <span className="truncate">{m.label}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>

            <div className="mt-4 space-y-2 border-t border-border px-4 pt-3">
              {!collapsed && (
                <div className="flex items-center gap-2.5 text-xs">
                  {effectivePrefs.profile.avatarDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={effectivePrefs.profile.avatarDataUrl}
                      alt={config.adminName}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#b3f6ff] font-bold text-[#002429]">
                      {makeInitials(config.adminName)}
                    </div>
                  )}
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
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                {!collapsed && <span>Back to hospital</span>}
              </Link>
            </div>
          </div>
        </aside>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/45"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative z-10 flex h-full w-64 flex-col bg-muted p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="fy-primary flex h-9 w-9 items-center justify-center rounded-xl">
                    {brandIcon}
                  </div>
                  <span className="text-sm font-bold">{moduleTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="rounded-full p-1 text-muted-foreground hover:bg-card"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="fy-scroll mt-4 flex-1 space-y-1 overflow-y-auto">
                {[...navItems, ...(moreItems ?? [])].map((item) => {
                  const Icon = item.icon;
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold ${
                        active
                          ? "fy-primary text-[#f2f8f4]"
                          : "text-muted-foreground hover:bg-card"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 rounded-full bg-card px-3 py-2 text-xs font-semibold text-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to hospital</span>
              </Link>
            </div>
          </div>
        )}

        {/* Right Main Content Area */}
        <div className="flex min-w-0 flex-1 flex-col gap-[14px] lg:overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 rounded-[26px] bg-muted px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-foreground shadow-2xs lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="truncate text-[16px] font-semibold leading-tight text-foreground sm:text-[18px]">
                  {screenTitle}
                </div>
                <div className="truncate text-[12px] text-muted-foreground">
                  {breadcrumbModule} &rsaquo; {breadcrumbScreen}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {topActions}

              <Link
                href="/dashboard/reports"
                title="Help & Docs"
                className="hidden h-9 w-9 items-center justify-center rounded-full bg-card text-muted-foreground shadow-2xs hover:text-foreground sm:flex"
              >
                <HelpCircle className="h-4 w-4" />
              </Link>

              <span className="hidden h-9 w-9 items-center justify-center rounded-full fy-primary text-xs font-bold text-[#f2f8f4] sm:flex">
                {makeInitials(config.adminName)}
              </span>

              <Link
                href="/dashboard"
                className="flex h-9 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs transition hover:bg-[var(--fy-soft)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Close</span>
              </Link>
            </div>
          </header>

          <main className="fy-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[26px] bg-muted p-4 sm:p-6">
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
