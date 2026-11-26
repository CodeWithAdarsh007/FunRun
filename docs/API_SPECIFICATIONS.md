# API specifications

Implemented: GET /health returns HTTP 200 with {status: 'ok', service: 'funrun-api', version: 'v1'}. Liveness only; does not claim database readiness. OpenAPI: services/api/openapi.json.

All other endpoints currently return 404, including /v1 routes. Errors use {error: {code, message, requestId}}. Codes: NOT_FOUND, INVALID_REQUEST, PAYLOAD_TOO_LARGE, RATE_LIMITED, INTERNAL_ERROR. X-Request-Id generated server-side. JSON bodies limited to 64 KiB. CORS takes comma-separated exact origins; no wildcard. Default rate budget 120 per minute per IP, local process only; revisit shared limiting before horizontal scaling.

Request validation middleware accepts Zod schemas and strips unrecognized object keys. Future protected routes must validate Supabase JWT issuer/audience/signature and derive actor identity from the verified token. CORS is not authorization.

Planned modules: auth, profiles, territories, activities, validation, battles, leaderboards, notifications. The full proposed endpoint inventory remains in the backend specification. None are implemented. Require authorization, replay/IDOR tests, pagination, region safety and GPS privacy before exposing them.
