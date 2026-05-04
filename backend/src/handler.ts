import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import { randomUUID } from "crypto";
import { NswSpatialServicesClient } from "./clients/spatialServicesClient";
import { AppError, InvalidAddressInputError } from "./errors";
import { AddressResolverService } from "./services/addressResolver";
import { ErrorBody } from "./types";

const client = new NswSpatialServicesClient();
const resolver = new AddressResolverService(client);

function response(
  statusCode: number,
  body: Record<string, unknown> | ErrorBody,
): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,OPTIONS",
      "access-control-allow-headers": "content-type",
    },
    body: JSON.stringify(body),
  };
}

function getRequestId(event: APIGatewayProxyEventV2): string {
  return event.requestContext.requestId || randomUUID();
}

export async function handler(
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> {
  if (event.requestContext.http.method === "OPTIONS") {
    return response(204, {});
  }

  const requestId = getRequestId(event);
  const path = event.rawPath || "/";

  try {
    if (path === "/suggest") {
      const query = event.queryStringParameters?.query;
      if (!query || query.trim().length < 3) {
        return response(200, { suggestions: [] });
      }

      const suggestions = await client.suggestAddresses(
        query.trim().toUpperCase(),
        8,
      );
      return response(200, { suggestions });
    }

    const address = event.queryStringParameters?.address;
    if (!address || address.trim().length === 0) {
      throw new InvalidAddressInputError();
    }

    const result = await resolver.resolve(address);
    return response(200, result);
  } catch (error) {
    if (error instanceof AppError) {
      return response(error.statusCode, {
        error: {
          code: error.code,
          message: error.message,
          requestId,
        },
      });
    }

    return response(500, {
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred.",
        requestId,
      },
    });
  }
}
