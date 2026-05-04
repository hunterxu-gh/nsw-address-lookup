# Demo Checklist (10 Minutes)

## Pre-demo setup
- Run `cd backend && npm install && npm run test`
- Run `cd frontend && npm install && npm run dev`
- Decide target backend:
  - Local: no `VITE_API_BASE_URL` needed (defaults to `http://localhost:3000`)
  - Lambda: set `VITE_API_BASE_URL` to Function URL before `npm run dev`
- Keep sample address ready: `346 PANORAMA AVENUE BATHURST`

## Live demo flow
1. Show app input and architecture summary (30-45s)
2. Submit valid sample address and show returned location/suburb/district
3. Submit empty input and show clear validation error
4. Submit unknown address and show backend `ADDRESS_NOT_FOUND` handling

## Lambda Demo Notes
- Recommended Lambda settings:
  - Timeout: `15s`
  - Memory: `256MB`
- CORS configuration must be single-source:
  - Either Function URL CORS handles it
  - Or Lambda response headers handle it
  - Do not enable both (can produce duplicate CORS headers and browser rejection)

## Design Highlights
- Handler / Service / Client separation
- Conservative normalization strategy
- Address autocomplete (`/suggest`) to reduce exact-string mismatch risk
- Stable error code contract
- Upstream timeout handling for serverless reliability

## Edge Case Examples
- `INVALID_ADDRESS_INPUT` (400):
  - Frontend: submit empty input
  - Curl: `curl "http://localhost:3000/"`
- `ADDRESS_NOT_FOUND` (404):
  - Example address: `ZZZ UNKNOWN ROAD NOWHERE`
  - Curl: `curl "http://localhost:3000/?address=ZZZ%20UNKNOWN%20ROAD%20NOWHERE"`
- `BOUNDARY_NOT_FOUND` (404):
  - Rare with valid NSW points; if hit, keep as discussion point instead of forced demo
- `UPSTREAM_TIMEOUT` (504):
  - Run backend with a very small timeout:
  - `cd backend && UPSTREAM_TIMEOUT_MS=1 npm run local:serve`
- `UPSTREAM_SERVICE_ERROR` (502):
  - Temporarily break an upstream base URL in code for demo-only testing, then revert
- `INTERNAL_ERROR` (500):
  - Keep as fallback case explanation (unexpected unhandled runtime exceptions)

## Backup commands
- Backend local invoke:
  - `cd backend && npm run local:invoke`
  - `cd backend && npm run local:invoke -- "346 PANORAMA AVENUE BATHURST"`
- Frontend build check:
  - `cd frontend && npm run build`
