# Backend

AWS Lambda backend for address context resolution.

## Responsibilities
- Validate incoming `address` query parameter
- Resolve coordinates from Geocoded Addressing API
- Resolve administrative context from Administrative Boundaries API
- Return normalized success/error responses

## Scripts
```bash
npm install
npm run typecheck
npm run test
npm run build
npm run local:invoke
npm run local:serve
```

## Environment Variables
- `UPSTREAM_TIMEOUT_MS` (optional, default `5000`)

## Local Invocation and Local HTTP Serve
- Default sample address:
  - `npm run local:invoke`
- Custom address:
  - `npm run local:invoke -- "346 PANORAMA AVENUE BATHURST"`
- Start local HTTP endpoint for frontend integration:
  - `npm run local:serve`
  - endpoint: `http://localhost:3000/?address=...`
