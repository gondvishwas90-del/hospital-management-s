import type { NumberFormatOption } from "@/types/preferences.types";

export function cn(
  ...inputs: Array<string | false | null | undefined>
): string {
  return inputs.filter(Boolean).join(" ");
}

export function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "P";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatPreferenceNumber(
  amount: number,
  format: NumberFormatOption = "1,000.00",
  decimals?: number
): string {
  const rounded =
    typeof decimals === "number"
      ? Number(amount.toFixed(decimals))
      : Math.round(amount * 100) / 100;
  const hasFraction = Math.abs(rounded % 1) > 0.0001;
  const minFrac = typeof decimals === "number" ? decimals : hasFraction ? 2 : 0;
  const maxFrac = typeof decimals === "number" ? decimals : hasFraction ? 2 : 0;

  if (format === "1.000,00") {
    return new Intl.NumberFormat("de-DE", {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    }).format(rounded);
  }
  if (format === "1 000,00") {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    }).format(rounded);
  }
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(rounded);
}

export function formatMoney(
  amount: number,
  symbol = "₹",
  numberFormat: NumberFormatOption = "1,000.00"
): string {
  return `${symbol}${formatPreferenceNumber(amount, numberFormat)}`;
}

export function maskContactValue(value: string, mask: boolean): string {
  if (!mask || !value) return value;
  if (value.includes("@")) {
    const [local, domain] = value.split("@");
    return `${local.slice(0, 2)}***@${domain}`;
  }
  if (value.length >= 6) {
    return `${value.slice(0, 2)}${"*".repeat(Math.max(3, value.length - 4))}${value.slice(-2)}`;
  }
  return "****";
}

export function formatUhid(seq: number, prefix = "HMS", padLength = 6): string {
  return `${prefix}${String(seq).padStart(padLength, "0")}`;
}

export function formatToken(seq: number, prefix = "T-", padLength = 3): string {
  return `${prefix}${String(seq).padStart(padLength, "0")}`;
}
