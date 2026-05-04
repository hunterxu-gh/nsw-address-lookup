export type AddressResolutionResult = {
  location: {
    latitude: number;
    longitude: number;
  };
  suburb: string;
  stateElectoralDistrict: string;
};

export type GeocodeResult = {
  latitude: number;
  longitude: number;
};

export type BoundaryResult = {
  suburb: string;
  stateElectoralDistrict: string;
};

export interface SpatialServicesClient {
  geocodeAddress(address: string): Promise<GeocodeResult | null>;
  suggestAddresses(query: string, limit: number): Promise<string[]>;
  getAdministrativeContext(
    latitude: number,
    longitude: number,
  ): Promise<BoundaryResult | null>;
}

export type ErrorBody = {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
};
