# Data model plan

No schema is deployed in P01. Original backend specification owns the detailed table inventory. P04 adds PostGIS extension and migrations after retention and auth policies are settled.

Public: profiles (no precise home coordinates), regions, reviewed territories (SRID 4326 Polygon/MultiPolygon, GiST, provenance and safety status), aggregate leaderboards. Private: activities, points and session events, review signals, notification recipients. Enforce Supabase RLS and service-role least privilege; private route access is owner-only.

Ownership: one row per territory with nullable owner, acquired_at, shield_until and version. Events are immutable. Battles have one active row per territory via partial unique index. Activity consumption cannot be reused across actions. Idempotency unique per actor/key plus payload digest; mismatched replay is an error.

Metric calculations use geography metres. Coverage formula, tolerance, rule version and audit reasons need explicit decisions before P06. Transaction locks ownership/battle rows and writes outbox with state; event delivery is retried idempotently. Times are UTC and server-authoritative.

Worker lease state must persist attempts, available_at, lease owner/expiry and final result. Never log raw traces. Define retention/deletion and account anonymization before storing real points. Clans/seasons are deferred.
