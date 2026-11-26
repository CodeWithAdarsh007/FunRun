# Delivery roadmap

Task 001 implements only P00/P01. Competition deadline: 30 November 2026. Prioritize real authentication → real map → real GPS → server validation → neutral claim. Defer clans, seasons and advanced social features.

## P00 Project intelligence

- Dependencies: None.
- Tasks/objective: Read six specs; extract tables; preserve originals; record conflicts.
- Acceptance: Documents and decisions reviewable.
- Testing: Extraction parity and source inspection.
- Risk: Unresolved gameplay policy.

## P01 Foundation and design system

- Dependencies: P00.
- Tasks/objective: Workspaces; app shell/dock; API; tests; CI; docs.
- Acceptance: Five routes connect; health 200; checks pass.
- Testing: Typecheck, lint, unit/API/component tests, bundle, visual QA.
- Risk: Native QA remains essential.

## P02 Interactive frontend

- Dependencies: P01.
- Tasks/objective: Onboarding/permission rationale; flow transitions; localization.
- Acceptance: Flows handle every empty/error/offline state.
- Testing: Component navigation tests and usability study.
- Risk: Scope creep.

## P03 Native map and territory visualization

- Dependencies: P01; Mapbox credentials; licensed polygons.
- Tasks/objective: Native adapter; viewport loading; pan/zoom/recenter; selection.
- Acceptance: Real attributed map with reviewed polygons.
- Testing: Android/iOS native map and India coverage checks.
- Risk: Licensing, safety, native builds.

## P04 Authentication and database

- Dependencies: P01; Supabase project; policy decisions.
- Tasks/objective: Supabase Auth; RLS; profiles; PostGIS migrations.
- Acceptance: Verified login and isolated private data.
- Testing: Auth expiry, IDOR, RLS, migration tests.
- Risk: Age/retention decisions.

## P05 GPS activity tracking

- Dependencies: P03/P04.
- Tasks/objective: Permissions; background tracking; buffer; pause/finish/upload.
- Acceptance: Real activity survives offline/restart cases.
- Testing: Physical device field and background tests.
- Risk: OS termination and noisy GPS.

## P06 Territory claim and battle engine

- Dependencies: P05; coverage/deadline decisions.
- Tasks/objective: Durable validation; neutral claim first; transactions/outbox; battles later.
- Acceptance: Accepted real route claims once; concurrency safe.
- Testing: PostGIS boundaries, replay, race/deadline tests.
- Risk: Unfair thresholds and validation false positives.

## P07 Leaderboards and progression

- Dependencies: P06.
- Tasks/objective: Aggregate verified score; city ranks; history.
- Acceptance: Ranks reconcile with accepted evidence.
- Testing: Aggregation and privacy tests.
- Risk: Premature social scope.

## P08 Security testing and motion polish

- Dependencies: Core loop.
- Tasks/objective: Audit privacy; abuse; reduced motion; performance.
- Acceptance: No critical privacy/data-loss defects.
- Testing: Device matrix, security regression, motion profiling.
- Risk: Device availability.

## P09 Builds and competition submission

- Dependencies: P08.
- Tasks/objective: Android build; iOS where possible; disclosures; recording.
- Acceptance: Reproducible release and honest submission.
- Testing: Install smoke, store disclosures and review.
- Risk: 30 Nov deadline; signing credentials.
