import {
  AddressResolutionResult,
  SpatialServicesClient,
} from "../types";
import { AddressNotFoundError, BoundaryNotFoundError } from "../errors";

function normalizeAddress(input: string): string {
  return input.trim().replace(/\s+/g, " ").toUpperCase();
}

export class AddressResolverService {
  constructor(private readonly client: SpatialServicesClient) {}

  async resolve(address: string): Promise<AddressResolutionResult> {
    const normalizedAddress = normalizeAddress(address);
    const geocode = await this.client.geocodeAddress(normalizedAddress);

    if (!geocode) {
      throw new AddressNotFoundError();
    }

    const boundary = await this.client.getAdministrativeContext(
      geocode.latitude,
      geocode.longitude,
    );

    if (!boundary) {
      throw new BoundaryNotFoundError();
    }

    return {
      location: {
        latitude: geocode.latitude,
        longitude: geocode.longitude,
      },
      suburb: boundary.suburb,
      stateElectoralDistrict: boundary.stateElectoralDistrict,
    };
  }
}
