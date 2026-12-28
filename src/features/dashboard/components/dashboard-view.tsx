"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Archive,
  BedDouble,
  BriefcaseMedical,
  Calendar,
  IndianRupee,
  LayoutGrid,
  Microscope,
  PackagePlus,
  Pill,
  Plus,
  SlidersHorizontal,
  UserPlus,
  Users,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  CountUp,
  E_OUT,
  MagneticButton,
  SegmentedTabs,
  useCountUp,
} from "@/components/ui/fernly-primitives";
import { usePreferences } from "@/contexts/preferences-context";
import {
  STATUS_BELL_ITEMS,
  translate,
} from "@/lib/constants/hms-constants";
import {
  IPD_BED_SUMMARY,
  IPD_WARDS,
  LOW_STOCK_ALERTS,
  RECENT_ACTIVITY,
} from "@/lib/data/hms-seed";
import { formatMoney } from "@/lib/utils";
import { useDashboardSummary } from "../hooks/use-dashboard-summary";
import type { DoctorQueueSummaryRow } from "../types/dashboard.types";

const KPI_ICONS: Record<string, React.ReactNode> = {
  registrations: <UserPlus className="h-4 w-4" />,
  opd: <Users className="h-4 w-4" />,
  ipd: <BedDouble className="h-4 w-4" />,
  collection: <IndianRupee className="h-4 w-4" />,
  lab: <Microscope className="h-4 w-4" />,
  pharmacy: <Pill className="h-4 w-4" />,
  lowStock: <Archive className="h-4 w-4" />,
  doctors: <BriefcaseMedical className="h-4 w-4" />,
};

