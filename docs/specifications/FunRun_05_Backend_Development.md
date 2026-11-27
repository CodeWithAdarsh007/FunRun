# BACKEND DEVELOPMENT DOCUMENT

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


Backend blueprint • Data model, APIs and domain logic

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Backend Responsibilities

Authenticate users and authorize all user-specific actions.

Ingest and validate GPS activity samples.

Calculate route distance and territory coverage on the server.

Manage territory ownership, attacks, defense windows, shields and cooldowns transactionally.

Serve map data, leaderboard data and notifications.

Maintain audit logs for every ownership and battle transition.

## 2. Logical Data Model

| Table | Key fields | Purpose |
| --- | --- | --- |
| profiles | id, display_name, avatar_key, home_city_id nullable, privacy_settings, created_at | Public profile and preferences |
| regions | id, name, type, parent_id, country_code | India/state/city/locality hierarchy |
| territories | id, region_id, name, geom, playable_status, claim_distance_m, attack_distance_m, defense_distance_m, min_coverage_ratio | Playable polygon and configurable rules |
| territory_ownership | territory_id, owner_user_id nullable, owner_clan_id nullable, acquired_at, shield_until, version | Current ownership; enforce one owner |
| activities | id, user_id, status, started_at, ended_at, distance_m, moving_time_s, validation_status, risk_score, idempotency_key | Recorded running session |
| activity_points | id, activity_id, seq, lat, lon, accuracy_m, speed_mps, recorded_at | Timestamped GPS samples; retention policy applies |
| battles | id, territory_id, attacker_id, defender_id, status, started_at, deadline_at, resolved_at | Attack/defense lifecycle |
| battle_activities | battle_id, activity_id, role, accepted_distance_m, coverage_ratio | Evidence linked to a battle |
| territory_events | id, territory_id, actor_id, event_type, activity_id, metadata, created_at | Immutable audit history |
| leaderboard_snapshots | scope_type, scope_id, period, user_id, score, rank, calculated_at | Cached ranking results |
| clans / clan_members | id, name, owner_id; clan_id, user_id, role, joined_at | Group gameplay |
| notifications | id, user_id, type, payload, read_at, created_at | In-app/push notification queue |

## 3. Important Constraints

Unique idempotency key per submitted activity/user to prevent replay.

One active battle per territory in MVP (database constraint or transaction guard).

One current owner per territory; use a single ownership row and transactional update.

Use foreign keys and check constraints for valid states and distances.

Store geometry in PostGIS and create GiST indexes.

Do not store exact location in public profile or leaderboard payloads.

## 4. API Endpoint Inventory (v1)

| Method & endpoint | Purpose | Auth |
| --- | --- | --- |
| GET /v1/map/territories?bbox= | Fetch playable territory geometry/status for map viewport | Yes |
| GET /v1/territories/:id | Territory details and rules | Yes |
| POST /v1/activities | Create activity session metadata | Yes |
| POST /v1/activities/:id/points:batch | Upload GPS point batches | Yes |
| POST /v1/activities/:id/finish | Finish and enqueue validation | Yes |
| GET /v1/activities/:id | Activity and validation status | Owner |
| POST /v1/territories/:id/claim | Submit claim intent using accepted activity | Yes |
| POST /v1/territories/:id/attacks | Start attack using eligible activity | Yes |
| POST /v1/battles/:id/defend | Submit defense activity | Yes |
| GET /v1/battles | List user's active/recent battles | Yes |
| GET /v1/leaderboards?scope=&period= | Get rankings | Yes |
| POST /v1/clans | Create clan (P1) | Yes |
| POST /v1/reports | Report player/unsafe territory | Yes |

## 5. Activity Validation Pipeline

Authenticate user and verify activity ownership.

Check timestamps, ordering, point count, accuracy and duplicate/idempotency key.

Compute distance server-side using filtered points; compare client metrics only as a diagnostic.

Evaluate speed, acceleration, teleport jumps, long gaps and route plausibility with device-aware tolerances.

Check mock-location and device integrity signals where available; treat as risk indicators.

Construct route geometry and calculate territory intersection/coverage using PostGIS.

Evaluate configured distance and minimum coverage ratio for the intended action.

Set validation state: accepted, pending_review or rejected; persist reason codes.

Only accepted evidence can enter ownership/battle transaction.

## 6. Territory Battle Resolution

When an attack is accepted, lock the territory ownership row and confirm no shield, cooldown or active battle. Create a battle with defender and server deadline. On defense submission, validate the linked activity and deadline; transactionally mark defended if eligible. A scheduled worker resolves expired battles: if still active and no valid defense exists, transfer ownership to attacker, write event, apply shield/cooldown and notify both players.

## 7. Transaction & Concurrency Rules

Use database transactions and SELECT ... FOR UPDATE (or equivalent) for ownership and battle rows.

Use optimistic version checks on ownership updates.

Make battle resolution idempotent; retries must not transfer ownership twice.

Use an outbox/event table for notifications so database state and event delivery do not drift.

All deadlines use UTC server timestamps; client countdown is display-only.

## 8. Error Codes

| Code | Meaning |
| --- | --- |
| TERRITORY_NOT_PLAYABLE | Territory disabled or unsupported |
| TERRITORY_SHIELDED | Attack blocked until shield expiry |
| BATTLE_ALREADY_ACTIVE | Another battle is in progress |
| ACTIVITY_PENDING_REVIEW | Validation is not complete |
| ACTIVITY_NOT_ELIGIBLE | Distance/coverage/integrity rule not met |
| DEFENSE_WINDOW_EXPIRED | Defense submitted after deadline |
| ACTIVITY_ALREADY_USED | Activity already consumed for another action |
| RATE_LIMITED | Too many requests |

## 9. Background Jobs

Activity validation worker

Expired battle resolver

Shield/cooldown expiry worker

Leaderboard aggregation

Push notification delivery

Data retention/deletion processor

Suspicious activity review queue

## 10. Testing Requirements

Unit tests for distance filtering, eligibility, battle transitions and deadline boundaries.

PostGIS integration tests for inside/outside/boundary-crossing routes.

Concurrency tests for two simultaneous attacks and defense/expiry race.

API authorization tests and replay/idempotency tests.

Device testing on varied Android GPS quality and iOS background behaviour.

Load tests for map viewport queries and leaderboard endpoints.

## 11. Competition backend implementation notes

Keep the existing API inventory and transactional ownership rules. Implement authentication, territory viewport/details, activity ingest/finish/status and neutral claim first. Battles, notification outbox and city rankings follow.

Use server-computed eligible distance and route coverage; record configurable thresholds and reason codes. No fake production verification. Define coverage formula, tolerances and deadline grace explicitly before implementation.

Use a durable job runner or database-backed queue for MVP if Redis/BullMQ is deferred; retries, locks and idempotent resolution remain mandatory.

Demo endpoints/fixtures must be isolated from production credentials, data and writes. Capture animation consumes confirmed ownership event, not optimistic client state.

Public GitHub repository: commit only .env.example; never commit credentials, raw GPS traces or private user records.
