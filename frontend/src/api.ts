import {
  ApiClientError,
  ApiErrorResponse,
  ResolveApiResult,
  ResolveResponse,
  SuggestResponse,
} from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export async function resolveAddress(address: string): Promise<ResolveApiResult> {
  const params = new URLSearchParams({ address });
  const url = `${API_BASE_URL}/?${params.toString()}`;

  const response = await fetch(url);
  if (!response.ok) {
    let message = "Unexpected request failure.";
    let payload: unknown;

    try {
      const errorBody = (await response.json()) as ApiErrorResponse;
      payload = errorBody;
      if (errorBody?.error?.message) {
        message = errorBody.error.message;
      }
    } catch {
      // Use fallback message when response body is not valid JSON.
    }

    const error: ApiClientError = { message, payload, statusCode: response.status };
    throw error;
  }

  return {
    data: (await response.json()) as ResolveResponse,
    statusCode: response.status,
  };
}

export async function suggestAddresses(query: string): Promise<string[]> {
  const params = new URLSearchParams({ query });
  const url = `${API_BASE_URL}/suggest?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    return [];
  }

  const body = (await response.json()) as SuggestResponse;
  return Array.isArray(body.suggestions) ? body.suggestions : [];
}
