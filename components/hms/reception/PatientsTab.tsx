"use client";

import React, { useMemo, useState } from "react";
import {
  BedDouble,
  Calendar,
  CalendarCheck,
  ChevronRight,
  ListFilter,
  Search,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { PatientRecord } from "@/lib/hms-data";
import { useHms } from "../HmsContext";

type PatientFilterPill =
  | "all"
  | "new-today"
  | "visited-week"
  | "with-dues"
  | "admitted"
  | "upcoming-appt";

export function PatientsTab({
  onNewPatient,
  onOpdVisit,
  onBookAppointment,
  onSelectPatient,
}: {
  onNewPatient: () => void;
  onOpdVisit: (p: PatientRecord) => void;
  onBookAppointment: (p: PatientRecord) => void;
  onSelectPatient: (p: PatientRecord) => void;
}) {
  const { patients, appointments } = useHms();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPill, setFilterPill] = useState<PatientFilterPill>("all");
  const [sortBy, setSortBy] = useState<"recent" | "name" | "visits">("recent");

  const upcomingPatientIds = useMemo(
    () =>
      new Set(
        appointments
          .filter((a) => a.status === "booked" || a.status === "confirmed")
          .map((a) => a.patientId)
      ),
    [appointments]
  );

  const summary = useMemo(() => {
    const newToday = patients.filter((p) => p.registeredToday).length;
    const visitedWeek = patients.filter((p) => p.visitedThisWeek).length;
    const duesPatients = patients.filter((p) => p.balanceDue > 0);
    const totalDues = duesPatients.reduce((s, p) => s + p.balanceDue, 0);
    const admittedCount = patients.filter((p) => p.admitted).length;
    return {
      total: patients.length,
      newToday,
      visitedWeek,
      duesCount: duesPatients.length,
      totalDues,
      admittedCount,
    };
  }, [patients]);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = patients.filter((p) => {
      if (filterPill === "new-today" && !p.registeredToday) return false;
      if (filterPill === "visited-week" && !p.visitedThisWeek) return false;
      if (filterPill === "with-dues" && p.balanceDue <= 0) return false;
      if (filterPill === "admitted" && !p.admitted) return false;
      if (filterPill === "upcoming-appt" && !upcomingPatientIds.has(p.id))
        return false;

      if (q) {
        return (
          p.fullName.toLowerCase().includes(q) ||
          p.uhid.toLowerCase().includes(q) ||
          p.mobile.includes(q)
        );
      }
      return true;
    });

    if (sortBy === "name") {
      return [...list].sort((a, b) => a.fullName.localeCompare(b.fullName));
    }
    if (sortBy === "visits") {
      return [...list].sort((a, b) => b.visitsCount - a.visitsCount);
    }
    return list;
  }, [filterPill, patients, searchQuery, sortBy, upcomingPatientIds]);

  const kpiCards = [
    {
      key: "all" as const,
      value: `${summary.total}`,
      label: "Total patients",
      icon: Users,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      key: "new-today" as const,
      value: `${summary.newToday}`,
      label: "New today",
      icon: UserPlus,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "visited-week" as const,
      value: `${summary.visitedWeek}`,
      label: "Visited this week",
      icon: Calendar,
      tone: "bg-sky-50 text-sky-600",
    },
    {
      key: "with-dues" as const,
      value: `₹${summary.totalDues}`,
      label: `Dues · ${summary.duesCount} patients`,
      icon: Wallet,
      tone: "bg-rose-50 text-rose-500",
    },
    {
      key: "admitted" as const,
      value: `${summary.admittedCount}`,
      label: "Admitted now",
      icon: BedDouble,
      tone: "bg-violet-50 text-violet-600",
    },
  ];

  const pills: Array<{ id: PatientFilterPill; label: string; count?: number }> = [
    { id: "all", label: "All" },
    { id: "new-today", label: "New today" },
    { id: "visited-week", label: "Visited this week" },
    { id: "with-dues", label: "With dues", count: summary.duesCount },
    { id: "admitted", label: "Admitted", count: summary.admittedCount },
    { id: "upcoming-appt", label: "Upcoming appointment" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Patients</h2>
          <p className="text-xs text-slate-500">
            {summary.total} registered · one UHID per person, linked to every visit and bill.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewPatient}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B5FD9] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1550BA]"
        >
          <UserPlus className="h-4 w-4" />
          <span>New patient</span>
        </button>
      </div>

      {/* 5 Summary Cards */}
      <div className="flex flex-wrap gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setFilterPill(card.key)}
              className={`flex min-w-[168px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left shadow-2xs transition ${
                filterPill === card.key
                  ? "border-blue-400 bg-blue-50/35"
                  : "border-slate-200/80 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight text-slate-900">
                    {card.value}
                  </div>
                  <div className="text-[11px] text-slate-500">{card.label}</div>
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Directory Panel */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-[240px] flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 focus-within:border-blue-500">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, UHID or mobile"
              className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
            <ListFilter className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "recent" | "name" | "visits")
              }
              className="bg-transparent outline-none"
            >
              <option value="recent">Recent</option>
              <option value="name">Name (A–Z)</option>
              <option value="visits">Most visits</option>
            </select>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {pills.map((pill) => {
            const active = filterPill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilterPill(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#DCE7FA] text-slate-900"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{pill.label}</span>
                {typeof pill.count === "number" && (
                  <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {pill.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Patients Table */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Patient</th>
                <th className="py-2.5 pr-4">Contact</th>
                <th className="py-2.5 pr-4">Last visit</th>
                <th className="py-2.5 pr-4 text-center">Visits</th>
                <th className="py-2.5 pr-4">Balance</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No patients match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(p)}
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B5FD9] text-xs font-bold text-white">
                          {p.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {p.fullName}
                            </span>
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                              {p.uhid}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {p.ageYears}Y · {p.gender}
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-slate-800">{p.mobile}</div>
                      <div className="text-[11px] text-slate-400">
                        {p.alternateMobile ?? "—"}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-slate-800">
                        {p.lastVisitDate ?? "No visits yet"}
                      </div>
                      {p.lastVisitDoctor && (
                        <div className="text-[11px] text-slate-400">
                          {p.lastVisitDoctor}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-center">
                      <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-slate-100 px-2 font-semibold text-slate-700">
                        {p.visitsCount}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      {p.balanceDue > 0 ? (
                        <span className="font-bold text-rose-600">
                          ₹{p.balanceDue}
                        </span>
                      ) : (
                        <span className="text-slate-500">No dues</span>
                      )}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpdVisit(p)}
                          title="Create OPD visit"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100"
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookAppointment(p)}
                          title="Book appointment"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectPatient(p)}
                          title="Open patient profile"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
