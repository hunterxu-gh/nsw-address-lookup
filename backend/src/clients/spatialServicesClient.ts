import {
  BoundaryResult,
  GeocodeResult,
  SpatialServicesClient,
} from "../types";
import { UpstreamServiceError, UpstreamTimeoutError } from "../errors";

const GEOCODED_BASE =
  "https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Geocoded_Addressing_Theme/FeatureServer/1/query";
const ADMIN_SUBURB_BASE =
  "https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Administrative_Boundaries_Theme/FeatureServer/2/query";
const ADMIN_DISTRICT_BASE =
  "https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Administrative_Boundaries_Theme/FeatureServer/4/query";

function buildGeocodeUrl(address: string): string {
  const where = `address = '${address.replace(/'/g, "''")}'`;
  const params = new URLSearchParams({
    where,
    outFields: "address",
    returnGeometry: "true",
    outSR: "4326",
    resultRecordCount: "1",
    f: "json",
  });
  return `${GEOCODED_BASE}?${params.toString()}`;
}

function buildGeocodeFuzzyUrl(address: string): string {
  const escaped = address.replace(/'/g, "''");
  const where = `address LIKE '${escaped}%'`;
  const params = new URLSearchParams({
    where,
    outFields: "address",
    returnGeometry: "true",
    outSR: "4326",
    resultRecordCount: "1",
    f: "json",
  });
  return `${GEOCODED_BASE}?${params.toString()}`;
}

function buildSuggestUrl(query: string, limit: number): string {
  const escaped = query.replace(/'/g, "''");
  const where = `address LIKE '${escaped}%'`;
  const params = new URLSearchParams({
    where,
    outFields: "address",
    returnGeometry: "false",
    resultRecordCount: String(limit),
    orderByFields: "address ASC",
    f: "json",
  });
  return `${GEOCODED_BASE}?${params.toString()}`;
}

function buildAdminUrl(
  baseUrl: string,
  longitude: number,
  latitude: number,
  outFields: string,
): string {
  const params = new URLSearchParams({
    geometry: `${longitude},${latitude}`,
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields,
    returnGeometry: "false",
    f: "json",
  });
  return `${baseUrl}?${params.toString()}`;
}

function getTimeoutMs(): number {
  const configured = Number(process.env.UPSTREAM_TIMEOUT_MS ?? "5000");
  if (!Number.isFinite(configured) || configured <= 0) {
    return 5000;
  }
  return configured;
}

async function fetchJson(url: string, timeoutMs = getTimeoutMs()): Promise<any> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new UpstreamServiceError();
    }
    return await response.json();
  } catch (error) {
    if (error instanceof UpstreamServiceError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new UpstreamTimeoutError();
    }
    throw new UpstreamServiceError();
  } finally {
    clearTimeout(timeout);
  }
}

function parseGeocodeFromFeature(feature: any): GeocodeResult | null {
  const x = feature?.geometry?.x;
  const y = feature?.geometry?.y;
  if (typeof x !== "number" || typeof y !== "number") {
    return null;
  }

  const longitude = Number(x);
  const latitude = Number(y);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new UpstreamServiceError();
  }

  return { latitude, longitude };
}

export class NswSpatialServicesClient implements SpatialServicesClient {
  async geocodeAddress(address: string): Promise<GeocodeResult | null> {
    const exactData = await fetchJson(buildGeocodeUrl(address));
    const exactFeature = exactData?.features?.[0];
    const exactGeocode = parseGeocodeFromFeature(exactFeature);
    if (exactGeocode) {
      return exactGeocode;
    }

    const fuzzyTimeoutMs = Math.min(getTimeoutMs(), 3000);
    const fuzzyData = await fetchJson(buildGeocodeFuzzyUrl(address), fuzzyTimeoutMs);
    const fuzzyFeature = fuzzyData?.features?.[0];
    return parseGeocodeFromFeature(fuzzyFeature);
  }

  async getAdministrativeContext(
    latitude: number,
    longitude: number,
  ): Promise<BoundaryResult | null> {
    const suburbData = await fetchJson(
      buildAdminUrl(ADMIN_SUBURB_BASE, longitude, latitude, "suburbname"),
    );
    const districtData = await fetchJson(
      buildAdminUrl(ADMIN_DISTRICT_BASE, longitude, latitude, "districtname"),
    );

    const suburb =
      suburbData?.features?.[0]?.attributes?.suburbname ??
      suburbData?.features?.[0]?.properties?.suburbname;
    const stateElectoralDistrict =
      districtData?.features?.[0]?.attributes?.districtname ??
      districtData?.features?.[0]?.properties?.districtname;

    if (
      typeof suburb !== "string" ||
      suburb.length === 0 ||
      typeof stateElectoralDistrict !== "string" ||
      stateElectoralDistrict.length === 0
    ) {
      return null;
    }

    return {
      suburb,
      stateElectoralDistrict,
    };
  }

  async suggestAddresses(query: string, limit: number): Promise<string[]> {
    const safeLimit = Math.max(1, Math.min(limit, 10));
    const data = await fetchJson(buildSuggestUrl(query, safeLimit), 3000);
    const features = Array.isArray(data?.features) ? data.features : [];

    return features
      .map((feature: any) => {
        const value =
          feature?.attributes?.address ?? feature?.properties?.address;
        return typeof value === "string" ? value : null;
      })
      .filter((value: string | null): value is string => value !== null);
  }
}
