"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Stethoscope,
  UserCheck,
  X,
} from "lucide-react";
import {
  DOCTORS_MASTER,
  STANDARD_OPD_SLOTS,
  TODAY_ISO,
  type PatientRecord,
} from "@/lib/hms-data";
import { useHms } from "../HmsContext";

export function OpdVisitModal({
  patient,
  onClose,
  onCreated,
}: {
  patient: PatientRecord;
  onClose: () => void;
  onCreated?: (token: string, doctorName: string) => void;
}) {
  const { createOpdVisit } = useHms();
  const [doctorId, setDoctorId] = useState(DOCTORS_MASTER[0].id);
  const [complaint, setComplaint] = useState(patient.complaint ?? "");
  const [fee, setFee] = useState(DOCTORS_MASTER[0].consultationFee);
  const [paid, setPaid] = useState(true);
  const [paymentMode, setPaymentMode] = useState<"Cash" | "UPI" | "Card">("Cash");

  const selectedDoc = DOCTORS_MASTER.find((d) => d.id === doctorId) ?? DOCTORS_MASTER[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enc = createOpdVisit({
      patientId: patient.id,
      doctorId,
      complaint,
      fee,
      paid,
      paymentMode,
      source: "walk-in",
    });
    if (enc && onCreated) {
      onCreated(enc.tokenNumber, selectedDoc.name);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Create OPD Visit</h2>
              <p className="text-xs text-slate-500">
                {patient.fullName} · {patient.uhid}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Assign Doctor *
            </label>
            <select
              value={doctorId}
              onChange={(e) => {
                const nextId = e.target.value;
                setDoctorId(nextId);
                const doc = DOCTORS_MASTER.find((d) => d.id === nextId);
                if (doc) setFee(doc.consultationFee);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              {DOCTORS_MASTER.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.department} {d.isOnOpd ? "(On OPD)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Chief Complaint / Reason for Visit
            </label>
            <input
              type="text"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g., Fever and cough since 2 days"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                OPD Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={fee}
                onChange={(e) => setFee(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Status
              </label>
              <select
                value={paid ? "paid" : "unpaid"}
                onChange={(e) => setPaid(e.target.value === "paid")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="paid">Collect now (Paid)</option>
                <option value="unpaid">Pay later (Unpaid)</option>
              </select>
            </div>
          </div>

          {paid && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["Cash", "UPI", "Card"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      paymentMode === mode
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5FD9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1550BA]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Generate Token & Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BookAppointmentModal({
  initialPatient,
  initialDoctorId,
  initialTimeSlot,
  initialDate,
  onClose,
  onBooked,
}: {
  initialPatient?: PatientRecord | null;
  initialDoctorId?: string;
  initialTimeSlot?: string;
  initialDate?: string;
  onClose: () => void;
  onBooked?: (patientName: string, slot: string) => void;
}) {
  const { patients, bookAppointment } = useHms();
  const [patientId, setPatientId] = useState(
    initialPatient?.id ?? patients[0]?.id ?? ""
  );
  const [doctorId, setDoctorId] = useState(
    initialDoctorId ?? DOCTORS_MASTER[0].id
  );
  const [date, setDate] = useState(initialDate ?? TODAY_ISO);
  const [timeSlot, setTimeSlot] = useState(initialTimeSlot ?? "09:00");
  const [reason, setReason] = useState(initialPatient?.complaint ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const appt = bookAppointment({
      patientId,
      doctorId,
      date,
      timeSlot,
      reason,
    });
    if (appt && onBooked) {
      onBooked(appt.patientName, appt.timeSlot);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Book Appointment</h2>
              <p className="text-xs text-slate-500">Schedule OPD slot</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Patient *
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.uhid}) · {p.mobile}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Doctor *
            </label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
            >
              {DOCTORS_MASTER.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.department}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Time Slot *
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                {STANDARD_OPD_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Reason / Notes
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Follow-up, fever, routine check..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1B5FD9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1550BA]"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PatientProfileModal({
  patient,
  onClose,
  onOpdVisit,
  onBookAppointment,
}: {
  patient: PatientRecord | null;
  onClose: () => void;
  onOpdVisit: (p: PatientRecord) => void;
  onBookAppointment: (p: PatientRecord) => void;
}) {
  if (!patient) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B5FD9] text-sm font-bold text-white">
              {patient.initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">{patient.fullName}</h2>
                <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                  {patient.uhid}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {patient.ageYears}Y · {patient.gender} · {patient.mobile}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs">
          <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3">
            <div>
              <div className="text-slate-500">Total Visits</div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {patient.visitsCount}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Last Visit</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {patient.lastVisitDate ?? "No visits yet"}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Pending Dues</div>
              <div
                className={`mt-0.5 text-sm font-bold ${
                  patient.balanceDue > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {patient.balanceDue > 0 ? `₹${patient.balanceDue}` : "No dues"}
              </div>
            </div>
          </div>

          {(patient.allergies || patient.longTermConditions) && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <div className="font-semibold">Medical Alerts</div>
                {patient.allergies && <div>Allergies: {patient.allergies}</div>}
                {patient.longTermConditions && (
                  <div>Conditions: {patient.longTermConditions}</div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-slate-700">
            <div>
              <span className="text-slate-400">Blood group:</span>{" "}
              <span className="font-medium">{patient.bloodGroup ?? "—"}</span>
            </div>
            <div>
              <span className="text-slate-400">City / Area:</span>{" "}
              <span className="font-medium">{patient.cityArea ?? "—"}</span>
            </div>
            <div>
              <span className="text-slate-400">ABHA No:</span>{" "}
              <span className="font-medium">{patient.abhaNumber ?? "—"}</span>
            </div>
            <div>
              <span className="text-slate-400">Status:</span>{" "}
              <span className="font-medium">
                {patient.admitted ? "Admitted (IPD)" : "Out-Patient"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookAppointment(patient);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-600" />
            Book appointment
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpdVisit(patient);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B5FD9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1550BA]"
          >
            <UserCheck className="h-3.5 w-3.5" />
            OPD visit
          </button>
        </div>
      </div>
    </div>
  );
}
