import type { ApiResponse } from "@/types/hms.types";
import { normalizeApiError } from "./error-handler";
import { buildApiHeaders } from "./headers";
import { unwrapApiSuccess } from "./success-handler";

export async function apiRequest<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: buildApiHeaders(
        options?.headers as Record<string, string> | undefined
      ),
    });
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }
    const json = (await res.json()) as T;
    return unwrapApiSuccess(json);
  } catch (err) {
    const normalized = normalizeApiError(err);
    throw normalized;
  }
}
