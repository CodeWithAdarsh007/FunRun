# Task 008 · Consumer experience, fitness analytics and social upgrade

## Implementation

- Home is the default landing tab after account restoration, onboarding or explicit guest entry. It loads scoped local activity independently of maps and hosted services. It includes weekly totals, a daily chart, previous-week distance, supported insights, recent routes and available territory and friend information.
- The six-destination animated dock has fixed positions and icon sizes, a slim selection indicator and a lime GO action. Account, countdown, recording and full-screen detail flows sit above the tab bar. Normal screens use consumer copy and FunRun branding.
- You is an athlete profile with initials, profile editing, Activities, Stats and Territories, and an achievements section. History supports Run and Walk filters, name search, date grouping, sorting and incremental list rendering. Saved details retain the measured route, disconnected segments, start/end markers, splits, edit, confirmed deletion and native story-sharing controls.
- Personal analytics include Week, Month, Year and All time summaries, daily and monthly bars, actual run/walk totals, a 35-day calendar, streaks, distance records and running pace records. Aggregate pace divides eligible moving time by measured distance. Displayed calendar metrics use the current device's local calendar and a Monday start. Very short runs and implausibly fast paces are omitted from pace records.
- Fitness badges use real saved activities and persist observed unlock dates per profile on this device. Competitive badges and the largest territory capture derive from authoritative gameplay history through the new RPC. The result banner appears only for a cached or returned server receipt and is acknowledged per activity. An attack starts defense and has its own result wording. Ownership transfer is presented from the actual gameplay event in the inbox.
- Explore offers real Outdoors, Satellite, Satellite Streets and Dark layers, plus compact location, compass and territory controls. The browser rebuilds GeoJSON layers after a style change while retaining the map instance. The native implementation changes the SDK style on the same map. [Mapbox style reference](https://docs.mapbox.com/mapbox-gl-js/api/map/) · [Layer restoration](https://docs.mapbox.com/mapbox-gl-js/example/style-switch/)
- The configurable Off, 3, 5 and 10 second countdown defaults to three seconds and starts after the Phase A readiness check. Cancellation, navigation and backgrounding cancel a pending countdown, and recording requires a fresh fix after GO. Pause and resume still use the existing engine. The splash uses alternating, fixed-length arm and leg joints, controlled bounce and perspective scaling with the existing SVG branding and initialization gate.
- Crew supports exact opt-in username lookup, incoming and outgoing requests, accept, decline, cancel, remove, block and shared summaries. Limits include 15 lookups per minute and 20 new outgoing requests per day. The in-app inbox derives entries from actual gameplay events, social requests and earned badges, with per-account read state and category switches stored on-device.
- Settings includes profile and account controls, authenticated password change and confirmed local sign-out, units, motion, haptics, map style, countdown, background recording defaults, permission status, privacy controls, blocked users and a statistics text export.

## Privacy and compatibility

New recordings store the active profile ID, or a guest scope, at creation. Older records with a known gameplay actor remain visible only to that athlete. Unattributed older records stay intact in a separate guest device archive and never enter a signed-in athlete's analytics. No SQLite or IndexedDB record was rewritten by a migration. Local delete does not alter confirmed ownership.

Friends see summaries only after acceptance and explicit sharing. They can lose access when a share is removed, a connection is removed or an athlete is blocked. The feed reads the latest 25 accessible summaries. The cloud stores no raw route from the friends feature. Optional territory participation continues to use the existing private GPS validation workflow. Exact route sharing stays off by default for story images.

## Database handoff

Run [202611290008_athletes_and_friends.sql](../database/migrations/202611290008_athletes_and_friends.sql) as a single query in the existing Supabase project's SQL Editor. Keep migrations 004–007, the PostGIS extension and the existing deadline Cron job. Keep the funrun_social schema out of the exposed Data API schemas. Use these read-only checks after the migration:

```sql
select to_regprocedure('public.funrun_social_home()') is not null as social_rpc;
select jobid, active, schedule from cron.job where jobname = 'funrun-resolve-defense';
```

The hosted probe reached the existing gameplay RPC with HTTP 401/42501 as expected for anonymous access. The new social RPCs returned HTTP 404/PGRST202, so the migration has not been verified on the hosted project. The client requires no new environment variables or privileged credentials. After applying the migration, verify two signed-in profiles can discover, request, accept, share, unshare and block, and that a third profile cannot read their feed.

## Deferred and pending

Initials are available for avatars. Photo storage and upload, a light/system theme, reauthenticated account deletion and its ownership cleanup, routine push delivery, and any linked reminders remain deferred. GPX file export, route replay, audio milestones and auto-pause are also deferred. The app exposes only the controls with working paths.

Private cross-account history, native map style switching, outdoor GPS and screen-off recording, native story output, and live multiplayer changes require physical/staging regression on this integrated build. Task 007's previous physical-device results are documented separately.

## Verification and build

| Check | Actual result |
| --- | --- |
| Workspace TypeScript and affected ESLint | Passed |
| Focused mobile Jest | 30 tests in six suites passed, including the 14 Phase A GPS tests |
| Disposable PostGIS | Migrations 004–006 and 008 applied. Existing gameplay and new social assertions passed |
| Browser recording walkthrough | Guest landed on Home. Countdown canceled before recording, then a new start recorded controlled browser GPS coordinates and completed pause, resume, finish and save |
| Browser personal screens | History filtering, activity renaming and confirmed local deletion, achievements, settings units and inbox read state passed with isolated synthetic activity data. Six dock targets stayed fixed and at least 44 px wide and high at a 320 px viewport |
| Browser athlete and friends | Isolated RPC fixtures exercised restored login, profile editing, incoming acceptance and server-receipt celebration. No hosted user profiles or ownership were changed |
| Browser maps | Default tiles rendered. All four live style document requests resolved successfully. Satellite tiles returned HTTP 429 during visual QA and the app showed a retry message |
| 390 × 844 visual QA | Captured the 22 numbered screens and one additional signed-in fixture Home. Inspected the contact sheet and representative screens. The satellite capture shows the rate-limit state, and the story card is a browser preview |
| Final standalone APK | Android release build passed. ARM64 only, embedded Hermes, expected launcher assets, three matching public values and matching Android Mapbox token resource. Android apksigner passed and the signer matches Task 007 |
| Physical Android | ADB reported zero authorized devices at build verification. Task 008 was not installed or launched on a phone |

The final [FunRun.apk](../artifacts/final/FunRun.apk) is 67,809,370 bytes. SHA-256 is 9B0CAE0D7BA7BD5C87D9E6C17BF283C63BE3D91C37B009EF401AA107ED01E86A. The verified [Task 007 fallback](../artifacts/final/FunRun-task007-fallback.apk) retains its prior hash. The final build targets internal sideloading with the existing debug signer. The browser-only tile availability message was finalized after the Android bundle.

See the [visual QA contact sheet](../artifacts/task-008/qa-contact-sheet.jpg). The captures use a clean guest browser or explicitly marked test fixtures. Workspace dependencies and .env were preserved. Navigation tests emitted existing React renderer act warnings.

To reproduce the disposable database tests from the repository root:

```powershell
npm install --prefix artifacts/task-005-b --no-save --package-lock=false @electric-sql/pglite @electric-sql/pglite-postgis
node database/test/run-postgis.mjs
```

Phase A and B deliverables are in the app. Phase C is implemented locally and awaits migration 008 and authenticated hosted verification. Phases D and E include the settings, units, statistics export and friend-summary features described above. Phase F has a signed APK, local regression checks and browser captures. Physical and hosted acceptance remain pending.

Local commits 7a3a486 for the SQL and tests and 2d2e47e for the mobile implementation.
