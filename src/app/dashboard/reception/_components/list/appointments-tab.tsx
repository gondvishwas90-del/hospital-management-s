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
import { MetricStrip, type MetricStripItem } from "@/components/metrics/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useReception } from "@/features/reception/hooks/use-reception";
import { computeAppointmentCounts } from "@/features/reception/services/reception.service";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import {
  formatDateLabel,
  generateTimeSlots,
  shiftIsoDate,
  TODAY_ISO,
} from "@/lib/date-utils";
import { formatMoney } from "@/lib/utils";
import type { AppointmentStatus } from "@/types/hms.types";

type SubView =
  | "schedule"
  | "list"
  | "follow-ups"
  | "waiting-list"
  | "doctor-schedules"
  | "history"
  | "settings";

export function AppointmentsTab({
  onOpenBooking,
}: {
  onOpenBooking: (opts?: { doctorId?: string; timeSlot?: string; date?: string }) => void;
}) {
  const { config, appointments, updateAppointmentStatus } = useReception();
  const opdSlots = useMemo(
    () => generateTimeSlots(config.opdStartHour, config.opdEndHour, config.opdSlotMinutes),
    [config.opdEndHour, config.opdSlotMinutes, config.opdStartHour]
  );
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

  const counts = useMemo(
    () => computeAppointmentCounts(dayAppointments),
    [dayAppointments]
  );

  const statusCards: MetricStripItem[] = [
    { id: "all", label: "Today's appointments", value: counts.today, icon: <Calendar className="h-4 w-4" />, active: statusFilter === "all", onClick: () => setStatusFilter("all") },
    { id: "booked", label: "Booked", value: counts.booked, icon: <Calendar className="h-4 w-4" />, active: statusFilter === "booked", onClick: () => { setStatusFilter("booked"); setSubView("list"); } },
    { id: "confirmed", label: "Confirmed", value: counts.confirmed, icon: <CalendarCheck className="h-4 w-4" />, active: statusFilter === "confirmed", onClick: () => { setStatusFilter("confirmed"); setSubView("list"); } },
    { id: "checked-in", label: "Checked-in", value: counts.checkedIn, icon: <UserCheck className="h-4 w-4" />, active: statusFilter === "checked-in", onClick: () => { setStatusFilter("checked-in"); setSubView("list"); } },
    { id: "waiting", label: "Waiting", value: counts.waiting, icon: <Hourglass className="h-4 w-4" />, active: statusFilter === "waiting", onClick: () => { setStatusFilter("waiting"); setSubView("list"); } },
    { id: "in-consultation", label: "In consultation", value: counts.inConsultation, icon: <BriefcaseMedical className="h-4 w-4" />, active: statusFilter === "in-consultation", onClick: () => { setStatusFilter("in-consultation"); setSubView("list"); } },
    { id: "completed", label: "Completed", value: counts.completed, icon: <CheckCircle2 className="h-4 w-4" />, active: statusFilter === "completed", onClick: () => { setStatusFilter("completed"); setSubView("list"); } },
    { id: "cancelled", label: "Cancelled", value: counts.cancelled, icon: <CalendarX className="h-4 w-4" />, active: statusFilter === "cancelled", onClick: () => { setStatusFilter("cancelled"); setSubView("list"); } },
    { id: "no-show", label: "No-show", value: counts.noShow, icon: <UserX className="h-4 w-4" />, active: statusFilter === "no-show", onClick: () => { setStatusFilter("no-show"); setSubView("list"); } },
    { id: "follow-up", label: "Follow-ups due", value: counts.followUps, icon: <CalendarClock className="h-4 w-4" />, active: statusFilter === "follow-up", onClick: () => { setStatusFilter("follow-up"); setSubView("list"); } },
  ];

  const scheduleDoctors = useMemo(() => {
    if (selectedDoctorId !== "all") {
      return DOCTORS_MASTER.filter((d) => d.id === selectedDoctorId);
    }
    return DOCTORS_MASTER.filter((d) => d.isOnOpd);
  }, [selectedDoctorId]);

  const filteredListAppointments = useMemo(() => {
    return dayAppointments.filter((a) => {
      if (selectedDoctorId !== "all" && a.doctorId !== selectedDoctorId) return false;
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
      <PageHeader
        title="Appointments"
        subtitle="Book → check in → doctor queue. Alt+← / → change day · Alt+N book"
        actions={
          <Button onClick={() => onOpenBooking({ date: selectedDate })}>
            <CalendarCheck className="h-4 w-4" />
            <span>Book appointment</span>
          </Button>
        }
      />

      <MetricStrip items={statusCards} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-full bg-card p-1 shadow-[var(--fy-shadow)]">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                subView === tab.id ? "fy-primary text-[#f2f8f4]" : "text-muted-foreground hover:text-foreground"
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
              className="rounded-full bg-card p-2 text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
              aria-label="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-[var(--fy-shadow)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--fy-mark)]" />
              <span>{formatDateLabel(selectedDate)}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftIsoDate(d, 1))}
              className="rounded-full bg-card p-2 text-foreground shadow-2xs hover:bg-[var(--fy-soft)]"
              aria-label="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="rounded-full bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-[var(--fy-shadow)] outline-none focus:ring-2 focus:ring-[var(--fy-600)]"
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

      {subView === "schedule" ? (
        <div className="space-y-4">
          {scheduleDoctors.map((doc) => {
            const docAppts = dayAppointments.filter(
              (a) => a.doctorId === doc.id && a.status !== "cancelled"
            );
            return (
              <div key={doc.id} className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
                <div className="mb-4">
                  <h3 className="text-base font-semibold text-foreground">{doc.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {doc.department} · {doc.opdWindow} · {docAppts.length}/{opdSlots.length} booked
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-13">
                  {opdSlots.map((slot) => {
                    const booked = docAppts.find((a) => a.timeSlot === slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          if (!booked) {
                            onOpenBooking({ doctorId: doc.id, timeSlot: slot, date: selectedDate });
                          }
                        }}
                        className={`rounded-[14px] px-2.5 py-2 text-left transition ${
                          booked
                            ? "bg-[var(--fy-soft)] ring-1 ring-[var(--fy-600)]"
                            : "bg-muted hover:bg-[var(--fy-soft)]"
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-foreground">{slot}</div>
                        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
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
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          <h3 className="text-sm font-bold text-foreground">Doctor OPD Schedules</h3>
          <div className="mt-4 divide-y divide-border/70">
            {DOCTORS_MASTER.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="font-bold text-foreground">{d.name}</div>
                  <div className="text-muted-foreground">
                    {d.department} · Window: {d.opdWindow} · Fee: {formatMoney(d.consultationFee, config.currencySymbol)}
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-semibold ${
                    d.isOnOpd ? "bg-[var(--fy-soft)] text-[var(--fy-text)]" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {d.isOnOpd ? d.opdBadge : "Not in OPD now"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {filteredListAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="mb-2 h-6 w-6 text-muted-foreground" />
              <p className="text-xs font-medium text-muted-foreground">
                No appointments in &ldquo;{subView}&rdquo; for {formatDateLabel(selectedDate)}.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {filteredListAppointments.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <div className="font-bold text-foreground">
                      {a.timeSlot} · {a.patientName}{" "}
                      <span className="rounded-full bg-[var(--fy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--fy-text)]">
                        {a.uhid}
                      </span>
                    </div>
                    <div className="mt-0.5 text-muted-foreground">
                      {a.doctorName} ({a.department}) · {a.mobile}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-muted px-2.5 py-1 font-semibold capitalize text-foreground">
                      {a.status}
                    </span>
                    {(a.status === "booked" || a.status === "confirmed") && (
                      <>
                        <Button size="sm" onClick={() => updateAppointmentStatus(a.id, "checked-in")}>
                          Check in
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => updateAppointmentStatus(a.id, "cancelled")}
                        >
                          Cancel
                        </Button>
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
