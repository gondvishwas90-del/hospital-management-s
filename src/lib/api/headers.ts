export function buildApiHeaders(
  extra?: Record<string, string>
): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "X-HMS-Client": "web",
    ...extra,
  };
}
