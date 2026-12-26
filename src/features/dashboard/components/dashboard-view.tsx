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
import { KpiCard } from "@/components/kpi-card";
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
import { useDashboardSummary } from "../hooks/use-dashboard-summary";

const KPI_ICONS: Record<string, React.ReactNode> = {
  registrations: <UserPlus className="h-5 w-5" />,
  opd: <Users className="h-5 w-5" />,
  ipd: <BedDouble className="h-5 w-5" />,
  collection: <IndianRupee className="h-5 w-5" />,
  lab: <Microscope className="h-5 w-5" />,
  pharmacy: <Pill className="h-5 w-5" />,
  lowStock: <Archive className="h-5 w-5" />,
  doctors: <BriefcaseMedical className="h-5 w-5" />,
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
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#16A34A"
          strokeWidth={strokeWidth}
        />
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
    activeEncountersCount,
    waitingNow,
    receiptCountToday,
    kpis,
    collectionDays,
    maxCollection,
    doctorQueue,
  } = useDashboardSummary();

  const [activeTab, setActiveTab] = useState<"summary" | "today">("summary");

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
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
          <span>{translate(locale, "tab.summary")}</span>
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
          <span>{translate(locale, "tab.todayBoard")}</span>
        </button>
      </div>

      {activeTab === "today" ? (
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
      ) : (
        <>
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1A5FD8] to-[#1D63DF] px-6 py-6 text-white shadow-sm">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight">
                {translate(locale, "hero.greeting")}
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                {activeEncountersCount === 0
                  ? translate(locale, "hero.subtitle")
                  : `${activeEncountersCount} OPD encounters so far today · IPD is 16% occupied.`}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-1/2 hidden h-24 w-24 -translate-y-1/2 items-center justify-center rounded-2xl bg-white/10 sm:flex"
            >
              <Activity className="h-12 w-12 text-white/35" />
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-xs">
            <div className="flex items-center gap-4">
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#E2E8F0" strokeWidth="4" />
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
                <span className="absolute text-[11px] font-bold text-slate-900">100%</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {translate(locale, "setup.title")}
                </h3>
                <p className="text-xs text-slate-500">
                  {translate(locale, "setup.subtitle")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChecklistOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-600" />
              <span>{translate(locale, "setup.button")}</span>
            </button>
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {kpis.map((kpi) => {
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
                  icon={KPI_ICONS[kpi.id]}
                  href={kpi.href}
                />
              );
            })}
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-8">
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  {translate(locale, "chart.collectionTitle")}
                </h3>
                <p className="text-xs text-slate-500">
                  {translate(locale, "chart.collectionSub")}
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <div className="flex h-52 flex-col justify-between pb-7 text-right text-[11px] text-slate-400">
                  <span>2</span>
                  <span>2</span>
                  <span>1</span>
                  <span>1</span>
                  <span>0</span>
                </div>

                <div className="relative flex-1">
                  <div className="flex h-45 flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div key={line} className="w-full border-t border-slate-100" />
                    ))}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 top-0 grid grid-cols-7 items-end gap-2 pb-0">
                    {collectionDays.map((entry) => {
                      const heightPct = Math.round((entry.amount / maxCollection) * 100);
                      const isToday = entry.day === "Today";
                      return (
                        <div key={entry.day} className="group flex h-full flex-col items-center justify-end">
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
                          <span className={`mt-2 text-[11px] ${isToday ? "font-bold text-slate-900" : "text-slate-500"}`}>
                            {entry.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-4">
              <div>
                <h3 className="text-[15px] font-bold text-slate-900">
                  {translate(locale, "ipd.cardTitle")}
                </h3>
                <p className="text-xs text-slate-500">
                  {translate(locale, "ipd.cardSub")}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <IpdDonutChart
                  percent={IPD_BED_SUMMARY.occupancyPercent}
                  occupiedLabel={translate(locale, "ipd.occupiedLabel")}
                />
                <div className="min-w-[140px] flex-1 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#1D63D8]" />
                      {translate(locale, "ipd.occupied")}
                    </span>
                    <span className="font-bold text-slate-900">{IPD_BED_SUMMARY.occupied}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                      {translate(locale, "ipd.available")}
                    </span>
                    <span className="font-bold text-slate-900">{IPD_BED_SUMMARY.available}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      {translate(locale, "ipd.maintenance")}
                    </span>
                    <span className="font-bold text-slate-900">{IPD_BED_SUMMARY.maintenance}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {IPD_WARDS.map((ward) => {
                  const pct = Math.round((ward.occupied / ward.total) * 100);
                  return (
                    <div key={ward.id}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{ward.name}</span>
                        <span className="text-slate-500">{ward.occupied}/{ward.total}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#1D63D8]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="space-y-4 xl:col-span-8">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    {translate(locale, "queue.title")}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {translate(locale, "queue.sub")}
                  </p>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11.5px] font-semibold text-slate-700">
                        <th className="py-2.5 pr-4">{translate(locale, "queue.colDoctor")}</th>
                        <th className="py-2.5 pr-4">{translate(locale, "queue.colDepartment")}</th>
                        <th className="py-2.5 text-center">{translate(locale, "queue.colWaiting")}</th>
                        <th className="py-2.5 text-center">{translate(locale, "queue.colConsulting")}</th>
                        <th className="py-2.5 text-center">{translate(locale, "queue.colCompleted")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {doctorQueue.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-semibold text-slate-900">{row.doctor}</td>
                          <td className="py-3 pr-4 text-slate-500">{row.department}</td>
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

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-slate-900">
                    {translate(locale, "lowStock.title")}
                  </h3>
                  <Link href="/dashboard/pharmacy" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                    {translate(locale, "lowStock.viewAll")}
                  </Link>
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                  {LOW_STOCK_ALERTS.slice(0, 5).map((med) => (
                    <div key={med.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                          <PackagePlus className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-900">{med.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {translate(locale, "lowStock.reorderAt")} {med.reorderLevel}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-600">
                        {med.left} {translate(locale, "lowStock.left")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="self-start rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs xl:col-span-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold text-slate-900">
                  {translate(locale, "activity.title")}
                </h3>
                <button
                  type="button"
                  onClick={() => setAuditDrawerOpen(true)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {translate(locale, "activity.auditLog")}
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
                      <div className="mt-0.5 text-xs text-slate-600">{event.detail}</div>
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
