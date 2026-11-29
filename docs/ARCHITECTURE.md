# Architecture

## Task 005 Phase B

The mobile client sends opted-in GPS evidence directly to authenticated Supabase RPCs. A private PostGIS schema owns spatial validation, ownership transactions, idempotent receipts, events and rankings. pg_cron runs defense reconciliation, which also runs on gameplay RPCs. Express remains an independent workspace service and is not in the standalone gameplay request path. [Migration and verification details](TASK_005_B_REPORT.md)

## Task 003 running-first update

Real native GPS acquisition, SQLite persistence and metric derivation are separate from practice state. Mapbox and web unavailable adapters share a presentation boundary. Background fixes enter the same transaction queue as foreground fixes, with segment timestamp guards. Saved activities retain local sync status and do not trigger production game mutations.


npm workspace monorepo: apps/mobile (Expo Router), services/api (Express 5), services/worker (durable job contract), packages/shared (branding, contracts, configurable rule defaults), database/migrations and infrastructure (future implementation boundaries).

Mobile owns presentation and future GPS collection only. Five primary routes share accessible components and tokens. Remaining screen inventory uses /flow/[screen] with explicit planned-state copy. Production mode has no fixture metrics. Development demo requires both __DEV__ and EXPO_PUBLIC_DEMO_ENABLED=true plus user opt-in; no service credentials, writes or location reads occur.

MapProvider isolates the future native Mapbox adapter. Its unavailable implementation throws rather than returning invented boundaries. DemoMap uses SVG drawing coordinates, not GeoJSON. Do not confuse app export success with native Mapbox integration.

API has public liveness GET /health and an empty /v1 router. Config is validated before listen. Middleware: request ID and redacted structured logging, Helmet, exact-origin CORS, bounded rate limiting, JSON size limit, stable error envelope. No authentication imitation. Feature routers will be mounted only when implemented and tested.

Future data path: Supabase verified identity → API → private points → durable job → PostGIS integrity/distance/coverage validation → atomic ownership update + outbox → realtime server event → UI feedback. Queue leases need crash recovery and retries. Use unique actor/idempotency keys, one owner row and one active battle per territory, row locks and ownership versions. Choose no Redis until needed.

Use distinct local/staging/production projects. Server service-role keys never enter mobile env. Logs omit paths, queries, bodies and headers to avoid location/token leaks. TLS termination and trusted proxy settings belong to deployment review.
