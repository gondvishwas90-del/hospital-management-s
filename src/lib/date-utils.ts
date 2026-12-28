import type { DateFormatOption, TimeFormatOption } from "@/types/preferences.types";

export const TODAY_ISO = "2026-12-24";
export const TOMORROW_ISO = "2026-12-25";
export const DISPLAY_DATE = "24 Dec 2026";
export const DISPLAY_FULL_DATE = "Thursday, 24 Dec 2026";

export function shiftIsoDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatDateWithPreference(
  isoOrDisplay: string,
  dateFormat: DateFormatOption = "DD/MM/YYYY"
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoOrDisplay.trim());
  if (!match) return isoOrDisplay;
  const [, yyyy, mm, dd] = match;
  if (dateFormat === "MM/DD/YYYY") return `${mm}/${dd}/${yyyy}`;
  if (dateFormat === "YYYY-MM-DD") return `${yyyy}-${mm}-${dd}`;
  return `${dd}/${mm}/${yyyy}`;
}

export function formatTimeWithPreference(
  hhmm: string,
  timeFormat: TimeFormatOption = "12h"
): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
  if (!match) return hhmm;
  const h = Number(match[1]);
  const m = match[2];
  if (timeFormat === "24h") {
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

export function formatDateLabel(
  iso: string,
  dateFormat?: DateFormatOption
): string {
  if (dateFormat) {
    const formatted = formatDateWithPreference(iso, dateFormat);
    return iso === TODAY_ISO ? `${formatted} (today)` : formatted;
  }
  const d = new Date(`${iso}T00:00:00`);
  const formatted = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return iso === TODAY_ISO ? `${formatted} (today)` : formatted;
}

export function generateTimeSlots(
  startHour = 9,
  endHour = 20,
  stepMinutes = 15
): string[] {
  const slots: string[] = [];
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += stepMinutes) {
      slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    }
  }
  return slots;
}

export const STANDARD_OPD_SLOTS = generateTimeSlots(9, 20, 15);

export function computeAgeFromDob(dobStr: string): number {
  if (!dobStr) return 0;
  const birth = new Date(dobStr);
  if (Number.isNaN(birth.getTime())) return 0;
  const ref = new Date(`${TODAY_ISO}T00:00:00`);
  let years = ref.getFullYear() - birth.getFullYear();
  const m = ref.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < birth.getDate())) {
    years--;
  }
  return Math.max(0, years);
}
