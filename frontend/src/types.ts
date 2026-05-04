export type ResolveResponse = {
  location: {
    latitude: number;
    longitude: number;
  };
  suburb: string;
  stateElectoralDistrict: string;
};

export type ResolveApiResult = {
  data: ResolveResponse;
  statusCode: number;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
};

export type ApiClientError = {
  message: string;
  statusCode?: number;
  payload?: unknown;
};

export type SuggestResponse = {
  suggestions: string[];
};
