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

export function formatMoney(amount: number, symbol = "₹"): string {
  return `${symbol}${amount}`;
}

export function formatUhid(seq: number, prefix = "HMS", padLength = 6): string {
  return `${prefix}${String(seq).padStart(padLength, "0")}`;
}

export function formatToken(seq: number, prefix = "T-", padLength = 3): string {
  return `${prefix}${String(seq).padStart(padLength, "0")}`;
}
