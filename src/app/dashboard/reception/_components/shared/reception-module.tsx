"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Gauge,
  ListChecks,
  Users,
  X,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import {
  BookAppointmentModal,
  OpdVisitModal,
  PatientProfileModal,
} from "@/features/reception/components/reception-modals";
import type { ReceptionTabId } from "@/features/reception/types/reception.types";
import type { PatientRecord } from "@/types/hms.types";
import { ReceptionDeskTab } from "../dashboard/reception-desk-tab";
import { RegisterPatientView } from "../form/register-patient-view";
import { AppointmentsTab } from "../list/appointments-tab";
import { OpdQueueTab } from "../list/opd-queue-tab";
import { PatientsTab } from "../list/patients-tab";

const TAB_CONFIG: Array<{
  id: ReceptionTabId;
  label: string;
  pageTitle: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "desk", label: "Desk", pageTitle: "Reception Desk", Icon: Gauge },
  { id: "appointments", label: "Appointments", pageTitle: "Appointments", Icon: Calendar },
  { id: "queue", label: "OPD Queue", pageTitle: "OPD Queue", Icon: ListChecks },
  { id: "patients", label: "Patients", pageTitle: "Patients", Icon: Users },
];

export function ReceptionModule({
  initialTab = "desk",
  initialRegistering = false,
}: {
  initialTab?: ReceptionTabId;
  initialRegistering?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<ReceptionTabId>(initialTab);
  const [isRegistering, setIsRegistering] = useState(initialRegistering);
  const [opdVisitPatient, setOpdVisitPatient] = useState<PatientRecord | null>(null);
  const [profilePatient, setProfilePatient] = useState<PatientRecord | null>(null);
  const [bookingState, setBookingState] = useState<{
    open: boolean;
    patient?: PatientRecord | null;
    doctorId?: string;
    timeSlot?: string;
    date?: string;
  }>({ open: false });

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const currentTabMeta =
    TAB_CONFIG.find((t) => t.id === activeTab) ?? TAB_CONFIG[0];

  const pageTitle = isRegistering ? "Patients" : currentTabMeta.pageTitle;
  const breadcrumbText = isRegistering
    ? "Reception / Patients"
    : `Reception / ${currentTabMeta.pageTitle}`;

  return (
    <HmsShell
      pageTitle={pageTitle}
      breadcrumbTrail={breadcrumbText}
      activeNav="reception"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          {TAB_CONFIG.map((tab) => {
            const Icon = tab.Icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setIsRegistering(false);
                  setActiveTab(tab.id);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${
                  active
                    ? "border border-blue-200 bg-[#EBF2FE] text-[#1B5FD9]"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {toast && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{toast}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-emerald-600 hover:text-emerald-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {isRegistering ? (
          <RegisterPatientView
            onCancel={() => setIsRegistering(false)}
            onRegistered={(patient) => {
              setIsRegistering(false);
              setActiveTab("patients");
              showToast(`Registered ${patient.fullName} with UHID ${patient.uhid}.`);
            }}
          />
        ) : activeTab === "desk" ? (
          <ReceptionDeskTab
            onNavigateTab={setActiveTab}
            onNewPatient={() => {
              setActiveTab("patients");
              setIsRegistering(true);
            }}
            onOpdVisit={(p) => setOpdVisitPatient(p)}
            onSelectPatient={(p) => setProfilePatient(p)}
          />
        ) : activeTab === "appointments" ? (
          <AppointmentsTab
            onOpenBooking={(opts) =>
              setBookingState({
                open: true,
                doctorId: opts?.doctorId,
                timeSlot: opts?.timeSlot,
                date: opts?.date,
              })
            }
          />
        ) : activeTab === "queue" ? (
          <OpdQueueTab />
        ) : (
          <PatientsTab
            onNewPatient={() => setIsRegistering(true)}
            onOpdVisit={(p) => setOpdVisitPatient(p)}
            onBookAppointment={(p) => setBookingState({ open: true, patient: p })}
            onSelectPatient={(p) => setProfilePatient(p)}
          />
        )}
      </div>

      {opdVisitPatient && (
        <OpdVisitModal
          key={opdVisitPatient.id}
          patient={opdVisitPatient}
          onClose={() => setOpdVisitPatient(null)}
          onCreated={(token, doctorName) =>
            showToast(`OPD Token ${token} assigned to ${doctorName}.`)
          }
        />
      )}

      {bookingState.open && (
        <BookAppointmentModal
          key={`${bookingState.patient?.id ?? "any"}_${bookingState.doctorId ?? ""}_${bookingState.timeSlot ?? ""}_${bookingState.date ?? ""}`}
          initialPatient={bookingState.patient}
          initialDoctorId={bookingState.doctorId}
          initialTimeSlot={bookingState.timeSlot}
          initialDate={bookingState.date}
          onClose={() => setBookingState({ open: false })}
          onBooked={(name, slot) =>
            showToast(`Appointment booked for ${name} at ${slot}.`)
          }
        />
      )}

      <PatientProfileModal
        patient={profilePatient}
        onClose={() => setProfilePatient(null)}
        onOpdVisit={(p) => setOpdVisitPatient(p)}
        onBookAppointment={(p) => setBookingState({ open: true, patient: p })}
      />
    </HmsShell>
  );
}
