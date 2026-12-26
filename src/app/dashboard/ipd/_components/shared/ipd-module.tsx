"use client";

import React, { useMemo, useState } from "react";
import {
  BedDouble,
  CalendarClock,
  CheckCircle2,
  HeartPulse,
} from "lucide-react";
import { HmsShell } from "@/app/dashboard/_components/hms-shell";
import { SegmentedTabs } from "@/components/ui/fernly-primitives";
import { useIpd } from "@/features/ipd/hooks/use-ipd";
import type { IpdTopSection } from "@/features/ipd/types/ipd.types";
import type { IpdAdmissionRequest } from "@/types/hms.types";
import { FullIpdRecordView } from "../detail/full-ipd-record-view";
import { VitalsVisitView } from "../detail/vitals-visit-view";
import {
  AdmitPatientModal,
  CollectIpdPaymentModal,
  SendIpdIndentModal,
  TransferBedModal,
} from "../form/ipd-modals";
import { DutyRosterTab } from "../list/duty-roster-tab";
import { InpatientsTab } from "../list/inpatients-tab";
import { NursingStationTab } from "../list/nursing-station-tab";

export function IpdModule({
  initialSection = "nursing",
}: {
  initialSection?: IpdTopSection;
}) {
  const { wardPatients } = useIpd();

  const [section, setSection] = useState<IpdTopSection>(initialSection);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [vitalsVisitId, setVitalsVisitId] = useState<string | null>(null);
  const [admitModalState, setAdmitModalState] = useState<{
    wardName?: string;
    bed?: string;
    fromRequest?: IpdAdmissionRequest | null;
  } | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<string | null>(null);
  const [collectTargetId, setCollectTargetId] = useState<string | null>(null);
  const [indentTargetId, setIndentTargetId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const recordPatient = useMemo(
    () => wardPatients.find((w) => w.id === recordId) ?? null,
    [recordId, wardPatients]
  );
  const vitalsPatient = useMemo(
    () => wardPatients.find((w) => w.id === vitalsVisitId) ?? null,
    [vitalsVisitId, wardPatients]
  );
  const transferPatient = useMemo(
    () => wardPatients.find((w) => w.id === transferTargetId) ?? null,
    [transferTargetId, wardPatients]
  );
  const collectPatient = useMemo(
    () => wardPatients.find((w) => w.id === collectTargetId) ?? null,
    [collectTargetId, wardPatients]
  );
  const indentPatient = useMemo(
    () => wardPatients.find((w) => w.id === indentTargetId) ?? null,
    [indentTargetId, wardPatients]
  );

  const breadcrumbTrail = recordPatient
    ? `IPD / ${recordPatient.patientName}`
    : vitalsPatient
    ? `IPD / Vitals · ${vitalsPatient.patientName}`
    : section === "nursing"
    ? "IPD / Nursing Station"
    : section === "inpatients"
    ? "IPD / In-patients"
    : "IPD / Nurse Duty Roster";

  return (
    <HmsShell pageTitle="IPD" breadcrumbTrail={breadcrumbTrail} activeNav="ipd">
      <div className="mx-auto max-w-[1440px] space-y-5">
        {!recordPatient && !vitalsPatient && (
          <SegmentedTabs
            id="hms-ipd-tabs"
            label="IPD navigation tabs"
            value={section}
            onChange={setSection}
            options={[
              {
                id: "nursing",
                label: "Nursing Station",
                icon: <HeartPulse className="h-3.5 w-3.5" />,
              },
              {
                id: "inpatients",
                label: "In-patients",
                icon: <BedDouble className="h-3.5 w-3.5" />,
              },
              {
                id: "roster",
                label: "Duty Roster",
                icon: <CalendarClock className="h-3.5 w-3.5" />,
              },
            ]}
          />
        )}

        {recordPatient ? (
          <FullIpdRecordView
            key={recordPatient.id}
            wardPatient={recordPatient}
            onBack={() => setRecordId(null)}
            onOpenTransfer={() => setTransferTargetId(recordPatient.id)}
            onOpenCollect={() => setCollectTargetId(recordPatient.id)}
            onOpenIndent={() => setIndentTargetId(recordPatient.id)}
            onToast={showToast}
          />
        ) : vitalsPatient ? (
          <VitalsVisitView
            key={vitalsPatient.id}
            wardPatient={vitalsPatient}
            onBack={() => setVitalsVisitId(null)}
            onOpenFullRecord={() => {
              const id = vitalsPatient.id;
              setVitalsVisitId(null);
              setRecordId(id);
            }}
            onOpenIndent={() => setIndentTargetId(vitalsPatient.id)}
            onToast={showToast}
          />
        ) : section === "nursing" ? (
          <NursingStationTab
            onOpenRecord={(wp) => setRecordId(wp.id)}
            onOpenVitalsVisit={(wp) => setVitalsVisitId(wp.id)}
            onOpenIndent={(wp) => setIndentTargetId(wp.id)}
            onToast={showToast}
          />
        ) : section === "inpatients" ? (
          <InpatientsTab
            onOpenNewAdmission={(prefill) => setAdmitModalState(prefill ?? {})}
            onOpenRecord={(wp) => setRecordId(wp.id)}
            onAdmitRequest={(req) =>
              setAdmitModalState({ fromRequest: req })
            }
          />
        ) : (
          <DutyRosterTab onToast={showToast} />
        )}
      </div>

      {admitModalState && (
        <AdmitPatientModal
          open
          initialWardName={admitModalState.wardName}
          initialBed={admitModalState.bed}
          fromRequest={admitModalState.fromRequest}
          onClose={() => setAdmitModalState(null)}
          onAdmitted={(wp) => {
            showToast(`Admitted ${wp.patientName} to ${wp.ward} · Bed ${wp.bed}`);
            setRecordId(wp.id);
          }}
        />
      )}

      {transferPatient && (
        <TransferBedModal
          open
          wardPatient={transferPatient}
          onClose={() => setTransferTargetId(null)}
          onTransferred={(w, b) =>
            showToast(`Transferred ${transferPatient.patientName} to ${w} · Bed ${b}`)
          }
        />
      )}

      {collectPatient && (
        <CollectIpdPaymentModal
          open
          wardPatient={collectPatient}
          onClose={() => setCollectTargetId(null)}
          onCollected={(amt) =>
            showToast(`Collected payment / advance (${amt})`)
          }
        />
      )}

      {indentPatient && (
        <SendIpdIndentModal
          open
          wardPatient={indentPatient}
          onClose={() => setIndentTargetId(null)}
          onSent={(med) => showToast(`Indent sent to Pharmacy: ${med}`)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full fy-primary px-5 py-2.5 text-xs font-semibold shadow-[var(--fy-pop)] lg:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 text-[#cdeedb]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </HmsShell>
  );
}
