import { describe, expect, it } from "vitest";
import { AddressResolverService } from "../src/services/addressResolver";
import { AddressNotFoundError, BoundaryNotFoundError } from "../src/errors";
import { SpatialServicesClient } from "../src/types";

class StubClient implements SpatialServicesClient {
  constructor(
    private readonly geocodeResult: Awaited<
      ReturnType<SpatialServicesClient["geocodeAddress"]>
    >,
    private readonly boundaryResult: Awaited<
      ReturnType<SpatialServicesClient["getAdministrativeContext"]>
    >,
  ) {}

  async geocodeAddress(): Promise<Awaited<ReturnType<SpatialServicesClient["geocodeAddress"]>>> {
    return this.geocodeResult;
  }

  async suggestAddresses(): Promise<string[]> {
    return [];
  }

  async getAdministrativeContext(): Promise<Awaited<ReturnType<SpatialServicesClient["getAdministrativeContext"]>>> {
    return this.boundaryResult;
  }
}

describe("AddressResolverService", () => {
  it("returns normalized result when geocode and boundary exist", async () => {
    const service = new AddressResolverService(
      new StubClient(
        { latitude: -33.42, longitude: 149.56 },
        { suburb: "BATHURST", stateElectoralDistrict: "BATHURST" },
      ),
    );

    const result = await service.resolve(" 346 panorama avenue bathurst ");

    expect(result).toEqual({
      location: { latitude: -33.42, longitude: 149.56 },
      suburb: "BATHURST",
      stateElectoralDistrict: "BATHURST",
    });
  });

  it("throws ADDRESS_NOT_FOUND when geocode is missing", async () => {
    const service = new AddressResolverService(
      new StubClient(null, {
        suburb: "BATHURST",
        stateElectoralDistrict: "BATHURST",
      }),
    );

    await expect(service.resolve("unknown")).rejects.toBeInstanceOf(
      AddressNotFoundError,
    );
  });

  it("throws BOUNDARY_NOT_FOUND when boundary is missing", async () => {
    const service = new AddressResolverService(
      new StubClient({ latitude: -33.42, longitude: 149.56 }, null),
    );

    await expect(service.resolve("346 PANORAMA AVENUE BATHURST")).rejects.toBeInstanceOf(
      BoundaryNotFoundError,
    );
  });
});
