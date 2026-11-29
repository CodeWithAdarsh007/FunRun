# Task 005 Phase B · Dynamic territory conquest

## Implemented

- Activities remain local and record without an account, map, goal or network. Signed-in profiles can enable territory capture in GO. Starting a selected attack or defense opts that activity into validation. A completed draft is committed locally before submission. The queue retries that same activity after reconnect or while the app is active, and caches the server receipt. Turning capture off applies to future activities. Discard removes the local draft and cannot undo a server result already accepted.
- Explore renders authenticated viewport results as actual Polygon or MultiPolygon layers with lime, coral and violet states. The territory sheet shows owner, area, challenge target, and available actions. GO and Record show challenge context and estimated inside distance. The activity summary shows server-confirmed results and actual geometry. Arena shows pending and contested challenges, deadlines, recent events and the area leaderboard. You shows territory and defense statistics. Crew and the story-card route privacy are unchanged.
- Existing development-only practice includes a separate simulated trail, area and mixed capture walkthrough, editable target multiplier, attack, countdown, defense and deadline transfer. It uses schematic SVG paths and in-memory state.

## Geometry and integrity

The server reconstructs continuous measured paths from timestamped raw fixes and explicit recording windows. It discards marked mock fixes, accuracy above 30 m, implausible jumps and stationary jitter. An interruption in usable signal exceeding 10 seconds or a pause splits paths. Validation rejects out-of-order timestamps, invalid coordinates and overlapping recording windows. At least three usable vertices across scored paths and 10 m of measured movement are required as a geometry sanity check. There is no minimum kilometer target.

PostGIS nodes and polygonizes individual continuous paths, including self-intersections. A continuous path whose ends fall within a 4–12 m accuracy-aware tolerance and within 12% of measured path length can snap its final topology vertex for polygonization only. The snap adds no scored measured edge. Enclosures below 25 m² become trail-only. A 10 m geography buffer captures open lines. The engine unions trail corridors and valid enclosed polygons and normalizes the result. It does not connect separate paths or compute a convex hull. Near closure is evaluated at continuous path endpoints. Interior loops need measured intersections. Dateline-wrapping geometry that would produce an unsafe polygon is rejected.

Raw GPS stays on the device by default. An opted-in submission sends only timestamps, coordinates, accuracy and mock status needed for validation. The backend retains the digest, aggregate and receipt. Shared map data exposes captured geometry and display names, which can reveal where activity occurred. No private route or live opponent position is served. A modified client can still fabricate plausible device data and pause timestamps. Exact evidence replay is blocked per account, while hardware attestation, fraud review and abuse quotas remain release work.

## Transactions and challenges

Supabase verifies the bearer token before dispatching the public RPC. Each RPC resolves its caller from auth.uid() and checks for the existing profile. Table privileges are revoked and restrictive RLS policies deny client access. Security-definer functions use restricted search paths. The transaction advisory lock serializes spatial writes and prevents concurrent claims from awarding overlapping area. A claim subtracts geometry already owned by anyone. Same-owner expansion creates a separate unclaimed piece, leaving existing boundaries and attack snapshots intact. The database records ownership events with each accepted transition and uses a unique actor/activity receipt plus a per-actor evidence digest for idempotency.

The owner can set a name and a target from 1× to 3× the authoritative original activity distance. The default is 1×. Opening an attack issues a six-hour attempt ticket, locks target edits and snapshots the distance. Each player can reserve one attempt at a time. Cancel releases an open attempt. A unique index permits one open or contested challenge per territory. An attack can succeed only with enough measured distance inside the selected territory in a single activity. Each edge is clipped separately before measuring its geographical length, so eligible laps count and outside distance does not. Separate submissions never accumulate.

A successful attack opens a 24-hour server-timed defense window. The owner must match the actual eligible attack distance within one activity. A short defense leaves the window open. The server must receive the completed defense before the deadline. The client clock only supplies evidence timestamps and the displayed countdown. Expiry transfers ownership atomically, records an audit event and resets the new owner's target basis to their successful attack activity distance. Cron checks every minute. RPCs also reconcile elapsed deadlines transactionally.

## Owner setup in Supabase

