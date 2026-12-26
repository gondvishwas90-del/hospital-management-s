"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BriefcaseMedical,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Hourglass,
  IndianRupee,
  ListChecks,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useReception } from "@/features/reception/hooks/use-reception";
import type { ReceptionTabId } from "@/features/reception/types/reception.types";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import {
  DISPLAY_FULL_DATE,
  TODAY_ISO,
  TOMORROW_ISO,
} from "@/lib/date-utils";
import type { PatientRecord } from "@/types/hms.types";

export function ReceptionDeskTab({
  onNavigateTab,
  onNewPatient,
  onOpdVisit,
  onSelectPatient,
}: {
  onNavigateTab: (tab: ReceptionTabId) => void;
  onNewPatient: () => void;
  onOpdVisit: (p: PatientRecord) => void;
  onSelectPatient: (p: PatientRecord) => void;
}) {
  const {
    patients,
    appointments,
    encounters,
    collectionToday,
    updateAppointmentStatus,
  } = useReception();

  const [searchQuery, setSearchQuery] = useState("");
  const [apptDay, setApptDay] = useState<"today" | "tomorrow">("today");
  const [apptFilter, setApptFilter] = useState<"yet" | "all">("yet");

  const activeEncounters = encounters.filter((e) => e.status !== "cancelled");
  const waitingCount = activeEncounters.filter((e) => e.status === "waiting").length;
  const consultingCount = activeEncounters.filter((e) => e.status === "in-consultation").length;
  const completedCount = activeEncounters.filter((e) => e.status === "completed").length;
  const newRegistrationsCount = patients.filter((p) => p.registeredToday).length;

  const assignedPatientIds = useMemo(
    () => new Set(activeEncounters.map((e) => e.patientId)),
    [activeEncounters]
  );

  const matchingPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return q
      ? patients.filter(
          (p) =>
            p.fullName.toLowerCase().includes(q) ||
            p.uhid.toLowerCase().includes(q) ||
            p.mobile.includes(q) ||
            (p.guardianName ?? "").toLowerCase().includes(q)
        )
      : patients.filter((p) => !assignedPatientIds.has(p.id)).slice(0, 3);
  }, [assignedPatientIds, patients, searchQuery]);

  const targetDate = apptDay === "today" ? TODAY_ISO : TOMORROW_ISO;
  const todayAppts = appointments.filter((a) => a.date === TODAY_ISO);
  const tomorrowAppts = appointments.filter((a) => a.date === TOMORROW_ISO);
  const dayAppts = appointments.filter((a) => a.date === targetDate);
  const yetToArriveToday = todayAppts.filter(
    (a) => a.status === "booked" || a.status === "confirmed"
  ).length;
  const checkedInToday = todayAppts.filter(
    (a) =>
      a.status === "checked-in" ||
      a.status === "waiting" ||
      a.status === "in-consultation" ||
      a.status === "completed"
  ).length;

  const visibleAppts =
    apptFilter === "yet"
      ? dayAppts.filter((a) => a.status === "booked" || a.status === "confirmed")
      : dayAppts;

  const onOpdDoctors = DOCTORS_MASTER.filter((d) => d.isOnOpd);
  const offOpdDoctors = DOCTORS_MASTER.filter((d) => !d.isOnOpd);

  const miniStats = [
    { label: "Today's OPD", value: activeEncounters.length, icon: Users, onClick: () => onNavigateTab("queue") },
    { label: "Waiting", value: waitingCount, icon: Hourglass, onClick: () => onNavigateTab("queue") },
    { label: "In consultation", value: consultingCount, icon: BriefcaseMedical, onClick: () => onNavigateTab("queue") },
    { label: "Completed", value: completedCount, icon: CheckCircle2, onClick: () => onNavigateTab("queue") },
    { label: "New registrations", value: newRegistrationsCount, icon: UserPlus, onClick: () => onNavigateTab("patients") },
    { label: "Collected today", value: `₹${collectionToday}`, icon: IndianRupee, onClick: () => onNavigateTab("queue") },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reception Desk"
        subtitle={DISPLAY_FULL_DATE}
        actions={
          <Button variant="secondary" onClick={() => onNavigateTab("queue")}>
            <ListChecks className="h-3.5 w-3.5" />
            <span>OPD queue</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {miniStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={stat.onClick}
              className="fy-focus flex items-center justify-between gap-2 rounded-[20px] bg-card px-3.5 py-3 text-left shadow-[var(--fy-shadow)] transition hover:-translate-y-0.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight text-foreground">{stat.value}</div>
                  <div className="truncate text-[11px] text-muted-foreground">{stat.label}</div>
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-7">
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">Find patient</h3>
                <p className="text-xs text-muted-foreground">
                  Always search before registering, to keep one UHID per patient.
                </p>
              </div>
              <Button onClick={onNewPatient}>
                <UserPlus className="h-3.5 w-3.5" />
                <span>New patient</span>
              </Button>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-full bg-muted px-4 py-2.5 focus-within:ring-2 focus-within:ring-[var(--fy-600)]">
              <Search className="h-4 w-4 shrink-0 text-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, mobile, UHID, guardian or ID..."
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-[var(--fy-faint)]"
              />
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs font-medium text-muted-foreground">
                {searchQuery.trim()
                  ? `Search results (${matchingPatients.length})`
                  : "Not yet assigned to a doctor"}
              </div>
              <div className="divide-y divide-border/70">
                {matchingPatients.length === 0 ? (
                  <div className="py-5 text-center text-xs text-muted-foreground">
                    No matching patient found. Click <strong>New patient</strong> to register.
                  </div>
                ) : (
                  matchingPatients.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(p)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#cdeccf] text-xs font-bold text-[#131a15]">
                          {p.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-foreground">{p.fullName}</span>
                            <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                              {p.uhid}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {p.ageYears}Y · {p.gender} · {p.mobile} · {p.visitsCount} visits
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(p)}
                          className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                          aria-label="Inspect patient"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <Button size="sm" onClick={() => onOpdVisit(p)}>
                          <CalendarCheck className="h-3.5 w-3.5" />
                          <span>OPD visit</span>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--fy-soft)] text-[var(--fy-text)]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">Appointments today</h3>
                  <p className="text-xs text-muted-foreground">
                    {yetToArriveToday} yet to arrive · {checkedInToday} checked in
                  </p>
                </div>
              </div>

              <div className="inline-flex overflow-hidden rounded-full bg-muted p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setApptDay("today")}
                  className={`rounded-full px-3 py-1 transition ${
                    apptDay === "today" ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Today {todayAppts.length}
                </button>
                <button
                  type="button"
                  onClick={() => setApptDay("tomorrow")}
                  className={`rounded-full px-3 py-1 transition ${
                    apptDay === "tomorrow" ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Tomorrow {tomorrowAppts.length}
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setApptFilter("yet")}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  apptFilter === "yet" ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                Yet to arrive {dayAppts.filter((a) => a.status === "booked" || a.status === "confirmed").length}
              </button>
              <button
                type="button"
                onClick={() => setApptFilter("all")}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                  apptFilter === "all" ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                All {apptDay} {dayAppts.length}
              </button>
            </div>

            {visibleAppts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Calendar className="mb-2 h-6 w-6 opacity-60" />
                <p className="text-xs">
                  No appointments {apptDay === "today" ? "today" : "tomorrow"}.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-border/70">
                {visibleAppts.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div>
                      <div className="font-semibold text-foreground">
                        {a.timeSlot} · {a.patientName} <span className="text-[var(--fy-text)]">({a.uhid})</span>
                      </div>
                      <div className="text-muted-foreground">
                        {a.doctorName} · {a.department}
                      </div>
                    </div>
                    {a.status === "booked" || a.status === "confirmed" ? (
                      <Button size="sm" onClick={() => updateAppointmentStatus(a.id, "checked-in")}>
                        Check in
                      </Button>
                    ) : (
                      <span className="rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 font-semibold text-[var(--fy-text)]">
                        {a.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigateTab("appointments")}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[var(--fy-text)] hover:bg-[var(--fy-soft)]"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>All appointments</span>
              </button>
            </div>
          </div>
        </div>

        <div className="xl:col-span-5">
          <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[18px] font-medium tracking-[-0.02em] text-foreground">Live OPD queue</h3>
                <p className="text-xs text-muted-foreground">Who is with each doctor now, and who is next</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("queue")}
                className="rounded-full px-3 py-1 text-xs font-semibold text-[var(--fy-text)] hover:bg-[var(--fy-soft)]"
              >
                Open queue
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {onOpdDoctors.map((doc) => {
                const docEncounters = activeEncounters.filter((e) => e.doctorId === doc.id);
                const nowPatient = docEncounters.find((e) => e.status === "in-consultation");
                const docWaiting = docEncounters.filter((e) => e.status === "waiting").length;
                const docDone = docEncounters.filter((e) => e.status === "completed").length;
                const docApptsToCome = todayAppts.filter(
                  (a) => a.doctorId === doc.id && (a.status === "booked" || a.status === "confirmed")
                ).length;

                return (
                  <div key={doc.id} className="rounded-[16px] bg-muted p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#cfd6f7] text-xs font-bold text-[#131a15]">
                          {doc.initials}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-foreground">{doc.name}</div>
                          <div className="text-xs text-muted-foreground">{doc.department}</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fy-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--fy-text)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--fy-600)]" />
                        {doc.opdBadge}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex w-14 flex-col items-center justify-center rounded-xl bg-card py-1.5 text-center shadow-2xs">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">NOW</span>
                        <span className="text-xs font-bold text-foreground">
                          {nowPatient ? nowPatient.tokenNumber : "—"}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {nowPatient
                          ? `${nowPatient.patientName} (${nowPatient.uhid})`
                          : docWaiting > 0
                          ? `${docWaiting} waiting in queue`
                          : "No one waiting"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-border/70 pt-2.5 text-[11.5px]">
                      <span className="text-muted-foreground">
                        <Hourglass className="mr-1 inline h-3 w-3" />
                        {docWaiting} waiting
                      </span>
                      <span className="font-semibold text-[var(--fy-text)]">
                        <CheckCircle2 className="mr-1 inline h-3 w-3" />
                        {docDone} done
                      </span>
                      <span className="text-muted-foreground">
                        <Calendar className="mr-1 inline h-3 w-3" />
                        {docApptsToCome} appointments to come
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Not in OPD now: {offOpdDoctors.map((d) => d.name).join(", ")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
