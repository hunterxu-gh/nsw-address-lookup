import { ApiErrorResponse, ResolveResponse } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export async function resolveAddress(address: string): Promise<ResolveResponse> {
  const params = new URLSearchParams({ address });
  const url = `${API_BASE_URL}/?${params.toString()}`;

  const response = await fetch(url);
  if (!response.ok) {
    let message = "Unexpected request failure.";

    try {
      const errorBody = (await response.json()) as ApiErrorResponse;
      if (errorBody?.error?.message) {
        message = errorBody.error.message;
      }
    } catch {
      // Use fallback message when response body is not valid JSON.
    }

    throw new Error(message);
  }

  return (await response.json()) as ResolveResponse;
}