function IpdSemiGauge({
  percent,
  occupiedLabel,
}: {
  percent: number;
  occupiedLabel: string;
}) {
  const raw = useId();
  const pid = `fy-ipd-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const animatedPct = useCountUp(percent, { duration: 1.1, delay: 0.2 });
  const arcD = "M32 120a98 98 0 0 1 196 0";

  return (
    <div className="relative mx-auto mt-2 grid w-full max-w-[260px] place-items-end">
      <svg viewBox="0 0 260 142" className="h-auto w-full overflow-visible" aria-hidden="true">
        <defs>
          <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
            <rect width="8" height="8" style={{ fill: "var(--card)" }} />
            <path d="M-2 2l4-4M0 8l8-8M6 10l4-4" style={{ stroke: "var(--fy-hatch)", strokeWidth: 2 }} />
          </pattern>
        </defs>
        <path
          d={arcD}
          pathLength={100}
          fill="none"
          strokeWidth={40}
          strokeLinecap="round"
          style={{ stroke: `url(#${pid})` }}
        />
        <motion.path
          d={arcD}
          pathLength={100}
          fill="none"
          strokeWidth={40}
          strokeLinecap="round"
          style={{ stroke: "var(--fy-700)" }}
          initial={{ strokeDasharray: "0 100" }}
          animate={{ strokeDasharray: `${percent} 100` }}
          transition={{ duration: 1.1, ease: E_OUT, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center">
        <span className="text-[38px] font-semibold leading-none tracking-[-0.05em] text-foreground">
          {Math.round(animatedPct)}%
        </span>
        <span className="mt-1 text-xs text-muted-foreground">{occupiedLabel}</span>
      </div>
    </div>
  );
}

export function DashboardView() {
  const {
    config,
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    activeEncountersCount,
    waitingNow,
    receiptCountToday,
    kpis,
    collectionDays,
    maxCollection,
    doctorQueue,
  } = useDashboardSummary();

  const { effectivePrefs } = usePreferences();
  const dashPrefs = effectivePrefs.dashboard;
  const listLayout = effectivePrefs.layout.dashboardLayout === "list";
  const numFmt = effectivePrefs.regional.numberFormat;

  const [activeTab, setActiveTab] = useState<"summary" | "today">(
    dashPrefs.defaultView
  );
  const [hoveredDay, setHoveredDay] = useState<string>("Today");

  const queueColumns: AppTableColumn<DoctorQueueSummaryRow>[] = [
    {
      key: "doctor",
      header: translate(locale, "queue.colDoctor"),
      render: (row) => <span className="font-semibold text-foreground">{row.doctor}</span>,
    },
    {
      key: "department",
      header: translate(locale, "queue.colDepartment"),
      render: (row) => <span className="text-muted-foreground">{row.department}</span>,
    },
    {
      key: "waiting",
      header: translate(locale, "queue.colWaiting"),
      align: "center",
      render: (row) => (
        <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground">
          {row.waiting}
        </span>
      ),
    },
    {
      key: "consulting",
      header: translate(locale, "queue.colConsulting"),
      align: "center",
      render: (row) => (
        <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-[var(--fy-amber-bg)] px-2 text-xs font-semibold text-[var(--fy-amber)]">
          {row.inConsultation}
        </span>
      ),
    },
    {
      key: "completed",
      header: translate(locale, "queue.colCompleted"),
      align: "center",
      render: (row) => (
        <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-[var(--fy-soft)] px-2 text-xs font-semibold text-[var(--fy-text)]">
          {row.completed}
        </span>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <PageHeader
        title={translate(locale, "nav.dashboard")}
        subtitle={`${translate(locale, "hero.greeting")} · ${
          activeEncountersCount === 0
            ? translate(locale, "hero.subtitle")
            : `${activeEncountersCount} OPD encounters so far today · IPD is 16% occupied.`
        }`}
        actions={
          <>
            <Link href="/dashboard/reception/new">
              <MagneticButton variant="primary">
                <Plus className="h-4 w-4" />
                <span>New patient</span>
              </MagneticButton>
            </Link>
            <Link href="/dashboard/preferences?section=dashboard">
              <MagneticButton variant="ghost">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Customize</span>
              </MagneticButton>
            </Link>
            <MagneticButton
              variant="ghost"
              onClick={() => setChecklistOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>{translate(locale, "setup.title")}</span>
            </MagneticButton>
          </>
        }
      />

      {/* Fernly Segmented Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          id="hms-dash-tabs"
          label="Dashboard views"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              id: "summary",
              label: translate(locale, "tab.summary"),
              icon: <LayoutGrid className="h-3.5 w-3.5" />,
            },
            {
              id: "today",
              label: translate(locale, "tab.todayBoard"),
              icon: <Calendar className="h-3.5 w-3.5" />,
            },
          ]}
        />
        <span className="rounded-full bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-[var(--fy-shadow)]">
          {translate(locale, "setup.subtitle")}
        </span>
      </div>

      {activeTab === "today" ? (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Today board — Live Operational Board
              </h2>
              <p className="text-xs text-muted-foreground">
                Actionable clinical, lab, pharmacy, and IPD ward queue for 24 Dec 2026
              </p>
            </div>
            <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]">
              67 active items across departments
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {STATUS_BELL_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center justify-between rounded-[14px] bg-muted px-4 py-3 transition hover:bg-[var(--fy-soft)]"
              >
                <span className="text-xs font-medium text-foreground">
                  {item.label}
                </span>
                <span className="ml-3 rounded-full bg-card px-2.5 py-0.5 text-xs font-bold text-foreground shadow-[var(--fy-shadow)]">
                  <CountUp value={item.count} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {dashPrefs.widgetOrder.map((widgetKey) => {
            if (widgetKey === "stats" && dashPrefs.showStats) {
              return (
                <section
                  key="stats"
                  className={
                    listLayout
                      ? "grid grid-cols-1 gap-3"
                      : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
                  }
                >
                  {kpis.map((kpi, idx) => {
                    const sublabel =
                      kpi.id === "opd"
                        ? `${waitingNow} waiting now`
                        : kpi.id === "collection"
                        ? `${receiptCountToday} receipts`
                        : translate(locale, kpi.sublabelKey);
                    return (
                      <KpiCard
                        key={kpi.id}
                        label={translate(locale, kpi.labelKey)}
                        value={kpi.value}
                        sublabel={sublabel}
                        accent={kpi.accent}
                        hero={idx === 0}
                        icon={KPI_ICONS[kpi.id]}
                        href={kpi.href}
                      />
                    );
                  })}
                </section>
              );
            }

            if (widgetKey === "charts" && dashPrefs.showCharts) {
              return (
                <section
                  key="charts"
                  className={
                    listLayout
                      ? "grid grid-cols-1 gap-4"
                      : "grid grid-cols-1 gap-4 xl:grid-cols-12"
                  }
                >
                  <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                          {translate(locale, "chart.collectionTitle")}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {translate(locale, "chart.collectionSub")}
                        </p>
                      </div>
                      <span className="rounded-full bg-[var(--fy-soft)] px-3 py-1 text-xs font-semibold text-[var(--fy-text)]">
                        {hoveredDay}:{" "}
                        {formatMoney(
                          collectionDays.find((d) => d.day === hoveredDay)?.amount ?? 0,
                          config.currencySymbol,
                          numFmt
                        )}
                      </span>
                    </div>

                    <ol className="mt-6 grid h-48 grid-cols-7 gap-2.5 sm:gap-3.5">
                      {collectionDays.map((entry, i) => {
                        const pct =
                          entry.amount > 0
                            ? Math.max(24, Math.round((entry.amount / maxCollection) * 100))
                            : 42 + ((i * 11) % 36);
                        const isZero = entry.amount === 0;
                        const isSelected = hoveredDay === entry.day;
                        return (
                          <li
                            key={entry.day}
                            className="grid h-full grid-rows-[1fr_auto] gap-2.5"
                          >
                            <button
                              type="button"
                              onMouseEnter={() => setHoveredDay(entry.day)}
                              onFocus={() => setHoveredDay(entry.day)}
                              onClick={() => setHoveredDay(entry.day)}
                              style={{ height: `${pct}%` }}
                              className="fy-focus relative min-h-10 w-full self-end overflow-hidden rounded-full transition-transform hover:brightness-105"
                              title={`${entry.day}: ${formatMoney(entry.amount, config.currencySymbol, numFmt)}`}
                            >
                              <motion.span
                                initial={{ y: "100%" }}
                                animate={{ y: "0%" }}
                                transition={{
                                  duration: 0.75,
                                  ease: E_OUT,
                                  delay: 0.08 + i * 0.05,
                                }}
                                className={`absolute inset-0 rounded-[inherit] ${
                                  isZero
                                    ? "fy-hatch"
                                    : isSelected
                                    ? "bg-[var(--fy-strong)]"
                                    : "bg-[var(--fy-700)]"
                                }`}
                              />
                            </button>
                            <span
                              className={`text-center text-xs ${
                                isSelected
                                  ? "font-semibold text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {entry.day}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-5">
                    <div>
                      <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                        {translate(locale, "ipd.cardTitle")}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {translate(locale, "ipd.cardSub")}
                      </p>
                    </div>

                    <IpdSemiGauge
                      percent={IPD_BED_SUMMARY.occupancyPercent}
                      occupiedLabel={translate(locale, "ipd.occupiedLabel")}
                    />

                    <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                      <li className="inline-flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[var(--fy-700)]" />
                        {translate(locale, "ipd.occupied")} ({IPD_BED_SUMMARY.occupied})
                      </li>
                      <li className="inline-flex items-center gap-2">
                        <span className="fy-sw-hatch h-3 w-3 rounded-full" />
                        {translate(locale, "ipd.available")} ({IPD_BED_SUMMARY.available})
                      </li>
                      <li className="inline-flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-[var(--fy-amber)]" />
                        {translate(locale, "ipd.maintenance")} ({IPD_BED_SUMMARY.maintenance})
                      </li>
                    </ul>

                    <div className="mt-4 space-y-2.5">
                      {IPD_WARDS.map((ward) => {
                        const pct = Math.round((ward.occupied / ward.total) * 100);
                        return (
                          <div key={ward.id}>
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className="font-semibold text-foreground">{ward.name}</span>
                              <span className="text-muted-foreground">
                                {ward.occupied}/{ward.total}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-[var(--fy-700)]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            }

            if (
              widgetKey === "operations" &&
              (dashPrefs.showQueue || dashPrefs.showLowStock || dashPrefs.showActivity)
            ) {
              return (
                <section
                  key="operations"
                  className={
                    listLayout
                      ? "grid grid-cols-1 gap-4"
                      : "grid grid-cols-1 gap-4 xl:grid-cols-12"
                  }
                >
                  {(dashPrefs.showQueue || dashPrefs.showLowStock) && (
                    <div className="space-y-4 xl:col-span-8">
                      {dashPrefs.showQueue && (
                        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
                          <div>
                            <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                              {translate(locale, "queue.title")}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {translate(locale, "queue.sub")}
                            </p>
                          </div>

                          <div className="mt-4">
                            <AppTable
                              data={doctorQueue}
                              columns={queueColumns}
                              rowKey={(row) => row.id}
                              minWidthClass="min-w-[560px]"
                            />
                          </div>
                        </div>
                      )}

                      {dashPrefs.showLowStock && (
                        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                              {translate(locale, "lowStock.title")}
                            </h3>
                            <Link
                              href="/dashboard/pharmacy"
                              className="rounded-full px-3 py-1 text-xs font-semibold text-[var(--fy-text)] transition hover:bg-[var(--fy-soft)]"
                            >
                              {translate(locale, "lowStock.viewAll")}
                            </Link>
                          </div>

                          <div className="mt-4 divide-y divide-border/70">
                            {LOW_STOCK_ALERTS.slice(0, 5).map((med) => (
                              <div key={med.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]">
                                    <PackagePlus className="h-4 w-4" />
                                  </div>
                                  <div>
                                    <div className="text-xs font-semibold text-foreground">{med.name}</div>
                                    <div className="text-[11px] text-muted-foreground">
                                      {translate(locale, "lowStock.reorderAt")} {med.reorderLevel}
                                    </div>
                                  </div>
                                </div>
                                <span className="rounded-full bg-[var(--fy-rose-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--fy-rose)]">
                                  {med.left} {translate(locale, "lowStock.left")}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {dashPrefs.showActivity && (
                    <div className="self-start rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] xl:col-span-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">
                          {translate(locale, "activity.title")}
                        </h3>
                        <button
                          type="button"
                          onClick={() => setAuditDrawerOpen(true)}
                          className="rounded-full px-3 py-1 text-xs font-semibold text-[var(--fy-text)] transition hover:bg-[var(--fy-soft)]"
                        >
                          {translate(locale, "activity.auditLog")}
                        </button>
                      </div>

                      <div className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-border">
                        {RECENT_ACTIVITY.map((event) => (
                          <div key={event.id} className="relative pl-6">
                            <span className="absolute left-0 top-1 h-2.5 w-2.5 rounded-full border-2 border-[var(--fy-700)] bg-card" />
                            <div className="text-xs font-semibold text-foreground">
                              {event.action} · {event.module}
                            </div>
                            {event.detail && (
                              <div className="mt-0.5 text-xs text-[var(--fy-rose)]">{event.detail}</div>
                            )}
                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                              {event.actor} · {event.timestamp}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              );
            }

            return null;
          })}
        </div>
      )}
    </div>
  );
}
