import { computeAgeFromDob } from "@/lib/date-utils";

export interface PatientValidationInput {
  fullName: string;
  mobile: string;
  useDob: boolean;
  dob: string;
  ageYears: string;
}

export function validatePatientRegistration(
  input: PatientValidationInput
): { valid: true; parsedAge: number } | { valid: false; error: string } {
  if (!input.fullName.trim()) {
    return { valid: false, error: "Full name is required." };
  }
  if (!/^\d{10}$/.test(input.mobile.trim())) {
    return { valid: false, error: "Please enter a valid 10-digit mobile number." };
  }
  if (input.useDob) {
    if (!input.dob) {
      return { valid: false, error: "Date of birth is required." };
    }
    return { valid: true, parsedAge: computeAgeFromDob(input.dob) };
  }
  const parsed = Number(input.ageYears);
  if (!input.ageYears.trim() || Number.isNaN(parsed) || parsed < 0) {
    return { valid: false, error: "Age (years) is required." };
  }
  return { valid: true, parsedAge: parsed };
}
