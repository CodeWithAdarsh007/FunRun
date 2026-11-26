# Future API module boundaries

No domain router is registered in Task 001. Add modules only alongside working authorization and tests:

| Module | Responsibilities / dependencies |
| --- | --- |
| auth | Verify Supabase token signature, issuer, audience and expiry; never fake sessions |
| profiles | Actor-owned editing, public/private field separation |
| territories | Licensed reviewed polygons, viewport pagination and safety status |
| activities | Actor-owned GPS ingestion, size/schema bounds, idempotency and local-buffer reconciliation |
| validation | Durable worker orchestration, reason codes, server distance and coverage |
| battles | Row locks, server deadlines, one active battle, idempotent resolution |
| leaderboards | Verified aggregates, no private route data |
| notifications | Transactional outbox, opt-in delivery, rate limits |

Request schemas belong with each module. Export an Express Router and mount it under /v1 only after implementation. See docs/API_SPECIFICATIONS.md and the original backend specification.
