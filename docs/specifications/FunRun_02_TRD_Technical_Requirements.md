# TECHNICAL REQUIREMENTS DOCUMENT

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


TRD • System architecture, stack and quality requirements

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Architecture Overview

Recommended baseline: React Native with Expo for the mobile client; Node.js + TypeScript + Express for domain APIs; PostgreSQL with PostGIS for geospatial queries; Supabase Auth for identity; object storage for optional activity exports; and a managed real-time channel for notifications and map state. Keep the backend authoritative for all gameplay decisions.

| Layer | Recommended technology | Responsibility |
| --- | --- | --- |
| Mobile app | React Native + Expo (development build) | UI, permissions, GPS collection, map display, local session buffer |
| Maps | Mapbox Maps SDK | Map rendering, camera, style, route/territory overlays; verify India coverage/licence |
| API | Node.js + TypeScript + Express | Auth middleware, activity submission, territory and leaderboard APIs |
| Database | PostgreSQL + PostGIS | Users, activities, polygons, ownership, battles, spatial checks |
| Auth | Supabase Auth | Email/phone/OAuth identity, sessions, account lifecycle |
| Realtime | Supabase Realtime or WebSocket gateway | Battle notifications, ownership updates, activity status |
| Jobs | Queue/worker (e.g. BullMQ + Redis) | Activity validation, leaderboard aggregation, scheduled expiry |
| Monitoring | Sentry + structured logs + metrics | Crash/error monitoring, API health, abuse signals |

## 2. High-level Data Flow

Mobile app → authenticated API → raw activity points stored temporarily → validation worker → PostGIS route/territory checks → transaction updates activity and battle/ownership state → event/notification → map and leaderboard refresh.

## 3. Geospatial Model

Store territory boundaries as PostGIS MULTIPOLYGON or POLYGON in SRID 4326; use geography calculations for metre-based distances.

Store territory display hierarchy separately: country, state, city, locality and territory name.

Use spatial indexes (GiST) on territory geometry and activity route geometry.

Use server-side ST_Intersects/ST_Covers and route-length calculations; define tolerance for GPS drift and boundary edges.

Do not treat an administrative boundary as playable by default. Each polygon needs status, safety review and configured challenge rules.

## 4. GPS Activity Collection

Record timestamped latitude, longitude, horizontal accuracy, altitude if available, speed if available, and device/platform metadata required for integrity checks.

Request foreground location permission before an activity. Explain background location only if the product genuinely needs screen-off tracking; request it separately and transparently.

Use platform-appropriate background tracking and test Android battery optimization, iOS background modes and app termination behaviour.

Buffer points locally during network loss; upload in authenticated batches with idempotency keys.

Never rely on client-computed distance or client-provided 'valid run' booleans as authoritative.

## 5. API Design Principles

REST JSON API with version prefix (/v1); OpenAPI specification is source of truth.

Use authenticated user identity from verified tokens; never accept user_id as authority from request body.

Validate payload schemas, rate limit sensitive endpoints, paginate list endpoints and return stable error codes.

Use idempotency keys for activity submission and transactional updates for territory ownership.

Do not expose exact route history to other players by default.

## 6. Security & Privacy Requirements

TLS in transit; managed encryption at rest; secrets stored only in server environment/secret manager.

Row-level access rules for user-owned data; least-privilege service roles.

Separate public profile data from private location/activity data.

Collect only location data required for gameplay; define retention and deletion policy before launch.

Provide consent, privacy policy, account deletion, location permission explanations and data export path.

Apply rate limits, abuse reporting, block/mute controls and moderation workflow.

Use app attestation/device integrity signals where supported as additional signals—not sole proof of legitimacy.

## 7. Anti-cheat Design

| Signal | What it can detect | Limit |
| --- | --- | --- |
| Mock-location flag | Some Android mock provider usage | Can be bypassed; platform-specific |
| Speed/acceleration anomalies | Impossible or unlikely movement | GPS jumps can create false positives |
| Accuracy and point gaps | Low-quality or sparse GPS samples | Urban canyons and devices vary |
| Route geometry | Teleporting, repeated loops, implausible route | Legitimate routes may overlap |
| Sensor correlation | Mismatch between movement and claimed run | Sensor data is noisy and privacy-sensitive |
| Device integrity / attestation | Some modified or compromised environments | Not universally available or definitive |
| Server rules + review | Duplicate submissions, replay and abuse patterns | Needs human appeal process |

Fairness rule: Use a risk score and states such as accepted, pending review and rejected. Avoid instant permanent bans based on one signal. Provide an appeal path.

## 8. Reliability & Performance

| Requirement | Target for MVP |
| --- | --- |
| API availability | Set an initial SLO after pilot; target 99.5% monthly for core APIs |
| Map load | Usable map and cached territory layer on typical 4G connection |
| Activity upload | Resume safely after temporary network loss |
| Data integrity | No double ownership transfer under concurrent attacks |
| Concurrency | Atomic row locks / transactions for territory battle resolution |
| Observability | Structured logs, crash reports, worker failure alerts and audit trail |

## 9. External Dependencies & Due Diligence

Confirm Mapbox pricing, attribution, offline caching restrictions and India map quality before committing.

Confirm source and licence for locality/administrative boundaries; do not scrape or redistribute restricted datasets.

Review app-store policies for background location, health/fitness claims, user-generated content and account deletion.

Obtain legal/privacy review for India's applicable data protection requirements before public launch.

## 10. Environments & Release

Separate local, staging and production projects/databases.

Use migrations for schema changes; never edit production schema manually.

CI checks: lint, typecheck, unit tests, API tests and migration validation.

Feature flags for territory attacks, shields, decay and region rollout.

Use staged rollout and rollback plan for mobile releases.

## 11. FunRun implementation constraints

Use npm workspaces, Expo Router and TypeScript. Centralize brand strings; retain a temporary wordmark until the owner supplies assets.

Motion: Reanimated, Gesture Handler, Expo Haptics and compatible bottom-sheet library; SVG for original vector UI. Add Skia or Lottie only for a justified feature. Validate Expo SDK compatibility and native build requirements before dependency installation.

Mapbox remains the baseline subject to licensing and India coverage; use original Strava-inspired cartographic clarity, not copied assets. Native map integration requires a development build; do not claim Expo Go supports it.

For competition MVP, a simple durable database-backed job mechanism may replace Redis/BullMQ if transactional safety, retries and expiry are retained; document the decision.

Isolate deterministic demo fixtures and simulated GPS from production API and database. No client-derived ownership.

Target smooth 60 FPS on supported hardware; verify actual device performance, reduced motion, small Android layouts and iOS safe areas.
