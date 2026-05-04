export type ResolveResponse = {
  location: {
    latitude: number;
    longitude: number;
  };
  suburb: string;
  stateElectoralDistrict: string;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
};

export type SuggestResponse = {
  suggestions: string[];
};
