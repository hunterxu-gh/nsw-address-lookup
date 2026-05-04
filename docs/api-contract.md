# API Contract

## Request
- Method: `GET`
- Query parameter: `address` (string, required)

Example:
```text
/?address=346%20PANORAMA%20AVENUE%20BATHURST
```

## Success Response
- HTTP `200`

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

## Error Response
- Shape:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human-readable error message",
    "requestId": "trace-id"
  }
}
```

- Status/code mapping:
  - `400` `INVALID_ADDRESS_INPUT`
  - `404` `ADDRESS_NOT_FOUND`
  - `404` `BOUNDARY_NOT_FOUND`
  - `502` `UPSTREAM_SERVICE_ERROR`
  - `504` `UPSTREAM_TIMEOUT`
  - `500` `INTERNAL_ERROR`

## Suggest Endpoint (UI Helper)
- Method: `GET`
- Path: `/suggest`
- Query parameter: `query` (string, optional; suggestions return when query length >= 3)

Example:
```text
/suggest?query=346%20PANOR
```

Success response:
```json
{
  "suggestions": [
    "346 PANORAMA AVENUE BATHURST"
  ]
}
```