1. In **SQL Editor**, verify the existing public.profiles table and RLS policies. Migration [202611270004_profiles.sql](../database/migrations/202611270004_profiles.sql) is already reported applied. Keep it in place.
2. Check the PostGIS namespace with the read-only query below. If PostGIS is absent, migration 005 creates it in extensions. If it is already in extensions, migration 005 reuses it. A different namespace makes the migration fail before creating game tables. Use an isolated staging project or review the namespace with the database owner before applying a schema-adjusted migration. Do not relocate an installed extension from the dashboard without checking its dependents.
3. Paste [202611290005_territory_geometry.sql](../database/migrations/202611290005_territory_geometry.sql) into a new SQL Editor query and run the entire file. Run [202611290006_territory_gameplay.sql](../database/migrations/202611290006_territory_gameplay.sql) in a second query. Keep funrun_game outside the Data API exposed schemas. Keep the existing exposed public schema for the RPCs.
4. Under **Integrations → Cron**, enable the extension if required. Run [202611290007_territory_deadlines.sql](../database/migrations/202611290007_territory_deadlines.sql). Check that the active job below is listed, then check that it reports a successful run. Enable this before testing transfer with both players offline.
5. Use two real, signed-in staging profiles with distinct display names. In GO, opt in and finish a short outdoor route on public paths. Check that Arena and Explore agree with its summary receipt. Have the second profile select Attack. Test a short activity, then a qualified single activity. Verify the first profile's alert, short and successful defenses, and separately the scheduled expiry path. Use a new claim and airplane mode to verify the receipt arrives once after reconnecting.

```sql
select n.nspname
from pg_extension e join pg_namespace n on e.extnamespace = n.oid
where e.extname = 'postgis';

select jobid, schedule, active from cron.job where jobname = 'funrun-resolve-defense';
```

The standalone app talks directly to the existing hosted Supabase project. Phase B requires no Express deployment, local server, Metro, private key or new mobile environment variable. Existing Express health and API scaffolding stay available independently. Supabase setup references include [PostGIS](https://supabase.com/docs/guides/database/extensions/postgis), [database function security](https://supabase.com/docs/guides/database/functions) and [Cron](https://supabase.com/docs/guides/cron).

## Verification

Focused mobile tests cover private evidence packaging, offline recovery with the same ID and account isolation, and a preview that excludes polygon holes and pause endpoints, alongside all 14 Phase A GPS tests. Workspace TypeScript and lint for changed files were run. The disposable PostgreSQL/PostGIS test applies the actual SQL and asserts trail, loop, mixed, multiple loops, self-crossing, invalid evidence, pause and signal gaps, area overlap exclusion, duplicate claims, challenge authorization and locking, single-activity distance, defense, expiry, transfer, leaderboard and denied direct client writes.

Run the local PostGIS test from the workspace root. The runtime goes into ignored artifacts and does not alter workspace dependencies.

```powershell
npm install --prefix artifacts/task-005-b --no-save --package-lock=false @electric-sql/pglite @electric-sql/pglite-postgis
node database/test/run-postgis.mjs
npm test -w @funrun/mobile -- --runTestsByPath src/__tests__/running.test.tsx src/__tests__/conquest.test.tsx
npm run typecheck
```

[The parallel-connection test](../database/test/concurrency.mjs) is ready for an isolated PostgreSQL/PostGIS database with the Supabase auth schema and migrations applied. Point standard libpq variables at that disposable instance and run node database/test/concurrency.mjs. It starts independent psql sessions and checks that one claimant gets an overlapping area and one attacker gets a ticket. The local embedded runtime exercised transactional writes and constraints in one connection. Hosted multiplayer, the Cron worker and genuine multi-connection races still need verification.

## Final Android build after hosted verification

Phase B did not build an APK or run platform exports. Keep the previously verified standalone APK for fallback. Run the following once hosted verification is complete, using the verified Android SDK, Android Studio JDK and cached Gradle 9.0.0 configuration. Maintain the existing public Mapbox and Supabase environment. The ignored Maven relay files from the successful P0 build are a local fallback if remote dependency resolution fails.

```powershell
Set-Location D:\FunRun
$env:ANDROID_HOME = 'C:/Users/LENOVO/AppData/Local/Android/Sdk'
$env:JAVA_HOME = 'C:/Program Files/Android/Android Studio/jbr'
Remove-Item Env:EXPO_NO_DOTENV, Env:EXPO_NO_CLIENT_ENV_VARS -ErrorAction SilentlyContinue
Push-Location apps/mobile
npx expo prebuild --platform android --no-install
Pop-Location
Push-Location apps/mobile/android
.\gradlew.bat -I ..\..\..\infrastructure\gradle-toolchain.init.gradle :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=4
Pop-Location
$apk = 'apps/mobile/android/app/build/outputs/apk/release/app-release.apk'
& "$env:ANDROID_HOME/build-tools/36.0.0/apksigner.bat" verify $apk
& "$env:ANDROID_HOME/platform-tools/adb.exe" install -r $apk
& "$env:ANDROID_HOME/platform-tools/adb.exe" shell am start -W -n com.funrun.mobile/.MainActivity
```

Verify cold launch and fresh logcat without Metro, then exercise hosted gameplay as above and repeat the Phase A outdoor loop across screen-on, screen-off and pause/resume. Verify the branding, native overlay selection, scale bar and exact-route share toggle on the same build. Use git log --oneline -- database/migrations apps/mobile/src/conquest to identify the local Phase B commits.

## Local implementation commits

- 6e03311 · PostGIS validation, transaction engine, deadline migration and database tests.
- 2c83639 · Mobile maps, optional submission, challenge and leaderboard UI, simulation and focused mobile tests.
