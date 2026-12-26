"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  BadgeInfo,
  BookUser,
  Check,
  IdCard,
  ShieldCheck,
  ShieldPlus,
  Smile,
  UserPlus,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useReception } from "@/features/reception/hooks/use-reception";
import { toggleComplaintChip } from "@/features/reception/utils/reception.utils";
import {
  BLOOD_GROUP_OPTIONS,
  ID_PROOF_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  REASON_CHIPS,
  RELATION_OPTIONS,
} from "@/lib/constants/hms-constants";
import { validatePatientRegistration } from "@/lib/validators/patient.validator";
import type { PatientGender, PatientRecord } from "@/types/hms.types";

export function RegisterPatientView({
  onCancel,
  onRegistered,
}: {
  onCancel: () => void;
  onRegistered: (patient: PatientRecord) => void;
}) {
  const { registerPatient } = useReception();

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [gender, setGender] = useState<PatientGender>("Male");
  const [useDob, setUseDob] = useState(false);
  const [ageYears, setAgeYears] = useState("");
  const [dob, setDob] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [relation, setRelation] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [occupation, setOccupation] = useState("");
  const [complaint, setComplaint] = useState("");
  const [allergies, setAllergies] = useState("");
  const [longTermConditions, setLongTermConditions] = useState("");
  const [alternateMobile, setAlternateMobile] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [cityArea, setCityArea] = useState("");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [idProofType, setIdProofType] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactMobile, setEmergencyContactMobile] = useState("");
  const [emergencyContactRelation, setEmergencyContactRelation] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [abhaNumber, setAbhaNumber] = useState("");
  const [abhaAddress, setAbhaAddress] = useState("");
  const [abhaConsent, setAbhaConsent] = useState(false);
  const [hospitalConsent, setHospitalConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validatePatientRegistration({
      fullName,
      mobile,
      useDob,
      dob,
      ageYears,
    });
    if (!result.valid) {
      setError(result.error);
      return;
    }

    const created = registerPatient({
      fullName,
      mobile,
      gender,
      ageYears: result.parsedAge,
      dob: useDob ? dob : undefined,
      guardianName,
      relation,
      maritalStatus,
      occupation,
      complaint,
      allergies,
      longTermConditions,
      alternateMobile,
      email,
      address,
      cityArea,
      state: stateName,
      pinCode,
      bloodGroup,
      idProofType,
      idNumber,
      emergencyContactName,
      emergencyContactMobile,
      emergencyContactRelation,
      referredBy,
      abhaNumber,
      abhaAddress,
      abhaConsent,
      hospitalConsent,
    });
    onRegistered(created);
  };

  return (
    <form onSubmit={handleSubmit} className="pb-20">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-200/70"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <UserPlus className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Register new patient</h2>
      </div>

      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-7">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <IdCard className="h-4 w-4 text-blue-600" />
            <span>Identity</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name *"
            />
            <Input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="Mobile number *"
              maxLength={10}
            />
          </div>

          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Gender *</label>
              <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-slate-300 bg-white">
                {(["Male", "Female", "Other"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2.5 text-xs font-semibold transition not-last:border-r not-last:border-slate-300 ${
                      gender === g ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {g === "Male" ? "♂ Male" : g === "Female" ? "♀ Female" : "Other"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {useDob ? (
                <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              ) : (
                <Input
                  type="number"
                  min={0}
                  max={125}
                  value={ageYears}
                  onChange={(e) => setAgeYears(e.target.value)}
                  placeholder="Age (years) *"
                />
              )}
              <button
                type="button"
                onClick={() => setUseDob((v) => !v)}
                className="shrink-0 text-xs font-bold text-blue-700 hover:text-blue-800"
              >
                {useDob ? "Use Age" : "Use DOB"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="text"
              value={guardianName}
              onChange={(e) => setGuardianName(e.target.value)}
              placeholder="Father / husband / guardian name"
            />
            <div>
              <label className="mb-1 block text-[11px] font-medium text-blue-700">Relation</label>
              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">—</option>
                {RELATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-blue-700">Marital status</label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">—</option>
                {MARITAL_STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="Occupation"
              />
            </div>
          </div>
        </section>

        <section className="mt-7 space-y-3 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Smile className="h-4 w-4 text-blue-600" />
            <span>Reason for visit</span>
          </div>
          <textarea
            rows={3}
            value={complaint}
            onChange={(e) => setComplaint(e.target.value)}
            placeholder="What is the patient complaining of?"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500"
          />
          <div className="flex flex-wrap gap-2">
            {REASON_CHIPS.map((chip) => {
              const selected = complaint.split(",").map((s) => s.trim()).includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setComplaint((prev) => toggleComplaintChip(prev, chip))}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    selected ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-7 space-y-3 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldPlus className="h-4 w-4 text-blue-600" />
            <span>Medical alerts</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="Known allergies"
            />
            <Input
              type="text"
              value={longTermConditions}
              onChange={(e) => setLongTermConditions(e.target.value)}
              placeholder="Long-term conditions"
            />
          </div>
        </section>

        <section className="mt-7 space-y-4 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BookUser className="h-4 w-4 text-blue-600" />
            <span>Contact</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input type="tel" value={alternateMobile} onChange={(e) => setAlternateMobile(e.target.value)} placeholder="Alternate mobile" />
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <Input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" />
            <Input type="text" value={cityArea} onChange={(e) => setCityArea(e.target.value)} placeholder="City / Area" />
            <Input type="text" value={stateName} onChange={(e) => setStateName(e.target.value)} placeholder="State" />
            <Input type="text" value={pinCode} onChange={(e) => setPinCode(e.target.value)} placeholder="PIN code" maxLength={6} />
          </div>
        </section>

        <section className="mt-7 space-y-4 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <BadgeInfo className="h-4 w-4 text-blue-600" />
            <span>Additional details</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-blue-700">Blood group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">—</option>
                {BLOOD_GROUP_OPTIONS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-blue-700">ID proof type</label>
              <select
                value={idProofType}
                onChange={(e) => setIdProofType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">—</option>
                {ID_PROOF_OPTIONS.map((idOpt) => (
                  <option key={idOpt} value={idOpt}>{idOpt}</option>
                ))}
              </select>
            </div>
            <Input type="text" value={idNumber} onChange={(e) => setIdNumber(e.target.value)} placeholder="ID number" />
            <Input type="text" value={emergencyContactName} onChange={(e) => setEmergencyContactName(e.target.value)} placeholder="Emergency contact name" />
            <div className="flex items-end">
              <Input type="tel" value={emergencyContactMobile} onChange={(e) => setEmergencyContactMobile(e.target.value)} placeholder="Emergency contact mobile" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-blue-700">Emergency contact relation</label>
              <select
                value={emergencyContactRelation}
                onChange={(e) => setEmergencyContactRelation(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="">—</option>
                {RELATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <Input type="text" value={referredBy} onChange={(e) => setReferredBy(e.target.value)} placeholder="Referred by" />
          </div>
        </section>

        <section className="mt-7 space-y-4 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldPlus className="h-4 w-4 text-blue-600" />
            <span>ABHA (optional)</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input type="text" value={abhaNumber} onChange={(e) => setAbhaNumber(e.target.value)} placeholder="ABHA number" />
            <Input type="text" value={abhaAddress} onChange={(e) => setAbhaAddress(e.target.value)} placeholder="ABHA address" />
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={abhaConsent}
              onChange={(e) => setAbhaConsent(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>Patient agreed to use ABHA to identify them and link their health records.</span>
          </label>
        </section>

        <section className="mt-7 space-y-3 border-t border-slate-100 pt-6">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <span>Consent</span>
          </div>
          <label className="flex cursor-pointer items-center gap-3 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={hospitalConsent}
              onChange={(e) => setHospitalConsent(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span>Patient agreed to the hospital keeping these details for treatment and billing.</span>
          </label>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-end gap-4 border-t border-slate-200 bg-white/95 px-6 py-3 backdrop-blur-xs">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-blue-700 hover:text-blue-800">
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#1B5FD9] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1550BA]"
        >
          <Check className="h-4 w-4" />
          <span>Register &amp; generate UHID</span>
        </button>
      </div>
    </form>
  );
}
