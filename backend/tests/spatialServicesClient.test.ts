import { describe, expect, it, vi, beforeEach } from "vitest";
import { NswSpatialServicesClient } from "../src/clients/spatialServicesClient";
import { UpstreamTimeoutError } from "../src/errors";

describe("NswSpatialServicesClient", () => {
  const client = new NswSpatialServicesClient();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("falls back to fuzzy geocode when exact has no match", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ features: [] }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          features: [{ geometry: { x: 149.1, y: -33.1 } }],
        }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const result = await client.geocodeAddress("SOME ADDRESS");
    expect(result).toEqual({ latitude: -33.1, longitude: 149.1 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("combines suburb and district from dedicated layers", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ features: [{ attributes: { suburbname: "ALEXANDRIA" } }] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ features: [{ attributes: { districtname: "HEFFRON" } }] }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const result = await client.getAdministrativeContext(-33.9, 151.2);
    expect(result).toEqual({ suburb: "ALEXANDRIA", stateElectoralDistrict: "HEFFRON" });
  });

  it("throws timeout error on aborted request", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValueOnce(Object.assign(new Error("aborted"), { name: "AbortError" })),
    );

    await expect(client.geocodeAddress("ANY")).rejects.toBeInstanceOf(UpstreamTimeoutError);
  });
});
