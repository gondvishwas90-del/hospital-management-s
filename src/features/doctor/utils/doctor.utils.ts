import { CLINICAL_NOTE_TEMPLATES } from "@/lib/data/hms-seed";
import type { DictationLanguage, PrescriptionRoute } from "@/types/hms.types";

export const CLINICAL_TEMPLATES_OPTIONS = CLINICAL_NOTE_TEMPLATES;

export const DICTATION_LANG_OPTIONS: Array<{
  value: DictationLanguage;
  label: string;
}> = [
  { value: "en", label: "English" },
  { value: "mr", label: "मराठी" },
  { value: "hi", label: "हिंदी" },
];

export const PRESCRIPTION_ROUTES: PrescriptionRoute[] = [
  "Oral",
  "Topical",
  "IV/IM",
  "IV",
  "IM",
  "Inhalation",
  "Eye drops",
  "Ear drops",
  "Nasal",
];
