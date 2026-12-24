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
import {
  DOCTORS_MASTER,
  TODAY_ISO,
  TOMORROW_ISO,
  type PatientRecord,
} from "@/lib/hms-data";
import { useHms } from "../HmsContext";

export type ReceptionTabId = "desk" | "appointments" | "queue" | "patients";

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
  } = useHms();

  const [searchQuery, setSearchQuery] = useState("");
  const [apptDay, setApptDay] = useState<"today" | "tomorrow">("today");
  const [apptFilter, setApptFilter] = useState<"yet" | "all">("yet");

  const activeEncounters = encounters.filter((e) => e.status !== "cancelled");
  const waitingCount = activeEncounters.filter((e) => e.status === "waiting").length;
  const consultingCount = activeEncounters.filter(
    (e) => e.status === "in-consultation"
  ).length;
  const completedCount = activeEncounters.filter(
    (e) => e.status === "completed"
  ).length;
  const newRegistrationsCount = patients.filter((p) => p.registeredToday).length;

  const assignedPatientIds = useMemo(
    () => new Set(activeEncounters.map((e) => e.patientId)),
    [activeEncounters]
  );

  const matchingPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? patients.filter(
          (p) =>
            p.fullName.toLowerCase().includes(q) ||
            p.uhid.toLowerCase().includes(q) ||
            p.mobile.includes(q) ||
            (p.guardianName ?? "").toLowerCase().includes(q)
        )
      : patients.filter((p) => !assignedPatientIds.has(p.id)).slice(0, 3);
    return list;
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
    {
      label: "Today's OPD",
      value: activeEncounters.length,
      icon: Users,
      tone: "bg-blue-50 text-blue-600",
      onClick: () => onNavigateTab("queue"),
    },
    {
      label: "Waiting",
      value: waitingCount,
      icon: Hourglass,
      tone: "bg-amber-50 text-amber-500",
      onClick: () => onNavigateTab("queue"),
    },
    {
      label: "In consultation",
      value: consultingCount,
      icon: BriefcaseMedical,
      tone: "bg-violet-50 text-violet-600",
      onClick: () => onNavigateTab("queue"),
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
      onClick: () => onNavigateTab("queue"),
    },
    {
      label: "New registrations",
      value: newRegistrationsCount,
      icon: UserPlus,
      tone: "bg-sky-50 text-sky-600",
      onClick: () => onNavigateTab("patients"),
    },
    {
      label: "Collected today",
      value: `₹${collectionToday}`,
      icon: IndianRupee,
      tone: "bg-emerald-50 text-emerald-600",
      onClick: () => onNavigateTab("queue"),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Reception Desk</h2>
          <p className="text-xs text-slate-500">Thursday, 24 Dec 2026</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("queue")}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-50"
        >
          <ListChecks className="h-3.5 w-3.5 text-slate-600" />
          <span>OPD queue</span>
        </button>
      </div>

      {/* 6 Mini Stat Strip Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {miniStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={stat.onClick}
              className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 text-left shadow-2xs transition hover:border-blue-300 hover:shadow-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold leading-tight text-slate-900">
                    {stat.value}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {stat.label}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Column: Find patient + Appointments today */}
        <div className="space-y-5 xl:col-span-7">
          {/* Find patient card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Find patient</h3>
                <p className="text-xs text-slate-500">
                  Always search before registering, to keep one UHID per patient.
                </p>
              </div>
              <button
                type="button"
                onClick={onNewPatient}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B5FD9] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1550BA]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>New patient</span>
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-blue-500 bg-white px-3.5 py-2.5 ring-2 ring-blue-100">
              <Search className="h-4 w-4 shrink-0 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, mobile, UHID, guardian or ID..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="mt-4">
              <div className="mb-2 text-xs font-medium text-slate-500">
                {searchQuery.trim()
                  ? `Search results (${matchingPatients.length})`
                  : "Not yet assigned to a doctor"}
              </div>
              <div className="divide-y divide-slate-100">
                {matchingPatients.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-500">
                    No matching patient found. Click <strong>New patient</strong> to register.
                  </div>
                ) : (
                  matchingPatients.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectPatient(p)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1B5FD9] text-xs font-bold text-white">
                          {p.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-slate-900">
                              {p.fullName}
                            </span>
                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                              {p.uhid}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500">
                            {p.ageYears}Y · {p.gender} · {p.mobile} · {p.visitsCount} visits
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectPatient(p)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          aria-label="Inspect patient"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpdVisit(p)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5FD9] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1550BA]"
                        >
                          <CalendarCheck className="h-3.5 w-3.5" />
                          <span>OPD visit</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Appointments today card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Appointments today
                  </h3>
                  <p className="text-xs text-slate-500">
                    {yetToArriveToday} yet to arrive · {checkedInToday} checked in
                  </p>
                </div>
              </div>

              <div className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setApptDay("today")}
                  className={`rounded-full px-3 py-1 transition ${
                    apptDay === "today"
                      ? "bg-[#DCE7FA] text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Today {todayAppts.length}
                </button>
                <button
                  type="button"
                  onClick={() => setApptDay("tomorrow")}
                  className={`rounded-full px-3 py-1 transition ${
                    apptDay === "tomorrow"
                      ? "bg-[#DCE7FA] text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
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
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  apptFilter === "yet"
                    ? "bg-[#DCE7FA] text-slate-900"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Yet to arrive {dayAppts.filter((a) => a.status === "booked" || a.status === "confirmed").length}
              </button>
              <button
                type="button"
                onClick={() => setApptFilter("all")}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  apptFilter === "all"
                    ? "bg-[#DCE7FA] text-slate-900"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                All {apptDay} {dayAppts.length}
              </button>
            </div>

            {visibleAppts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400">
                <Calendar className="mb-2 h-6 w-6 text-slate-400" />
                <p className="text-xs text-slate-500">
                  No appointments {apptDay === "today" ? "today" : "tomorrow"}.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {visibleAppts.map((a) => (
                  <div
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {a.timeSlot} · {a.patientName}{" "}
                        <span className="text-blue-700">({a.uhid})</span>
                      </div>
                      <div className="text-slate-500">
                        {a.doctorName} · {a.department}
                      </div>
                    </div>
                    {a.status === "booked" || a.status === "confirmed" ? (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(a.id, "checked-in")}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Check in
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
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
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                <ArrowRight className="h-3.5 w-3.5" />
                <span>All appointments</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live OPD queue */}
        <div className="xl:col-span-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">Live OPD queue</h3>
                <p className="text-xs text-slate-500">
                  Who is with each doctor now, and who is next
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("queue")}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                Open queue
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {onOpdDoctors.map((doc) => {
                const docEncounters = activeEncounters.filter(
                  (e) => e.doctorId === doc.id
                );
                const nowPatient = docEncounters.find(
                  (e) => e.status === "in-consultation"
                );
                const docWaiting = docEncounters.filter(
                  (e) => e.status === "waiting"
                ).length;
                const docDone = docEncounters.filter(
                  (e) => e.status === "completed"
                ).length;
                const docApptsToCome = todayAppts.filter(
                  (a) =>
                    a.doctorId === doc.id &&
                    (a.status === "booked" || a.status === "confirmed")
                ).length;

                return (
                  <div
                    key={doc.id}
                    className="rounded-2xl border border-slate-200/90 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B5FD9] text-xs font-bold text-white">
                          {doc.initials}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {doc.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {doc.department}
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {doc.opdBadge}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex w-14 flex-col items-center justify-center rounded-xl bg-slate-100 py-1.5 text-center">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                          NOW
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {nowPatient ? nowPatient.tokenNumber : "—"}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {nowPatient
                          ? `${nowPatient.patientName} (${nowPatient.uhid})`
                          : docWaiting > 0
                          ? `${docWaiting} waiting in queue`
                          : "No one waiting"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-2.5 text-[11.5px]">
                      <span className="text-slate-600">
                        <Hourglass className="mr-1 inline h-3 w-3 text-slate-400" />
                        {docWaiting} waiting
                      </span>
                      <span className="font-semibold text-emerald-600">
                        <CheckCircle2 className="mr-1 inline h-3 w-3" />
                        {docDone} done
                      </span>
                      <span className="text-slate-600">
                        <Calendar className="mr-1 inline h-3 w-3 text-slate-400" />
                        {docApptsToCome} appointments to come
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-xs leading-relaxed text-slate-500">
              Not in OPD now:{" "}
              {offOpdDoctors.map((d) => d.name).join(", ")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
