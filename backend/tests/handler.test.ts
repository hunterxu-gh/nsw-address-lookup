import { describe, expect, it, vi, beforeEach } from "vitest";
import { handler } from "../src/handler";
import { NswSpatialServicesClient } from "../src/clients/spatialServicesClient";
import { UpstreamServiceError } from "../src/errors";
import { APIGatewayProxyResultV2 } from "aws-lambda";

function makeEvent(path: string, method = "GET", query?: Record<string, string>) {
  return {
    rawPath: path,
    queryStringParameters: query,
    requestContext: {
      http: { method },
      requestId: "test-request-id",
    },
  } as any;
}

function unwrapResponse(result: APIGatewayProxyResultV2) {
  if (typeof result === "string") {
    throw new Error("Unexpected string response");
  }
  return result;
}

describe("handler", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 400 for missing address", async () => {
    const response = unwrapResponse(await handler(makeEvent("/", "GET")));
    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body as string).error.code).toBe("INVALID_ADDRESS_INPUT");
  });

  it("returns suggestions [] for short query", async () => {
    const response = unwrapResponse(
      await handler(makeEvent("/suggest", "GET", { query: "ab" })),
    );
    expect(response.statusCode).toBe(200);
    expect(JSON.parse(response.body as string)).toEqual({ suggestions: [] });
  });

  it("returns suggestions from client", async () => {
    vi.spyOn(NswSpatialServicesClient.prototype, "suggestAddresses").mockResolvedValue([
      "346 PANORAMA AVENUE BATHURST",
    ]);

    const response = unwrapResponse(
      await handler(makeEvent("/suggest", "GET", { query: "346" })),
    );
    expect(response.statusCode).toBe(200);
    expect(JSON.parse(response.body as string)).toEqual({
      suggestions: ["346 PANORAMA AVENUE BATHURST"],
    });
  });

  it("maps upstream errors to app error response", async () => {
    vi.spyOn(NswSpatialServicesClient.prototype, "geocodeAddress").mockRejectedValue(
      new UpstreamServiceError(),
    );

    const response = unwrapResponse(
      await handler(makeEvent("/", "GET", { address: "346 PANORAMA AVENUE BATHURST" })),
    );

    expect(response.statusCode).toBe(502);
    expect(JSON.parse(response.body as string).error.code).toBe("UPSTREAM_SERVICE_ERROR");
  });
});
