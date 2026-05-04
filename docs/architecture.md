# Architecture

## High-level Flow
1. User enters address in React UI.
2. Frontend sends `GET /?address=<string>` to backend endpoint.
3. Lambda handler validates input and calls resolver service.
4. Resolver service calls Geocoded Addressing API for coordinates.
5. Resolver service calls Administrative Boundaries API for district/suburb context.
6. Lambda returns normalized JSON or structured error.

## Backend Layers
- Handler: HTTP transport concerns (query params, CORS, status codes)
- Service: business orchestration and domain-level not-found conditions
- Client: external API URLs, fetch, timeout, response parsing
