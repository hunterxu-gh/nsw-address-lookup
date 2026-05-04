# Architecture

## System Diagram (ASCII)
```text
+------------------------------+
| React UI (Vite)              |
| - Address input              |
| - Autocomplete dropdown      |
| - Result / Error display     |
+---------------+--------------+
                |
                | GET /suggest?query=...
                | GET /?address=...
                v
+------------------------------+
| Lambda Function URL          |
| handler.ts                   |
+---------------+--------------+
                |
                v
+------------------------------+
| AddressResolverService       |
| - normalize input            |
| - geocode -> boundaries      |
+---------------+--------------+
                |
                v
+------------------------------+
| NswSpatialServicesClient     |
| - timeout + parsing + map    |
+--------+---------------------+
         | 
         +--> Geocoded Addressing Theme API
         |
         +--> Administrative Boundaries API
              - Layer 2 Suburb
              - Layer 4 State Electoral District
```

## High-level Flow
1. User enters address in React UI.
2. Frontend optionally calls `GET /suggest?query=<string>` for dropdown address suggestions.
3. Frontend sends `GET /?address=<string>` to backend endpoint.
4. Lambda handler validates input and calls resolver service.
5. Resolver service calls Geocoded Addressing API for coordinates.
6. Resolver service calls Administrative Boundaries API for district/suburb context.
7. Lambda returns normalized JSON or structured error.

## Backend Layers
- Handler: HTTP transport concerns (query params, CORS, status codes)
- Service: business orchestration and domain-level not-found conditions
- Client: external API URLs, fetch, timeout, response parsing
