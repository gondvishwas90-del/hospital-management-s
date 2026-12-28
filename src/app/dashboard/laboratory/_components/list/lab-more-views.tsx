"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Home,
  Microscope,
  PhoneCall,
  Plus,
  Printer,
  QrCode,
  RefreshCcw,
  Send,
  ShieldAlert,
} from "lucide-react";
import { AppFormModal } from "@/components/shared/app-form-modal";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLaboratory } from "@/features/laboratory/hooks/use-laboratory";
import type { LabScreenId } from "@/features/laboratory/types/laboratory.types";
import type { LabOrderRecord } from "@/types/hms.types";

export function LabMoreViews({
  screen,
  onOpenCriticalCall,
  onToast,
}: {
  screen: Exclude<
    LabScreenId,
    "dashboard" | "today" | "new-bill" | "results" | "reports" | "setup"
  >;
  onOpenCriticalCall: (order: LabOrderRecord) => void;
  onToast: (msg: string) => void;
}) {
  const {
    labOrders,
    homeVisits,
    rejectedOrderIds,
    deliveredIds,
    bookHomeVisit,
    updateHomeVisitStatus,
    verifyLabOrder,
    markReportDelivered,
  } = useLaboratory();

  const [bookOpen, setBookOpen] = useState(false);
  const [hvName, setHvName] = useState("");
  const [hvMobile, setHvMobile] = useState("");
  const [hvAddress, setHvAddress] = useState("");
  const [hvTests, setHvTests] = useState("CBC, Fasting Blood Sugar");
  const [hvSlot, setHvSlot] = useState("08:00 AM - 09:00 AM");
  const [verifyCode, setVerifyCode] = useState("");

  const criticalOrders = useMemo(
    () => labOrders.filter((o) => o.hasCritical),
    [labOrders]
  );
  const verifiedOrders = useMemo(
    () => labOrders.filter((o) => o.status === "Verified"),
    [labOrders]
  );
  const pendingApproval = useMemo(
    () => labOrders.filter((o) => o.status === "Result Entered"),
    [labOrders]
  );

  if (screen === "critical-results") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Critical results</h1>
          <p className="text-xs text-muted-foreground">
            Mandatory clinician notification log for life-threatening lab flags.
          </p>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {criticalOrders.length === 0 ? (
            <EmptyState
              icon={<ShieldAlert className="h-8 w-8 opacity-40" />}
              message="No critical alerts right now."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {criticalOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--fy-rose)]">
                        {o.testName}
                      </span>
                      <StatusBadge
                        label={o.criticalInformedAt ? "Notified" : "Action required"}
                        tone={o.criticalInformedAt ? "green" : "red"}
                      />
                    </div>
                    <div className="text-muted-foreground">
                      {o.patientName} ({o.uhid}) &middot; {o.orderNumber} &middot; Dr.{" "}
                      {o.doctorName}
                    </div>
                  </div>
                  {!o.criticalInformedAt ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => onOpenCriticalCall(o)}
                      className="gap-1.5"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>Log doctor call</span>
                    </Button>
                  ) : (
                    <span className="text-[11px] font-semibold text-[var(--fy-text)]">
                      Informed {o.criticalInformedTo} ({o.criticalInformedAt})
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === "home-collection" || screen === "my-visits") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              {screen === "my-visits" ? "My visits today" : "Home collection"}
            </h1>
            <p className="text-xs text-muted-foreground">
              Manage phlebotomist home sample collection slots and route status.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setBookOpen(true)}
            className="gap-1.5 rounded-xl"
          >
            <Plus className="h-4 w-4" />
            <span>Book home visit</span>
          </Button>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {homeVisits.length === 0 ? (
            <EmptyState
              icon={<Home className="h-8 w-8 opacity-40" />}
              message="No home collection visits booked today."
            />
          ) : (
            <div className="divide-y divide-border/70">
              {homeVisits.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">
                        {v.patientName}
                      </span>
                      <StatusBadge
                        label={v.status}
                        tone={v.status === "Collected" ? "green" : "blue"}
                      />
                    </div>
                    <div className="text-muted-foreground">
                      {v.mobile} &middot; {v.address} &middot; {v.slot}
                    </div>
                    <div className="font-medium text-foreground">{v.tests}</div>
                  </div>
                  {v.status === "Booked" && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        updateHomeVisitStatus(v.id, "Collected");
                        onToast(`Marked home sample collected for ${v.patientName}`);
                      }}
                    >
                      Mark collected
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <AppFormModal
          open={bookOpen}
          onClose={() => setBookOpen(false)}
          title="Book home collection"
          subtitle="Schedule phlebotomist visit for doorstep sample pickup"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              bookHomeVisit({
                patientName: hvName,
                mobile: hvMobile,
                address: hvAddress,
                tests: hvTests,
                slot: hvSlot,
              });
              setHvName("");
              setHvMobile("");
              setHvAddress("");
              setBookOpen(false);
              onToast("Home collection booked");
            }}
            className="space-y-3 p-5 text-xs"
          >
            <Input
              value={hvName}
              onChange={(e) => setHvName(e.target.value)}
              placeholder="Patient name *"
              required
            />
            <Input
              value={hvMobile}
              onChange={(e) => setHvMobile(e.target.value)}
              placeholder="Mobile *"
              required
            />
            <Input
              value={hvAddress}
              onChange={(e) => setHvAddress(e.target.value)}
              placeholder="Collection address *"
              required
            />
            <Input
              value={hvTests}
              onChange={(e) => setHvTests(e.target.value)}
              placeholder="Tests to collect"
            />
            <Input
              value={hvSlot}
              onChange={(e) => setHvSlot(e.target.value)}
              placeholder="Time slot"
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setBookOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Book visit</Button>
            </div>
          </form>
        </AppFormModal>
      </div>
    );
  }

  if (screen === "rejected") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Rejected / recollect
          </h1>
          <p className="text-xs text-muted-foreground">
            Samples rejected during receipt needing fresh patient draw.
          </p>
        </div>
        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {rejectedOrderIds.length === 0 ? (
            <EmptyState
              icon={<RefreshCcw className="h-8 w-8 opacity-40" />}
              message="No rejected samples today."
            />
          ) : (
            <div className="divide-y divide-border/70 text-xs">
              {rejectedOrderIds.map((r, i) => (
                <div key={i} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-bold text-foreground">
                      {r.orderNumber} &middot; {r.testName}
                    </div>
                    <div className="text-muted-foreground">
                      {r.patientName} &middot; Reason: {r.reason}
                    </div>
                  </div>
                  <StatusBadge label="Recollect needed" tone="amber" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === "verify-report") {
    const match = labOrders.find(
      (o) =>
        verifyCode.trim() &&
        o.orderNumber.toLowerCase() === verifyCode.trim().toLowerCase()
    );
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Verify a report</h1>
          <p className="text-xs text-muted-foreground">
            Scan report QR or order number to verify authenticity and approval queue.
          </p>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)] space-y-4">
          <div className="relative max-w-md">
            <QrCode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="Scan QR or type LAB2026-xxxxx"
              className="pl-9"
            />
          </div>

          {match && (
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs">
              <div className="flex items-center gap-2 font-bold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-[var(--fy-text)]" />
                <span>
                  {match.orderNumber} &middot; {match.testName} ({match.status})
                </span>
              </div>
              <div className="mt-1 text-muted-foreground">
                {match.patientName} ({match.uhid}) &middot; {match.doctorName}
              </div>
            </div>
          )}

          {pendingApproval.length > 0 && (
            <div className="divide-y divide-border/60 text-xs">
              {pendingApproval.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <div className="font-semibold text-foreground">
                      {o.orderNumber} &middot; {o.testName}
                    </div>
                    <div className="text-muted-foreground">{o.patientName}</div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      verifyLabOrder(o.id);
                      onToast(`Verified ${o.orderNumber}`);
                    }}
                  >
                    Verify
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === "report-delivery") {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Report delivery</h1>
          <p className="text-xs text-muted-foreground">
            Track verified lab reports printed, sent via WhatsApp, or handed over.
          </p>
        </div>

        <div className="rounded-[20px] bg-card p-5 shadow-[var(--fy-shadow)]">
          {verifiedOrders.length === 0 ? (
            <EmptyState
              icon={<Send className="h-8 w-8 opacity-40" />}
              message="No verified reports ready for delivery yet."
            />
          ) : (
            <div className="divide-y divide-border/70 text-xs">
              {verifiedOrders.map((o) => {
                const delivered = deliveredIds.includes(o.id);
                return (
                  <div
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">
                          {o.orderNumber} &middot; {o.testName}
                        </span>
                        <StatusBadge
                          label={delivered ? "Delivered" : "Ready"}
                          tone={delivered ? "green" : "blue"}
                        />
                      </div>
                      <div className="text-muted-foreground">
                        {o.patientName} ({o.uhid}) &middot; Verified by{" "}
                        {o.verifiedBy ?? "Pathologist"}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => onToast(`Printing report ${o.orderNumber}`)}
                      >
                        <Printer className="h-3.5 w-3.5" /> Print
                      </Button>
                      {!delivered && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            markReportDelivered(o.id);
                            onToast(`Marked ${o.orderNumber} delivered`);
                          }}
                        >
                          Mark handed over
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-foreground">Histopathology</h1>
        <p className="text-xs text-muted-foreground">
          Tissue specimens, block/slide tracking, gross &amp; microscopy reporting.
        </p>
      </div>
      <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)]">
        <EmptyState
          icon={<Microscope className="h-8 w-8 opacity-40" />}
          message="No active histopathology blocks pending grossing today."
        />
      </div>
    </div>
  );
}
