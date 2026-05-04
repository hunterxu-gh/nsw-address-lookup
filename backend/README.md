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
```

## Environment Variables
- `UPSTREAM_TIMEOUT_MS` (optional, default `5000`)
