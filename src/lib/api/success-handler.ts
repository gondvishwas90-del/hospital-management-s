import type { ApiResponse } from "@/types/hms.types";

export function unwrapApiSuccess<T>(data: T, message?: string): ApiResponse<T> {
  return {
    ok: true,
    data,
    message,
  };
}
