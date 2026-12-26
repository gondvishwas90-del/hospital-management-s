export interface NormalizedApiError {
  status: number;
  message: string;
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (error instanceof Error) {
    return { status: 500, message: error.message };
  }
  return { status: 500, message: "Unexpected API error" };
}
