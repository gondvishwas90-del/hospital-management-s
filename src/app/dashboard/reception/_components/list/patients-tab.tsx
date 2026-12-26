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
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useReception } from "@/features/reception/hooks/use-reception";
import {
  computePatientsSummary,
  filterPatientsDirectory,
} from "@/features/reception/services/reception.service";
import type { PatientFilterPill } from "@/features/reception/types/reception.types";
import type { PatientRecord } from "@/types/hms.types";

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
  const { patients, appointments } = useReception();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPill, setFilterPill] = useState<PatientFilterPill>("all");
  const [sortBy, setSortBy] = useState<"recent" | "name" | "visits">("recent");

  const summary = useMemo(() => computePatientsSummary(patients), [patients]);

  const filteredPatients = useMemo(
    () =>
      filterPatientsDirectory({
        patients,
        appointments,
        searchQuery,
        filterPill,
        sortBy,
      }),
    [appointments, filterPill, patients, searchQuery, sortBy]
  );

  const kpiCards = [
    { key: "all" as const, value: `${summary.total}`, label: "Total patients", icon: Users },
    { key: "new-today" as const, value: `${summary.newToday}`, label: "New today", icon: UserPlus },
    { key: "visited-week" as const, value: `${summary.visitedWeek}`, label: "Visited this week", icon: Calendar },
    { key: "with-dues" as const, value: `₹${summary.totalDues}`, label: `Dues · ${summary.duesCount} patients`, icon: Wallet },
    { key: "admitted" as const, value: `${summary.admittedCount}`, label: "Admitted now", icon: BedDouble },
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
      <PageHeader
        title="Patients"
        subtitle={`${summary.total} registered · one UHID per person, linked to every visit and bill.`}
        actions={
          <Button onClick={onNewPatient}>
            <UserPlus className="h-4 w-4" />
            <span>New patient</span>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const active = filterPill === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setFilterPill(card.key)}
              className={`flex min-w-[168px] items-center justify-between gap-3 rounded-[20px] px-4 py-3 text-left shadow-[var(--fy-shadow)] transition ${
                active ? "bg-[var(--fy-soft)] ring-2 ring-[var(--fy-600)]" : "bg-card hover:-translate-y-0.5"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight text-foreground">{card.value}</div>
                  <div className="text-[11px] text-muted-foreground">{card.label}</div>
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          );
        })}
      </div>

      <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-[240px] flex-1 items-center gap-2.5 rounded-full bg-muted px-4 py-2.5 focus-within:ring-2 focus-within:ring-[var(--fy-600)]">
            <Search className="h-4 w-4 text-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, UHID or mobile"
              className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-[var(--fy-faint)]"
            />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-muted px-3.5 py-2 text-xs font-semibold text-foreground">
            <ListFilter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "recent" | "name" | "visits")}
              className="bg-transparent outline-none"
            >
              <option value="recent">Recent</option>
              <option value="name">Name (A–Z)</option>
              <option value="visits">Most visits</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {pills.map((pill) => {
            const active = filterPill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilterPill(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active ? "fy-primary text-[#f2f8f4]" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{pill.label}</span>
                {typeof pill.count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-card text-foreground"
                    }`}
                  >
                    {pill.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <th className="py-2.5 pr-4">Patient</th>
                <th className="py-2.5 pr-4">Contact</th>
                <th className="py-2.5 pr-4">Last visit</th>
                <th className="py-2.5 pr-4 text-center">Visits</th>
                <th className="py-2.5 pr-4">Balance</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-muted-foreground">
                    No patients match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/60">
                    <td className="py-3.5 pr-4">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(p)}
                        className="flex items-center gap-3 text-left"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#cdeccf] text-xs font-bold text-[#131a15]">
                          {p.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-foreground">{p.fullName}</span>
                            <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--fy-text)]">
                              {p.uhid}
                            </span>
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.ageYears}Y · {p.gender}
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-foreground">{p.mobile}</div>
                      <div className="text-[11px] text-muted-foreground">{p.alternateMobile ?? "—"}</div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-foreground">{p.lastVisitDate ?? "No visits yet"}</div>
                      {p.lastVisitDoctor && (
                        <div className="text-[11px] text-muted-foreground">{p.lastVisitDoctor}</div>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-center">
                      <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-muted px-2 font-semibold text-foreground">
                        {p.visitsCount}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4">
                      {p.balanceDue > 0 ? (
                        <span className="font-bold text-[var(--fy-rose)]">₹{p.balanceDue}</span>
                      ) : (
                        <span className="text-muted-foreground">No dues</span>
                      )}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpdVisit(p)}
                          title="Create OPD visit"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)] transition hover:brightness-95"
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onBookAppointment(p)}
                          title="Book appointment"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-[var(--fy-soft)]"
                        >
                          <Calendar className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectPatient(p)}
                          title="Open patient profile"
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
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
