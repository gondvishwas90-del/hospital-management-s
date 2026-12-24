"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Archive,
  BedDouble,
  BriefcaseMedical,
  Calendar,
  IndianRupee,
  LayoutGrid,
  Microscope,
  PackagePlus,
  Pill,
  SlidersHorizontal,
  UserPlus,
  Users,
} from "lucide-react";
import {
  COLLECTION_LAST_7_DAYS,
  DASHBOARD_KPIS,
  DOCTOR_QUEUE,
  IPD_BED_SUMMARY,
  IPD_WARDS,
  LOW_STOCK_ALERTS,
  RECENT_ACTIVITY,
  STATUS_BELL_ITEMS,
  type KpiCardItem,
} from "@/lib/hms-data";
import { t } from "@/lib/hms-i18n";
import { useHms } from "./HmsContext";

const KPI_STYLE_MAP: Record<
  KpiCardItem["accent"],
  {
    iconWrap: string;
    subText: string;
    bottomBorder: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  blue: {
    iconWrap: "bg-blue-50 text-blue-600",
    subText: "text-blue-600",
    bottomBorder: "border-b-[3px] border-b-blue-600",
    Icon: UserPlus,
  },
  purple: {
    iconWrap: "bg-violet-50 text-violet-600",
    subText: "text-violet-600",
    bottomBorder: "border-b-[3px] border-b-violet-600",
    Icon: Users,
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-600",
    subText: "text-amber-600",
    bottomBorder: "border-b-[3px] border-b-amber-500",
    Icon: BedDouble,
  },
  green: {
    iconWrap: "bg-emerald-50 text-emerald-600",
    subText: "text-emerald-600",
    bottomBorder: "border-b-[3px] border-b-emerald-600",
    Icon: IndianRupee,
  },
  sky: {
    iconWrap: "bg-blue-50 text-blue-600",
    subText: "text-blue-600",
    bottomBorder: "border-b-[3px] border-b-blue-500",
    Icon: Microscope,
  },
  pink: {
    iconWrap: "bg-pink-50 text-pink-500",
    subText: "text-pink-500",
    bottomBorder: "border-b-[3px] border-b-pink-500",
    Icon: Pill,
  },
  red: {
    iconWrap: "bg-red-50 text-red-500",
    subText: "text-red-500",
    bottomBorder: "border-b-[3px] border-b-red-500",
    Icon: Archive,
  },
  indigo: {
    iconWrap: "bg-indigo-50 text-indigo-700",
    subText: "text-indigo-700",
    bottomBorder: "border-b-[3px] border-b-indigo-700",
    Icon: BriefcaseMedical,
  },
};

function IpdDonutChart({
  percent,
  occupiedLabel,
}: {
  percent: number;
  occupiedLabel: string;
}) {
  const radius = 56;
  const strokeWidth = 17;
  const circumference = 2 * Math.PI * radius;
  const occupiedArc = (percent / 100) * circumference;

  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
        {/* Available green track */}
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#16A34A"
          strokeWidth={strokeWidth}
        />
        {/* Occupied blue arc */}
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#1D63D8"
          strokeWidth={strokeWidth}
          strokeDasharray={`${occupiedArc} ${circumference}`}
          strokeLinecap="butt"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold leading-none text-slate-900">
          {percent}%
        </span>
        <span className="mt-1 text-[11px] text-slate-500">{occupiedLabel}</span>
      </div>
    </div>
  );
}

