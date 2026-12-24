"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BriefcaseMedical,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Hourglass,
  UserCheck,
  UserX,
} from "lucide-react";
import {
  DOCTORS_MASTER,
  STANDARD_OPD_SLOTS,
  TODAY_ISO,
  type AppointmentStatus,
} from "@/lib/hms-data";
import { useHms } from "../HmsContext";

type SubView =
  | "schedule"
  | "list"
  | "follow-ups"
  | "waiting-list"
  | "doctor-schedules"
  | "history"
  | "settings";

function shiftIsoDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatDateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  const formatted = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return iso === TODAY_ISO ? `${formatted} (today)` : formatted;
}

export function AppointmentsTab({
  onOpenBooking,
}: {
  onOpenBooking: (opts?: { doctorId?: string; timeSlot?: string; date?: string }) => void;
}) {
  const { appointments, updateAppointmentStatus } = useHms();
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [selectedDoctorId, setSelectedDoctorId] = useState("all");
  const [subView, setSubView] = useState<SubView>("schedule");
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | "all" | "follow-up">("all");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        setSelectedDate((d) => shiftIsoDate(d, -1));
      } else if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        setSelectedDate((d) => shiftIsoDate(d, 1));
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onOpenBooking({ date: selectedDate });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenBooking, selectedDate]);

  const dayAppointments = useMemo(
    () => appointments.filter((a) => a.date === selectedDate),
    [appointments, selectedDate]
  );

  const counts = useMemo(() => {
    const byStatus = (s: AppointmentStatus) =>
      dayAppointments.filter((a) => a.status === s).length;
    return {
      today: dayAppointments.length,
      booked: byStatus("booked"),
      confirmed: byStatus("confirmed"),
      checkedIn: byStatus("checked-in"),
      waiting: byStatus("waiting"),
      inConsultation: byStatus("in-consultation"),
      completed: byStatus("completed"),
      cancelled: byStatus("cancelled"),
      noShow: byStatus("no-show"),
      followUps: dayAppointments.filter((a) => a.followUpDue).length,
    };
  }, [dayAppointments]);

  const statusCards = [
    {
      key: "all" as const,
      label: "Today's appointments",
      value: counts.today,
      icon: Calendar,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      key: "booked" as const,
      label: "Booked",
      value: counts.booked,
      icon: Calendar,
      tone: "bg-sky-50 text-sky-600",
    },
    {
      key: "confirmed" as const,
      label: "Confirmed",
      value: counts.confirmed,
      icon: CalendarCheck,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      key: "checked-in" as const,
      label: "Checked-in",
      value: counts.checkedIn,
      icon: UserCheck,
      tone: "bg-violet-50 text-violet-600",
    },
    {
      key: "waiting" as const,
      label: "Waiting",
      value: counts.waiting,
      icon: Hourglass,
      tone: "bg-amber-50 text-amber-500",
    },
    {
      key: "in-consultation" as const,
      label: "In consultation",
      value: counts.inConsultation,
      icon: BriefcaseMedical,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      key: "completed" as const,
      label: "Completed",
      value: counts.completed,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "cancelled" as const,
      label: "Cancelled",
      value: counts.cancelled,
      icon: CalendarX,
      tone: "bg-rose-50 text-rose-500",
    },
    {
      key: "no-show" as const,
      label: "No-show",
      value: counts.noShow,
      icon: UserX,
      tone: "bg-red-50 text-red-500",
    },
    {
      key: "follow-up" as const,
      label: "Follow-ups due",
      value: counts.followUps,
      icon: CalendarClock,
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  const scheduleDoctors = useMemo(() => {
    if (selectedDoctorId !== "all") {
      return DOCTORS_MASTER.filter((d) => d.id === selectedDoctorId);
    }
    return DOCTORS_MASTER.filter((d) => d.isOnOpd);
  }, [selectedDoctorId]);

  const filteredListAppointments = useMemo(() => {
    return dayAppointments.filter((a) => {
      if (selectedDoctorId !== "all" && a.doctorId !== selectedDoctorId) {
        return false;
      }
      if (statusFilter === "follow-up") return Boolean(a.followUpDue);
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      return true;
    });
  }, [dayAppointments, selectedDoctorId, statusFilter]);

  const subTabs: Array<{ id: SubView; label: string }> = [
    { id: "schedule", label: "Schedule" },
    { id: "list", label: "List" },
    { id: "follow-ups", label: "Follow-ups" },
    { id: "waiting-list", label: "Waiting list" },
    { id: "doctor-schedules", label: "Doctor schedules" },
    { id: "history", label: "History" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Appointments</h2>
          <p className="text-xs text-slate-500">
            Book → check in → doctor queue. Alt+← / → change day · Alt+N book
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenBooking({ date: selectedDate })}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B5FD9] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1550BA]"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book appointment</span>
        </button>
      </div>

      {/* 10 Status Cards */}
      <div className="flex flex-wrap gap-3">
        {statusCards.map((card) => {
          const Icon = card.icon;
          const active = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => {
                setStatusFilter(card.key);
                if (card.key !== "all") setSubView("list");
              }}
              className={`flex min-w-[148px] items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left shadow-2xs transition ${
                active
                  ? "border-blue-400 bg-blue-50/40"
                  : "border-slate-200/80 bg-white hover:border-blue-300"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.tone}`}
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

      {/* Sub-tabs + Date Stepper + Doctor Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                subView === tab.id
                  ? "bg-[#DCE7FA] text-slate-900"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftIsoDate(d, -1))}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800">
              <Calendar className="h-3.5 w-3.5 text-blue-600" />
              <span>{formatDateLabel(selectedDate)}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftIsoDate(d, 1))}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200/70"
              aria-label="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="relative">
            <span className="absolute -top-2 left-3 bg-[#F5F7FA] px-1 text-[10px] font-semibold text-blue-700">
              Doctor
            </span>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
            >
              <option value="all">All doctors</option>
              {DOCTORS_MASTER.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {subView === "schedule" ? (
        <div className="space-y-4">
          {scheduleDoctors.map((doc) => {
            const docAppts = dayAppointments.filter(
              (a) => a.doctorId === doc.id && a.status !== "cancelled"
            );
            return (
              <div
                key={doc.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <div className="mb-4">
                  <h3 className="text-sm font-bold text-slate-900">{doc.name}</h3>
                  <p className="text-xs text-slate-500">
                    {doc.department} · {doc.opdWindow} · {docAppts.length}/
                    {STANDARD_OPD_SLOTS.length} booked
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-13">
                  {STANDARD_OPD_SLOTS.map((slot) => {
                    const booked = docAppts.find((a) => a.timeSlot === slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          if (!booked) {
                            onOpenBooking({
                              doctorId: doc.id,
                              timeSlot: slot,
                              date: selectedDate,
                            });
                          }
                        }}
                        className={`rounded-xl border px-2.5 py-2 text-left transition ${
                          booked
                            ? "border-blue-300 bg-blue-50/70"
                            : "border-slate-200/80 bg-slate-50/40 hover:border-blue-400 hover:bg-white"
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-slate-800">
                          {slot}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-500">
                          {booked ? booked.patientName : "—"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : subView === "doctor-schedules" ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Doctor OPD Schedules</h3>
          <div className="mt-4 divide-y divide-slate-100">
            {DOCTORS_MASTER.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{d.name}</div>
                  <div className="text-slate-500">
                    {d.department} · Window: {d.opdWindow} · Fee: ₹{d.consultationFee}
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-semibold ${
                    d.isOnOpd
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {d.isOnOpd ? d.opdBadge : "Not in OPD now"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          {filteredListAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="mb-2 h-6 w-6 text-slate-400" />
              <p className="text-xs font-medium text-slate-500">
                No appointments in &ldquo;{subView}&rdquo; for {formatDateLabel(selectedDate)}.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredListAppointments.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {a.timeSlot} · {a.patientName}{" "}
                      <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                        {a.uhid}
                      </span>
                    </div>
                    <div className="mt-0.5 text-slate-500">
                      {a.doctorName} ({a.department}) · {a.mobile}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold capitalize text-slate-700">
                      {a.status}
                    </span>
                    {(a.status === "booked" || a.status === "confirmed") && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(a.id, "checked-in")}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
                        >
                          Check in
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(a.id, "cancelled")}
                          className="rounded-lg border border-rose-200 px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
