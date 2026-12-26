"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Gauge, ListChecks, Users } from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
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
    }, 3200);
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
        {/* Fernly Segmented Sub-Nav */}
        <SegmentedTabs
          id="hms-reception-tabs"
          label="Reception sub-views"
          value={activeTab}
          onChange={(tabId) => {
            setIsRegistering(false);
            setActiveTab(tabId);
          }}
          options={TAB_CONFIG.map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: <tab.Icon className="h-3.5 w-3.5" />,
          }))}
        />

        {isRegistering ? (
          <RegisterPatientView
            onCancel={() => setIsRegistering(false)}
            onRegistered={(patient) => {
              setIsRegistering(false);
              setActiveTab("patients");
              showToast(`Registered ${patient.fullName} with UHID ${patient.uhid}`);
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

      {/* Fernly Floating Bottom Pill Toast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[70] flex justify-center px-4 lg:bottom-6">
        <AnimatePresence>
          {toast ? (
            <motion.p
              key={toast}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="rounded-full bg-[var(--fy-950)] px-5 py-3 text-sm font-medium text-[#f1f8f3] shadow-[0_16px_40px_-14px_rgb(13_58_35/0.6)]"
            >
              {toast}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      {opdVisitPatient && (
        <OpdVisitModal
          key={opdVisitPatient.id}
          patient={opdVisitPatient}
          onClose={() => setOpdVisitPatient(null)}
          onCreated={(token, doctorName) =>
            showToast(`OPD Token ${token} assigned to ${doctorName}`)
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
            showToast(`Appointment booked for ${name} at ${slot}`)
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
