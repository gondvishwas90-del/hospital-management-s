"use client";

import React, { useMemo, useState } from "react";
import { BedDouble, CheckCircle2, Stethoscope } from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import { useDoctor } from "@/features/doctor/hooks/use-doctor";
import { computeDoctorQueueMetrics } from "@/features/doctor/services/doctor.service";
import type { DoctorModuleTab } from "@/features/doctor/types/doctor.types";
import { DOCTORS_MASTER } from "@/lib/constants/hms-constants";
import { TODAY_ISO } from "@/lib/date-utils";
import type { OpdEncounterRecord } from "@/types/hms.types";
import { WardChartView } from "../detail/ward-chart-view";
import { ConsultationWorkspace } from "../form/consultation-workspace";
import { MyQueueTab } from "../list/my-queue-tab";
import { WardRoundsTab } from "../list/ward-rounds-tab";

export function DoctorModule({
  initialTab = "queue",
}: {
  initialTab?: DoctorModuleTab;
}) {
  const {
    encounters,
    appointments,
    wardPatients,
    updateEncounterStatus,
  } = useDoctor();

  const [activeTab, setActiveTab] = useState<DoctorModuleTab>(initialTab);
  const [queueDoctorId, setQueueDoctorId] = useState<string>(DOCTORS_MASTER[0].id);
  const [wardDoctorFilterId, setWardDoctorFilterId] = useState<string>("all");
  const [activeEncounterId, setActiveEncounterId] = useState<string | null>(null);
  const [activeWardPatientId, setActiveWardPatientId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const activeEncounter = useMemo(
    () => encounters.find((e) => e.id === activeEncounterId) ?? null,
    [activeEncounterId, encounters]
  );

  const activeWardPatient = useMemo(
    () => wardPatients.find((w) => w.id === activeWardPatientId) ?? null,
    [activeWardPatientId, wardPatients]
  );

  const queueMetrics = useMemo(
    () =>
      computeDoctorQueueMetrics({
        doctorId: queueDoctorId,
        encounters,
        appointments,
        todayIso: TODAY_ISO,
      }),
    [appointments, encounters, queueDoctorId]
  );

  const handleOpenConsultation = (enc: OpdEncounterRecord) => {
    if (enc.status === "waiting") {
      updateEncounterStatus(enc.id, "in-consultation");
    }
    setActiveEncounterId(enc.id);
  };

  const breadcrumbTrail =
    activeTab === "queue"
      ? activeEncounter
        ? `Doctor / ${activeEncounter.patientName}`
        : "Doctor / My Queue"
      : activeWardPatient
      ? `Doctor / ${activeWardPatient.patientName}`
      : "Doctor / Ward Rounds";

  return (
    <HmsShell
      pageTitle="Doctor"
      breadcrumbTrail={breadcrumbTrail}
      activeNav="doctor"
    >
      <div className="mx-auto max-w-[1440px] space-y-5">
        {!activeEncounter && !activeWardPatient && (
          <SegmentedTabs
            id="hms-doctor-tabs"
            label="Doctor workspace tabs"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              {
                id: "queue",
                label: "My Queue",
                icon: <Stethoscope className="h-3.5 w-3.5" />,
              },
              {
                id: "rounds",
                label: "Ward Rounds",
                icon: <BedDouble className="h-3.5 w-3.5" />,
              },
            ]}
          />
        )}

        {activeTab === "queue" ? (
          activeEncounter ? (
            <ConsultationWorkspace
              key={activeEncounter.id}
              encounter={activeEncounter}
              waitingRemaining={queueMetrics.waiting.length}
              onBack={() => setActiveEncounterId(null)}
              onToast={showToast}
            />
          ) : (
            <MyQueueTab
              selectedDoctorId={queueDoctorId}
              onSelectDoctorId={setQueueDoctorId}
              onOpenConsultation={handleOpenConsultation}
            />
          )
        ) : activeWardPatient ? (
          <WardChartView
            key={activeWardPatient.id}
            wardPatient={activeWardPatient}
            onBack={() => setActiveWardPatientId(null)}
            onToast={showToast}
          />
        ) : (
          <WardRoundsTab
            doctorFilterId={wardDoctorFilterId}
            onDoctorFilterChange={setWardDoctorFilterId}
            onOpenChart={(wp) => setActiveWardPatientId(wp.id)}
            onToast={showToast}
          />
        )}
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)] lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-[#b3f6ff]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </HmsShell>
  );
}
