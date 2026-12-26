"use client";

import React, { useMemo, useState } from "react";
import {
  BedDouble,
  Calendar,
  CalendarCheck,
  ChevronRight,
  ListFilter,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { AppTable, type AppTableColumn } from "@/components/data-table/app-table";
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import {
  FilterToolbar,
  type FilterPillOption,
} from "@/components/shared/filter-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useReception } from "@/features/reception/hooks/use-reception";
import {
  computePatientsSummary,
  filterPatientsDirectory,
} from "@/features/reception/services/reception.service";
import type { PatientFilterPill } from "@/features/reception/types/reception.types";
import { formatMoney } from "@/lib/utils";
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
  const { config, patients, appointments } = useReception();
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

  const kpiCards: MetricStripItem[] = [
    { id: "all", value: `${summary.total}`, label: "Total patients", icon: <Users className="h-4 w-4" />, active: filterPill === "all", onClick: () => setFilterPill("all") },
    { id: "new-today", value: `${summary.newToday}`, label: "New today", icon: <UserPlus className="h-4 w-4" />, active: filterPill === "new-today", onClick: () => setFilterPill("new-today") },
    { id: "visited-week", value: `${summary.visitedWeek}`, label: "Visited this week", icon: <Calendar className="h-4 w-4" />, active: filterPill === "visited-week", onClick: () => setFilterPill("visited-week") },
    { id: "with-dues", value: formatMoney(summary.totalDues, config.currencySymbol), label: `Dues · ${summary.duesCount} patients`, icon: <Wallet className="h-4 w-4" />, active: filterPill === "with-dues", onClick: () => setFilterPill("with-dues") },
    { id: "admitted", value: `${summary.admittedCount}`, label: "Admitted now", icon: <BedDouble className="h-4 w-4" />, active: filterPill === "admitted", onClick: () => setFilterPill("admitted") },
  ];

  const pills: FilterPillOption<PatientFilterPill>[] = [
    { id: "all", label: "All" },
    { id: "new-today", label: "New today" },
    { id: "visited-week", label: "Visited this week" },
    { id: "with-dues", label: "With dues", count: summary.duesCount },
    { id: "admitted", label: "Admitted", count: summary.admittedCount },
    { id: "upcoming-appt", label: "Upcoming appointment" },
  ];

  const patientColumns: AppTableColumn<PatientRecord>[] = [
    {
      key: "patient",
      header: "Patient",
      render: (p) => (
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
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (p) => (
        <>
          <div className="font-medium text-foreground">{p.mobile}</div>
          <div className="text-[11px] text-muted-foreground">{p.alternateMobile ?? "—"}</div>
        </>
      ),
    },
    {
      key: "lastVisit",
      header: "Last visit",
      render: (p) => (
        <>
          <div className="font-medium text-foreground">{p.lastVisitDate ?? "No visits yet"}</div>
          {p.lastVisitDoctor && (
            <div className="text-[11px] text-muted-foreground">{p.lastVisitDoctor}</div>
          )}
        </>
      ),
    },
    {
      key: "visits",
      header: "Visits",
      align: "center",
      render: (p) => (
        <span className="inline-flex h-6 min-w-[26px] items-center justify-center rounded-full bg-muted px-2 font-semibold text-foreground">
          {p.visitsCount}
        </span>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      render: (p) =>
        p.balanceDue > 0 ? (
          <span className="font-bold text-[var(--fy-rose)]">
            {formatMoney(p.balanceDue, config.currencySymbol)}
          </span>
        ) : (
          <span className="text-muted-foreground">No dues</span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (p) => (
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
      ),
    },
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

      <MetricStrip items={kpiCards} />

      <div className="space-y-5 rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
        <FilterToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search name, UHID or mobile"
          pills={pills}
          activePill={filterPill}
          onPillChange={setFilterPill}
          rightSlot={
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
          }
        />

        <AppTable
          data={filteredPatients}
          columns={patientColumns}
          rowKey={(p) => p.id}
          minWidthClass="min-w-[720px]"
          emptyMessage="No patients match the selected filters."
        />
      </div>
    </div>
  );
}
