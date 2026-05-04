# Demo Checklist (10 Minutes)

## Pre-demo setup
- Run `cd backend && npm install && npm run test`
- Run `cd frontend && npm install && npm run dev`
- Ensure `VITE_API_BASE_URL` points to Lambda Function URL (or local backend endpoint)
- Keep sample address ready: `346 PANORAMA AVENUE BATHURST`

## Live demo flow
1. Show app input and architecture summary (30-45s)
2. Submit valid sample address and show returned location/suburb/district
3. Submit empty input and show clear validation error
4. Submit unknown address and show backend `ADDRESS_NOT_FOUND` handling

## Talking points
- Handler / Service / Client separation
- Conservative normalization strategy
- Stable error code contract
- Upstream timeout handling for serverless reliability

## Backup commands
- Backend local invoke:
  - `cd backend && npm run local:invoke`
  - `cd backend && npm run local:invoke -- "346 PANORAMA AVENUE BATHURST"`
- Frontend build check:
  - `cd frontend && npm run build`