export function DashboardView() {
  const {
    locale,
    setChecklistOpen,
    setAuditDrawerOpen,
    patients,
    encounters,
    collectionToday,
    receiptCountToday,
  } = useHms();
  const [activeTab, setActiveTab] = useState<"summary" | "today">("summary");

  const registrationsToday = patients.filter((p) => p.registeredToday).length;
  const activeEncounters = encounters.filter((e) => e.status !== "cancelled");
  const waitingNow = activeEncounters.filter((e) => e.status === "waiting").length;

  const liveCollectionDays = COLLECTION_LAST_7_DAYS.map((d) =>
    d.day === "Today" ? { ...d, amount: collectionToday } : d
  );
  const maxCollection = Math.max(
    2,
    ...liveCollectionDays.map((d) => d.amount)
  );

  const liveKpis = DASHBOARD_KPIS.map((kpi) => {
    if (kpi.id === "registrations") return { ...kpi, value: String(registrationsToday) };
    if (kpi.id === "opd") return { ...kpi, value: String(activeEncounters.length) };
    if (kpi.id === "collection") return { ...kpi, value: `₹${collectionToday}` };
    return kpi;
  });

  const liveDoctorQueue = DOCTOR_QUEUE.map((row) => {
    const docEncs = encounters.filter((e) => e.doctorId === row.id);
    return {
      ...row,
      waiting: docEncs.filter((e) => e.status === "waiting").length,
      inConsultation: docEncs.filter((e) => e.status === "in-consultation").length,
      completed: docEncs.filter((e) => e.status === "completed").length,
    };
  });

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      {/* Sub-tabs: Summary / Today board */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("summary")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${
            activeTab === "summary"
              ? "border border-blue-200 bg-[#EBF2FE] text-[#1B5FD9]"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>{t(locale, "tab.summary")}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("today")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${
            activeTab === "today"
              ? "border border-blue-200 bg-[#EBF2FE] text-[#1B5FD9]"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>{t(locale, "tab.todayBoard")}</span>
        </button>
      </div>

      {activeTab === "today" ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Today board — Live Operational Board
                </h2>
                <p className="text-xs text-slate-500">
                  Actionable clinical, lab, pharmacy, and IPD ward queue for 24 Dec 2026
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                67 active items across departments
              </span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STATUS_BELL_ITEMS.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3 transition hover:border-blue-300 hover:bg-white"
                >
                  <span className="text-xs font-medium text-slate-700">
                    {item.label}
                  </span>
                  <span className="ml-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow-2xs ring-1 ring-slate-200">
                    {item.count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Hero Greeting Banner */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1A5FD8] to-[#1D63DF] px-6 py-6 text-white shadow-sm">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight">
                {t(locale, "hero.greeting")}
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                {activeEncounters.length === 0
                  ? t(locale, "hero.subtitle")
                  : `${activeEncounters.length} OPD encounters so far today · IPD is 16% occupied.`}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-1/2 hidden h-24 w-24 -translate-y-1/2 items-center justify-center rounded-2xl bg-white/10 sm:flex"
            >
              <Activity className="h-12 w-12 text-white/35" />
            </div>
          </section>

          {/* Setup 12/12 Done Card */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 20} ${2 * Math.PI * 20}`}
                  />
                </svg>
                <span className="absolute text-[11px] font-bold text-slate-900">
                  100%
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {t(locale, "setup.title")}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(locale, "setup.subtitle")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChecklistOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-600" />
              <span>{t(locale, "setup.button")}</span>
            </button>
          </section>

          {/* 8 KPI Summary Cards */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {liveKpis.map((kpi) => {
              const style = KPI_STYLE_MAP[kpi.accent];
              const Icon = style.Icon;
              const subText =
                kpi.id === "opd"
                  ? `${waitingNow} waiting now`
                  : kpi.id === "collection"
                  ? `${receiptCountToday} receipts`
                  : t(locale, kpi.sublabelKey);
              return (
                <Link
                  key={kpi.id}
                  href={kpi.href}
                  className={`group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${style.bottomBorder}`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-500">
                      {t(locale, kpi.labelKey)}
                    </div>
                    <div className="mt-0.5 text-2xl font-bold leading-tight text-slate-900">
                      {kpi.value}
                    </div>
                    <div className={`mt-0.5 text-xs font-medium ${style.subText}`}>
                      {subText}
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>

          {/* Middle Analytics Row: Collection Chart + IPD Occupancy */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Collection — last 7 days */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8">
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  {t(locale, "chart.collectionTitle")}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(locale, "chart.collectionSub")}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                {/* Y-Axis */}
                <div className="flex h-52 flex-col justify-between pb-7 text-right text-[11px] text-slate-400">
                  <span>2</span>
                  <span>2</span>
                  <span>1</span>
                  <span>1</span>
                  <span>0</span>
                </div>

                {/* Plot Grid & Bars */}
                <div className="relative flex-1">
                  <div className="flex h-45 flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div
                        key={line}
                        className="w-full border-t border-slate-100"
                      />
                    ))}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 top-0 grid grid-cols-7 items-end gap-2 pb-0">
                    {liveCollectionDays.map((entry) => {
                      const heightPct = Math.round(
                        (entry.amount / maxCollection) * 100
                      );
                      const isToday = entry.day === "Today";
                      return (
                        <div
                          key={entry.day}
                          className="group flex h-full flex-col items-center justify-end"
                        >
                          <div className="flex h-45 w-full flex-col items-center justify-end">
                            <span className="mb-1 text-[11px] font-semibold text-blue-600">
                              {entry.amount}
                            </span>
                            <div
                              className="w-7 rounded-t-md bg-blue-600 transition-all group-hover:bg-blue-700"
                              style={{ height: `${heightPct}%`, minHeight: entry.amount > 0 ? "4px" : "0px" }}
                              title={`${entry.day}: ₹${entry.amount}`}
                            />
                          </div>
                          <span
                            className={`mt-2 text-[11px] ${
                              isToday
                                ? "font-bold text-slate-900"
                                : "text-slate-500"
                            }`}
                          >
                            {entry.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* IPD occupancy */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-4">
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  {t(locale, "ipd.cardTitle")}
                </h3>
                <p className="text-xs text-slate-500">
                  {t(locale, "ipd.cardSub")}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <IpdDonutChart
                  percent={IPD_BED_SUMMARY.occupancyPercent}
                  occupiedLabel={t(locale, "ipd.occupiedLabel")}
                />
                <div className="min-w-[140px] flex-1 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#1D63D8]" />
                      {t(locale, "ipd.occupied")}
                    </span>
                    <span className="font-bold text-slate-900">
                      {IPD_BED_SUMMARY.occupied}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                      {t(locale, "ipd.available")}
                    </span>
                    <span className="font-bold text-slate-900">
                      {IPD_BED_SUMMARY.available}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      {t(locale, "ipd.maintenance")}
                    </span>
                    <span className="font-bold text-slate-900">
                      {IPD_BED_SUMMARY.maintenance}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {IPD_WARDS.map((ward) => {
                  const pct = Math.round((ward.occupied / ward.total) * 100);
                  return (
                    <div key={ward.id}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">
                          {ward.name}
                        </span>
                        <span className="text-slate-500">
                          {ward.occupied}/{ward.total}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#1D63D8]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Lower Operations & Activity Row */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Doctor / department queue + Low-stock alerts stacked on left */}
            <div className="space-y-4 xl:col-span-8">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    {t(locale, "queue.title")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t(locale, "queue.sub")}
                  </p>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11.5px] font-semibold text-slate-700">
                        <th className="py-2.5 pr-4">{t(locale, "queue.colDoctor")}</th>
                        <th className="py-2.5 pr-4">
                          {t(locale, "queue.colDepartment")}
                        </th>
                        <th className="py-2.5 text-center">
                          {t(locale, "queue.colWaiting")}
                        </th>
                        <th className="py-2.5 text-center">
                          {t(locale, "queue.colConsulting")}
                        </th>
                        <th className="py-2.5 text-center">
                          {t(locale, "queue.colCompleted")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {liveDoctorQueue.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">
                            {row.doctor}
                          </td>
                          <td className="py-3 pr-4 text-slate-500">
                            {row.department}
                          </td>
                          <td className="py-3 text-center">
                            <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold text-slate-600">
                              {row.waiting}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-blue-50 px-2 text-xs font-semibold text-blue-600">
                              {row.inConsultation}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-emerald-50 px-2 text-xs font-semibold text-emerald-600">
                              {row.completed}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Low-stock alerts */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-slate-900">
                    {t(locale, "lowStock.title")}
                  </h3>
                  <Link
                    href="/pharmacy"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    {t(locale, "lowStock.viewAll")}
                  </Link>
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                  {LOW_STOCK_ALERTS.slice(0, 5).map((med) => (
                    <div
                      key={med.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                          <PackagePlus className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">
                            {med.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {t(locale, "lowStock.reorderAt")} {med.reorderLevel}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-600">
                        {med.left} {t(locale, "lowStock.left")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent activity */}
            <div className="self-start rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-slate-900">
                  {t(locale, "activity.title")}
                </h3>
                <button
                  type="button"
                  onClick={() => setAuditDrawerOpen(true)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {t(locale, "activity.auditLog")}
                </button>
              </div>

              <div className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-slate-200">
                {RECENT_ACTIVITY.map((event) => (
                  <div key={event.id} className="relative pl-6">
                    <span className="absolute left-0 top-1 h-2.5 w-2.5 rounded-full border-2 border-blue-600 bg-white" />
                    <div className="text-xs font-semibold text-slate-900">
                      {event.action} · {event.module}
                    </div>
                    {event.detail && (
                      <div className="mt-0.5 text-xs text-slate-600">
                        {event.detail}
                      </div>
                    )}
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {event.actor} · {event.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
