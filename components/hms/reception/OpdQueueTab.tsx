"use client";

import React, { useMemo, useState } from "react";
import {
  BriefcaseMedical,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Hourglass,
  Inbox,
  IndianRupee,
  Receipt,
  Search,
  Users,
} from "lucide-react";
import { DOCTORS_MASTER, type EncounterStatus } from "@/lib/hms-data";
import { useHms } from "../HmsContext";

type QueuePillFilter =
  | "active"
  | "waiting"
  | "in-consultation"
  | "completed"
  | "cancelled"
  | "appointments"
  | "all";

export function OpdQueueTab() {
  const { encounters, updateEncounterStatus, collectEncounterPayment } = useHms();
  const [selectedDoctorId, setSelectedDoctorId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusPill, setStatusPill] = useState<QueuePillFilter>("active");

  const stats = useMemo(() => {
    const waiting = encounters.filter((e) => e.status === "waiting").length;
    const consulting = encounters.filter(
      (e) => e.status === "in-consultation"
    ).length;
    const completed = encounters.filter((e) => e.status === "completed").length;
    const unpaid = encounters.filter(
      (e) => !e.paid && e.status !== "cancelled"
    ).length;
    return {
      total: encounters.length,
      waiting,
      consulting,
      completed,
      unpaid,
    };
  }, [encounters]);

  const filteredEncounters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return encounters.filter((e) => {
      if (selectedDoctorId !== "all" && e.doctorId !== selectedDoctorId) {
        return false;
      }
      if (statusPill === "active") {
        if (e.status !== "waiting" && e.status !== "in-consultation") return false;
      } else if (statusPill === "waiting") {
        if (e.status !== "waiting") return false;
      } else if (statusPill === "in-consultation") {
        if (e.status !== "in-consultation") return false;
      } else if (statusPill === "completed") {
        if (e.status !== "completed") return false;
      } else if (statusPill === "cancelled") {
        if (e.status !== "cancelled") return false;
      } else if (statusPill === "appointments") {
        if (e.source !== "appointment") return false;
      }

      if (q) {
        return (
          e.patientName.toLowerCase().includes(q) ||
          e.uhid.toLowerCase().includes(q) ||
          e.mobile.includes(q) ||
          e.tokenNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [encounters, searchQuery, selectedDoctorId, statusPill]);

  const kpiCards = [
    {
      label: "Total",
      value: stats.total,
      icon: Users,
      tone: "bg-blue-50 text-blue-600",
      onClick: () => setStatusPill("all"),
    },
    {
      label: "Waiting",
      value: stats.waiting,
      icon: Hourglass,
      tone: "bg-amber-50 text-amber-500",
      onClick: () => setStatusPill("waiting"),
    },
    {
      label: "In consultation",
      value: stats.consulting,
      icon: BriefcaseMedical,
      tone: "bg-violet-50 text-violet-600",
      onClick: () => setStatusPill("in-consultation"),
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
      onClick: () => setStatusPill("completed"),
    },
    {
      label: "Unpaid",
      value: stats.unpaid,
      icon: Receipt,
      tone: "bg-rose-50 text-rose-500",
      onClick: () => setStatusPill("all"),
    },
  ];

  const doctorTabs = [
    { id: "all", name: "All doctors", count: encounters.length },
    ...DOCTORS_MASTER.map((d) => ({
      id: d.id,
      name: d.name,
      count: encounters.filter((e) => e.doctorId === d.id).length,
    })),
  ];

  const filterPills: Array<{
    id: QueuePillFilter;
    label: string;
    dot?: string;
    hasCalendar?: boolean;
  }> = [
    { id: "active", label: "Active queue" },
    { id: "waiting", label: "Waiting", dot: "bg-amber-500" },
    { id: "in-consultation", label: "In Consultation", dot: "bg-blue-600" },
    { id: "completed", label: "Completed", dot: "bg-emerald-500" },
    { id: "cancelled", label: "Cancelled", dot: "bg-rose-500" },
    { id: "appointments", label: "Appointments", hasCalendar: true },
    { id: "all", label: "All" },
  ];

  const statusBadge = (status: EncounterStatus) => {
    switch (status) {
      case "waiting":
        return "bg-amber-50 text-amber-700";
      case "in-consultation":
        return "bg-blue-50 text-blue-700";
      case "completed":
        return "bg-emerald-50 text-emerald-700";
      case "cancelled":
        return "bg-rose-50 text-rose-700";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">OPD Queue</h2>
          <p className="text-xs text-slate-500">Today&apos;s encounters and tokens</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-2xs">
          <Calendar className="h-3.5 w-3.5 text-slate-600" />
          <span>Today</span>
        </div>
      </div>

      {/* 5 Queue KPI Cards */}
      <div className="flex flex-wrap gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="flex min-w-[150px] items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-left shadow-2xs transition hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}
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

      {/* Doctor Underline Tabs */}
      <div className="flex items-center gap-5 overflow-x-auto border-b border-slate-200 pb-0 text-xs">
        {doctorTabs.map((tab) => {
          const active = selectedDoctorId === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedDoctorId(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 pb-2.5 font-semibold transition ${
                active
                  ? "border-blue-600 text-blue-700"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              <span>{tab.name}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  active
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200/80 text-slate-600"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Status Pills */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:border-blue-500 focus-within:bg-white">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Name, UHID, mobile or token..."
            className="w-full bg-transparent text-xs text-slate-900 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterPills.map((pill) => {
            const active = statusPill === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusPill(pill.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#DCE7FA] text-slate-900"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pill.dot && (
                  <span className={`h-2 w-2 rounded-full ${pill.dot}`} />
                )}
                {pill.hasCalendar && (
                  <Calendar className="h-3.5 w-3.5 text-violet-600" />
                )}
                <span>{pill.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Queue List or Empty State */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        {filteredEncounters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Inbox className="mb-2 h-8 w-8 text-slate-300" />
            <p className="text-xs font-medium text-slate-500">
              No encounters match these filters
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredEncounters.map((enc) => (
              <div
                key={enc.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-14 flex-col items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <span className="text-[10px] font-medium uppercase">Token</span>
                    <span className="text-xs font-bold">{enc.tokenNumber}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {enc.patientName}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                        {enc.uhid}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadge(
                          enc.status
                        )}`}
                      >
                        {enc.status.replace("-", " ")}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {enc.ageGender} · {enc.doctorName} ({enc.department}) · Checked in at{" "}
                      {enc.createdAtTime}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {enc.paid ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                      Paid ₹{enc.fee} ({enc.paymentMode})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => collectEncounterPayment(enc.id, "Cash")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <IndianRupee className="h-3 w-3" />
                      Collect ₹{enc.fee}
                    </button>
                  )}

                  {enc.status === "waiting" && (
                    <button
                      type="button"
                      onClick={() =>
                        updateEncounterStatus(enc.id, "in-consultation")
                      }
                      className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
                    >
                      Start consult
                    </button>
                  )}

                  {enc.status === "in-consultation" && (
                    <button
                      type="button"
                      onClick={() => updateEncounterStatus(enc.id, "completed")}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                    >
                      Complete
                    </button>
                  )}

                  {(enc.status === "waiting" || enc.status === "in-consultation") && (
                    <button
                      type="button"
                      onClick={() => updateEncounterStatus(enc.id, "cancelled")}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
