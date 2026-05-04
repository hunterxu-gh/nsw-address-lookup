import {
  BoundaryResult,
  GeocodeResult,
  SpatialServicesClient,
} from "../types";
import { UpstreamServiceError, UpstreamTimeoutError } from "../errors";

const GEOCODED_BASE =
  "https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Geocoded_Addressing_Theme/FeatureServer/1/query";
const ADMIN_BASE =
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

function buildAdminUrl(longitude: number, latitude: number): string {
  const params = new URLSearchParams({
    geometry: `${longitude},${latitude}`,
    geometryType: "esriGeometryPoint",
    inSR: "4326",
    spatialRel: "esriSpatialRelIntersects",
    outFields: "*",
    returnGeometry: "false",
    f: "geoJSON",
  });
  return `${ADMIN_BASE}?${params.toString()}`;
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
    const data = await fetchJson(buildAdminUrl(longitude, latitude));
    const features = Array.isArray(data?.features) ? data.features : [];

    if (features.length === 0) {
      return null;
    }

    const stateElectoralDistrict = features[0]?.properties?.districtname;
    const suburbFeature = features.find(
      (feature: any) => typeof feature?.properties?.suburbname === "string",
    );
    const suburb = suburbFeature?.properties?.suburbname;

    if (
      typeof stateElectoralDistrict !== "string" ||
      stateElectoralDistrict.length === 0
    ) {
      throw new UpstreamServiceError();
    }

    return {
      suburb: typeof suburb === "string" && suburb.length > 0 ? suburb : "UNKNOWN",
      stateElectoralDistrict,
    };
  }
}
