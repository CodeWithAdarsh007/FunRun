# IMPLEMENTATION PLAN

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


Delivery roadmap • Milestones, sequencing and release gates

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Delivery Strategy

Build a narrow, reliable vertical slice before adding social complexity. First prove that a user can record a legitimate run, submit it, and have the backend correctly evaluate territory eligibility on a real map. Only then add attack/defense and competitive layers.

## 2. Phased Roadmap

| Phase | Focus | Deliverables | Exit gate |
| --- | --- | --- | --- |
| 0. Discovery | Product and data validation | Final rules, map provider review, territory data source/licence, safety/privacy review, prototype | No unresolved blocker on map data, GPS permissions or core rules |
| 1. Foundation | App/backend setup | Repo structure, CI, auth, profile, DB migrations, map SDK, staging | User can sign in and view map |
| 2. GPS vertical slice | Activity recording | Permission UX, start/pause/finish, local buffering, upload, activity summary | Reliable run recording across test devices |
| 3. Territory MVP | Real map + claims | Polygon data, PostGIS queries, territory details, server validation, claim transaction | Valid run claims eligible neutral territory |
| 4. Battles | Attack and defense | Battle state machine, 10 km attack / 5 km defense config, 24h window, shield, cooldown, notifications | End-to-end attack and defense passes tests |
| 5. Competition | Rankings and social | Local/city leaderboards, profile stats, clan beta, weekly season | Scores reconcile with validated activity |
| 6. Hardening | Security and quality | Anti-cheat risk pipeline, abuse/reporting, privacy controls, accessibility, load tests | Release checklist approved |
| 7. Pilot & launch | Controlled rollout | Pilot city cohorts, feedback, analytics, app-store submission, support process | Retention, fairness and safety metrics acceptable |

## 3. Suggested Repository Structure

/apps/mobile — React Native Expo app/services/api — Express API/services/worker — validation and scheduled jobs/packages/shared — shared types, schemas and constants/database/migrations — SQL and PostGIS migrations/docs — product and technical documentation/infrastructure — deployment and environment configuration

## 4. Sprint Breakdown (indicative)

| Sprint | Tasks |
| --- | --- |
| Sprint 0 | Confirm territory definition, challenge-distance model, map provider, data licensing and safety policy |
| Sprint 1 | Set up mobile/API repos, CI, auth, profile and environment configuration |
| Sprint 2 | Map rendering, territory polygons, region search and territory detail |
| Sprint 3 | GPS recording, local buffering, upload and activity summary |
| Sprint 4 | Server distance/coverage validation and neutral territory claim |
| Sprint 5 | Attack battle creation, notifications, defense run and expiry worker |
| Sprint 6 | Leaderboard aggregation, profiles, history, basic achievements |
| Sprint 7 | Anti-cheat tuning, privacy, accessibility, device matrix and pilot |

## 5. Definition of Done

Feature has acceptance criteria and automated tests.

Loading, empty, offline, permission-denied and error states are implemented.

Authorization and server-side validation are present.

Analytics events are documented without collecting unnecessary personal data.

Accessibility and reduced-motion behaviour are checked.

Documentation and API contracts are updated.

Feature is behind a flag if rollout risk is high.

## 6. Testing Plan

| Test layer | What to test |
| --- | --- |
| Unit | Distance calculations, GPS filtering, state transitions, scoring |
| Integration | API + database + PostGIS + worker interactions |
| End-to-end | Onboarding → run → claim → attack → defend → leaderboard |
| Device QA | Low-end Android, modern Android, iOS, battery saver, background/locked screen |
| Field testing | Open sky, dense urban streets, parks, weak network, GPS drift |
| Security | Token misuse, replay, IDOR, rate limits, data exposure, account deletion |
| Usability | Runner comprehension, permission trust, map clarity, safe interaction |

## 7. Release Gates

Territory boundary data has documented provenance and licence.

Privacy policy, terms, location consent and retention/deletion rules reviewed.

No critical crash, data-loss or ownership-race defects.

GPS false rejection rate measured in field pilot and acceptable.

Abuse reporting, support and appeal process operational.

Map provider cost and usage limits understood.

Store disclosures for location/background location are accurate.

## 8. Risks & Mitigations

| Risk | Mitigation |
| --- | --- |
| GPS inaccuracies | Accuracy-aware filtering, grace tolerances, pending review, device field tests |
| Spoofing | Multi-signal risk scoring, server validation, audit and appeals |
| Map/boundary licensing | Verify data rights before importing; maintain source attribution |
| Unfair territory snowballing | Seasonal scoring, diminishing returns, new-player protection, playtest rules |
| Unsafe competition | Safe-area rules, no live chasing, safety prompts, report/disable polygons |
| Scope creep | P0/P1/P2 prioritization; defer clans, decay and complex events until core loop works |
| High map/API costs | Viewport queries, caching, simplified geometry and usage monitoring |

## 9. First 10 Actions Before Vibe Coding

Choose final product name and visual brand direction (working title: FunRun; final logo owner-designed).

Confirm the exact territory model: curated locality polygons vs custom playable zones.

Decide whether the 5 km / 10 km values are fixed or territory-configurable; validate with runners.

Choose map provider after testing coverage, pricing and terms in multiple Indian cities.

Identify a legally usable India/state/city/locality boundary dataset.

Create a clickable prototype for map, run, territory detail and battle screens.

Create a test route and define the GPS validation/coverage algorithm.

Build the smallest vertical slice: login → map → run → server validation → claim.

Field-test on different Android devices and at least one iOS device if iOS is in scope.

Only then let coding agents implement the remaining milestones using these documents as source of truth.

## 10. Assumptions & Change Control

This plan is a pre-development baseline, not a claim that every product rule has been validated. Keep a decision log for changes. PRD owns product behaviour; TRD owns technical constraints; App Flow owns journeys; UI/UX owns interaction and visual rules; Backend document owns APIs/data/domain logic; Implementation Plan owns sequencing. If two documents conflict, record and resolve the decision before implementation.

## 11. Embarko delivery plan: 27–30 November 2026

P00: read these v2 documents, create AGENTS.md, DESIGN.md, MOTION.md and architecture/decision/task/progress/testing records. Preserve original source requirements and flag unresolved decisions.

27 Nov: P01 foundation and design system; P02 connected interactive UI; P03 real map and pilot polygons. Review rendered screens and verify build compatibility.

28 Nov: P04 Supabase auth and PostGIS; P05 GPS tracking and upload; P06 server validation and neutral claim. Add attack/defense only after the core loop passes.

29 Nov: P07 basic rankings and progression if feasible; P08 device QA, security and motion polish; P09 Android build and demo recording. iOS testing where feasible.

30 Nov: final verification and submission. Schedule is an aggressive target, not a promise. Defer clans, seasons, advanced achievements and broader rollout first.

Codex Web handles code, dependencies, tests and reviewable pull requests; owner supplies credentials, approves services, tests physical devices and merges verified changes. Do not purchase services or deploy publicly without approval.

Exit gate: reproducible app launch, real map and GPS activity, authenticated server-validated claim, accurate README, clearly labeled isolated demo fallback, documented blockers. If real features are incomplete, disclose them in the submission.
