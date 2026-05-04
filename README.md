# NSW Address Lookup

A lightweight full-stack assessment project that looks up a NSW address into coordinates and administrative details (suburb + state electoral district) using NSW Spatial Services APIs.

## Features

- Address -> coordinates -> suburb + state electoral district
- Geocoding lookup uses exact match first, with a conservative prefix fallback for usability
- Address autocomplete suggestions via `GET /suggest?query=...`
- Structured backend error model with stable error codes
- React UI with loading, error, and result states
- AWS Lambda-ready handler with CORS support for Function URL

## Architecture

```text
React UI (Vite)
  -> GET /?address=...
  -> GET /suggest?query=...
Local HTTP server or Lambda Function URL
  -> handler.ts
  -> addressResolver.ts
  -> spatialServicesClient.ts
      -> NSW Geocoded Addressing Theme
      -> NSW Administrative Boundaries Theme (Suburb + State Electoral District)
```

## Project Structure

```text
.
├── backend
├── frontend
├── docs
│   ├── architecture.md
│   ├── api-contract.md
│   ├── demo-checklist.md
│   └── screenshot.png
├── TODO.md
└── README.md
```

## Tech Stack

- Frontend: React + TypeScript + Vite
- UI Components: Ant Design (explicitly allowed by the assessment)
- Backend: AWS Lambda (Node.js/TypeScript)
- External APIs:
  - NSW Geocoded Addressing Theme
  - NSW Administrative Boundaries Theme

## API Contract

- Endpoint: `GET /?address=<string>`

## UI Screenshot

![NSW Address Lookup UI](docs/screenshot.png)

### Success Response

```json
{
  "location": {
    "latitude": -33.4296842928957,
    "longitude": 149.56705027262
  },
  "suburb": "BATHURST",
  "stateElectoralDistrict": "BATHURST"
}
```

### Error Response

```json
{
  "error": {
    "code": "ADDRESS_NOT_FOUND",
    "message": "No geocoded address was found for the supplied address.",
    "requestId": "..."
  }
}
```

## Local Run

### Backend

```bash
cd backend
npm install
npm run typecheck
npm run local:invoke
npm run local:serve
```

### Frontend

```bash
cd frontend
npm install
VITE_API_BASE_URL="http://localhost:3000" npm run dev
```

If `VITE_API_BASE_URL` is not set, frontend defaults to `http://localhost:3000`.
Use this with `cd backend && npm run local:serve` for local integration.

## Deploy / Invoke Lambda
### Option A: Minimal AWS Console Steps (copyable)

1. Build backend:
```bash
cd backend
npm install
npm run build
```
2. Package and zip:
```bash
cd backend
cp package.json package-lock.json dist/
cd dist
npm install --omit=dev
zip -r function.zip .
```
3. In AWS Console, create Lambda:
- Runtime: `Node.js 20.x`
- Architecture: `x86_64` (default is fine)
- Handler: `src/handler.handler`
4. Upload `backend/dist/function.zip` to the Lambda code package.
5. Set environment variable (optional):
- `UPSTREAM_TIMEOUT_MS=12000`
6. Update Lambda runtime settings:
- Timeout: `15s` (recommended minimum for this integration flow)
- Memory: `256MB` (recommended for better network performance)
7. Create Function URL:
- Auth type: `NONE`
- CORS: choose one strategy only
  - Strategy A (recommended): disable Function URL CORS and rely on Lambda response headers
  - Strategy B: enable Function URL CORS and remove CORS headers from Lambda code
8. Test invoke:

```bash
curl "https://<lambda-function-url>/?address=346%20PANORAMA%20AVENUE%20BATHURST"
```

### Option B: Local only (assessment-acceptable)

- Run backend locally with `npm run local:serve`
- Start frontend with default local API target:
  - `cd frontend && npm run dev`

## Assumptions and Trade-offs

- Input matching depends on upstream address dataset quality.
- Address normalization is conservative (trim, collapse whitespace, uppercase).
- Input sanity checks are intentionally minimal for this assessment scope (implemented in the frontend only); production deployment should add stricter validation/filtering for illegal or abusive input patterns.
- No paid services used.
- Scope intentionally lightweight; no persistent cache.
- Ant Design improves delivery speed and UI consistency for this assessment, with an accepted trade-off of larger frontend bundle size.
- The assessment sample requests use broad query parameters (`f=geojson`, `outFields=*`), while this implementation uses optimized API calls (`f=json`, minimal `outFields`, `outSR=4326`) to reduce payload size and timeout risk.
- Suburb and State Electoral District are resolved from dedicated Administrative Boundaries layers (Suburb layer + State Electoral District layer) for better field reliability, instead of relying on a single layer response.

## Optional UI Enhancement

The frontend includes a lightweight autocomplete helper to reduce invalid exact-match queries.
This is not required for the core assessment flow. The Lambda still accepts a plain `address`
query parameter and returns the required JSON response.

## Testing

- Backend unit tests cover resolver happy path and key not-found errors.
- Local backend scripts are available via `cd backend && npm run local:invoke` (one-shot) and `cd backend && npm run local:serve` (HTTP endpoint for frontend).
- Manual tests should cover:
  - Valid sample address
  - Missing/empty address
  - Non-existent address
  - Upstream unavailability/timeout

## Known Limitations

- Ambiguous or partially formatted addresses may not resolve.
- Full suburb extraction is dataset-dependent on boundaries endpoint fields.
- No authentication or rate limiting (aligned with assessment scope).

## API Error Code Table (Final)

| HTTP | code | message (recommended) | trigger condition |
|---|---|---|---|
| 400 | `INVALID_ADDRESS_INPUT` | `The 'address' query parameter is required and cannot be empty.` | Missing `address` or blank input |
| 404 | `ADDRESS_NOT_FOUND` | `No geocoded address was found for the supplied address.` | No match from Geocoded Addressing API |
| 404 | `BOUNDARY_NOT_FOUND` | `No administrative boundary data was found for the resolved coordinates.` | Coordinates found but boundary context missing |
| 502 | `UPSTREAM_SERVICE_ERROR` | `Failed to retrieve data from NSW Spatial Services.` | Upstream 5xx, invalid response shape, or parse failure |
| 504 | `UPSTREAM_TIMEOUT` | `NSW Spatial Services request timed out.` | Timeout from either upstream request |
| 500 | `INTERNAL_ERROR` | `An unexpected error occurred.` | Unhandled exception |
