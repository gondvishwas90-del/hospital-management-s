"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Compass,
  KeyRound,
  Keyboard,
  ListChecks,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import {
  RECENT_ACTIVITY,
  SEARCHABLE_RECORDS,
  SETUP_CHECKLIST,
} from "@/lib/hms-data";
import { useHms } from "./HmsContext";

function ModalFrame({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            {icon}
            <div>
              <h2 className="text-base font-semibold text-slate-900">{title}</h2>
              {subtitle && (
                <p className="text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const TOUR_STEPS = [
  {
    title: "1. Navigation Sidebar & Top Bar",
    body: "Switch across Reception, Doctor, IPD, Billing, Pharmacy, Laboratory, Reports, and Setup. Use Ctrl+K anytime to jump directly to patients, bills, doctors, or medicines.",
  },
  {
    title: "2. Live Status Bell (67 alerts)",
    body: "Track real-time operational bottlenecks: pending lab orders (19), samples to receive (3), pharmacy Rx to dispense (7), low-stock alerts (6), and IPD rounds/vitals.",
  },
  {
    title: "3. KPI Summary & Charts",
    body: "Monitor today's registrations, OPD encounters, IPD ward occupancy (16% / 4 of 25 beds), 7-day collections, doctor-wise queues, audit logs, and low-stock medicines.",
  },
];

export function HmsModals() {
  const {
    searchOpen,
    setSearchOpen,
    checklistOpen,
    setChecklistOpen,
    shortcutsOpen,
    setShortcutsOpen,
    allToursOpen,
    setAllToursOpen,
    changePasswordOpen,
    setChangePasswordOpen,
    auditDrawerOpen,
    setAuditDrawerOpen,
    tourStep,
    setTourStep,
    patients,
  } = useHms();

  const [query, setQuery] = useState("");
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdMessage, setPwdMessage] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const patientItems = patients.map((p) => ({
      id: p.id,
      type: "Patient",
      title: `${p.fullName} (${p.uhid})`,
      meta: `${p.ageYears}Y · ${p.gender} · ${p.mobile}`,
      href: "/reception",
    }));
    const allItems = [...patientItems, ...SEARCHABLE_RECORDS];
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 8);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    );
  }, [patients, query]);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || newPwd.length < 6) {
      setPwdMessage("Enter your current password and a new password (min 6 characters).");
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdMessage("New password and confirmation do not match.");
      return;
    }
    setPwdMessage("Password updated for admin@hms.local.");
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
  };

  return (
    <>
      {/* Ctrl+K Command Palette */}
      <ModalFrame
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Quick Search"
        subtitle="Jump to modules, doctors, medicines, patients, or bills"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Search className="h-4 w-4" />
          </div>
        }
        maxWidth="max-w-xl"
      >
        <div className="p-4">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients, bills, doctors, medicines..."
              className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
              Esc
            </kbd>
          </div>
          <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
            {filteredRecords.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No matching records found for &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filteredRecords.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-slate-50"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500">{item.meta}</div>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.type}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </ModalFrame>

      {/* Setup 12/12 Checklist Modal */}
      <ModalFrame
        open={checklistOpen}
        onClose={() => setChecklistOpen(false)}
        title="Setup Checklist (12/12)"
        subtitle="All core HMS masters and workflows are configured"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ListChecks className="h-4 w-4" />
          </div>
        }
        maxWidth="max-w-2xl"
      >
        <div className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto px-5 py-2">
          {SETUP_CHECKLIST.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {item.id}. {item.title}
                  </div>
                  <div className="text-xs text-slate-500">{item.description}</div>
                </div>
              </div>
              <Link
                href={item.moduleHref}
                onClick={() => setChecklistOpen(false)}
                className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Open
              </Link>
            </div>
          ))}
        </div>
      </ModalFrame>

      {/* Keyboard Shortcuts Modal */}
      <ModalFrame
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Keyboard Shortcuts"
        subtitle="Navigate HMS faster without leaving your keyboard"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Keyboard className="h-4 w-4" />
          </div>
        }
      >
        <div className="space-y-2.5 p-5 text-sm">
          {[
            { label: "Open global search", keys: ["Ctrl", "K"] },
            { label: "Close active dialog or menu", keys: ["Esc"] },
            { label: "Switch between Summary & Today board", keys: ["Tab"] },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              <span className="text-slate-700">{row.label}</span>
              <div className="flex items-center gap-1">
                {row.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </ModalFrame>

      {/* All Tours Modal */}
      <ModalFrame
        open={allToursOpen}
        onClose={() => setAllToursOpen(false)}
        title="All HMS Tours"
        subtitle="Interactive walkthroughs by hospital department"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Compass className="h-4 w-4" />
          </div>
        }
      >
        <div className="space-y-2 p-5">
          {[
            { name: "Dashboard Command Center", desc: "KPIs, 7-day collection, IPD wards, queues & alerts", startTour: true },
            { name: "Reception & OPD Check-in", desc: "UHID creation, appointments, and doctor queue tokens", href: "/reception" },
            { name: "Doctor Consultation & Orders", desc: "OPD notes, prescriptions, lab orders, and IPD requests", href: "/doctor" },
            { name: "IPD Ward & Nursing Flow", desc: "Bed allocation, nurse assignment, vitals, and rounds", href: "/ipd" },
            { name: "Laboratory & Critical Alerts", desc: "Sample receiving, result verification, and critical approval", href: "/laboratory" },
          ].map((tour) => (
            <div
              key={tour.name}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 p-3"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900">{tour.name}</div>
                <div className="text-xs text-slate-500">{tour.desc}</div>
              </div>
              {tour.startTour ? (
                <button
                  type="button"
                  onClick={() => {
                    setAllToursOpen(false);
                    setTourStep(0);
                  }}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Start
                </button>
              ) : (
                <Link
                  href={tour.href ?? "/"}
                  onClick={() => setAllToursOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Go
                </Link>
              )}
            </div>
          ))}
        </div>
      </ModalFrame>

      {/* Change Password Modal */}
      <ModalFrame
        open={changePasswordOpen}
        onClose={() => {
          setChangePasswordOpen(false);
          setPwdMessage(null);
        }}
        title="Change password"
        subtitle="System Administrator (admin@hms.local)"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <KeyRound className="h-4 w-4" />
          </div>
        }
      >
        <form onSubmit={handlePasswordSubmit} className="space-y-3 p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Current password
            </label>
            <input
              type="password"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              New password
            </label>
            <input
              type="password"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          {pwdMessage && (
            <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">
              {pwdMessage}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setChangePasswordOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Update password
            </button>
          </div>
        </form>
      </ModalFrame>

      {/* Audit Log Modal / Drawer */}
      <ModalFrame
        open={auditDrawerOpen}
        onClose={() => setAuditDrawerOpen(false)}
        title="Security & Audit Log"
        subtitle="Authentication and system events for HMS"
        icon={
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ShieldAlert className="h-4 w-4" />
          </div>
        }
        maxWidth="max-w-xl"
      >
        <div className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto px-5 py-3">
          {RECENT_ACTIVITY.map((event) => (
            <div key={event.id} className="flex items-start gap-3 py-3">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border-2 border-blue-600 bg-white" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900">
                  {event.action} · {event.module}
                </div>
                {event.detail && (
                  <div className="text-xs text-rose-600">{event.detail}</div>
                )}
                <div className="mt-0.5 text-xs text-slate-500">
                  {event.actor} · {event.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ModalFrame>

      {/* Tour of this screen floating card */}
      {tourStep !== null && (
        <div className="fixed bottom-5 right-5 z-50 w-80 rounded-2xl border border-blue-200 bg-white p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              Screen Tour {tourStep + 1} / {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setTourStep(null)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Close tour"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <h3 className="mt-2 text-sm font-semibold text-slate-900">
            {TOUR_STEPS[tourStep].title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {TOUR_STEPS[tourStep].body}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTourStep(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              Skip
            </button>
            <div className="flex gap-2">
              {tourStep > 0 && (
                <button
                  type="button"
                  onClick={() => setTourStep(tourStep - 1)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  Back
                </button>
              )}
              {tourStep < TOUR_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setTourStep(tourStep + 1)}
                  className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setTourStep(null)}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  Finish
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
