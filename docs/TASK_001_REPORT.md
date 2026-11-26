# Task 001 implementation report

Date: 27 November 2026 (Asia/Calcutta). Scope: P00/P01 only. Work is on task/001-foundation. No remote push, public deployment or main merge has been performed.

## Source documents read

README.md plus all six v2 DOCX specifications: Product Requirements, Technical Requirements, Application Flow, UI/UX Design Schema, Backend Development and Implementation Plan. Full paragraph and table text parity was checked against the six extracted Markdown files. Source names, table counts and SHA-256 fingerprints are in specifications/README.md. Original DOCX files are preserved. The supplied Task 001 prompt is also retained.

## Architecture and changed files

TypeScript npm workspaces: apps/mobile (Expo SDK 55, React Native 0.83.10, React 19.2, Expo Router), services/api (Express 5), services/worker (future durable queue interface), packages/shared (brand JSON, rule defaults and schemas). PostgreSQL/PostGIS/Supabase and native Mapbox remain architecture boundaries.

Files added include the mobile route tree, src design system/dock/demo/provider/session components, API app/config/validation/server/tests/OpenAPI, shared contracts, worker interface, workspace package/TypeScript/lint/test configuration, dependency lockfile, GitHub Actions, extraction/browser-check scripts and the required architecture/design/motion/planning documents. README and .gitignore were updated; original product copy and competition information remain. The Git commit/diff is the complete file inventory.

## Implemented features and screens

- Explore: provider-unavailable state and opt-in illustrative development mode; territory filters, accessible selection buttons, irregular SVG shapes and draggable/scrollable detail sheet. No real map claim.
- Arena: honest production empty state; development incoming/outgoing examples and explanatory battle route.
- Go: run/walk selector, selected example territory handoff, default/target distance, safety text and explicitly disabled recording.
- Crew: honest production empty state and deterministic fictional city/local ranking views.
- You: guest/demo state, haptics toggle, demo toggle, activity-history/privacy/settings links. Preferences reset on restart.
- All 26 requested screens have route architecture; future functional screens identify their phase and unimplemented behavior.
- Shared button loading/disabled/pressed states and loading, empty, error, offline, permission-denied, pending-review and unavailable messaging.
- Working GET /health, validated environment, /v1 routing boundary, security headers, exact-origin CORS, rate limiting, bounded JSON, stable errors and structured logs that omit sensitive request content.

No authentication, GPS, activity buffering, production Mapbox adapter, database, queue runner, territory validation, ownership change, earned XP, live battles or notifications are implemented.

## Implemented motion

Text-only ~700 ms wordmark fade, 120 ms button scale feedback, spring dock indicator and layout transitions, selected icon scale and gesture-controlled bottom sheet. Haptics can be disabled; system reduced-motion behavior is configured. Capture/shield/XP/countdown/rank/achievement motion is documented for later phases and is not claimed as implemented. No sound or continuous decorative loops. Native frame rate is unmeasured.

## Verification and screenshots

See TESTING.md for final command results and limits. Browser screenshots exist locally under artifacts/: explore-unavailable.png, explore-demo.png, territory-sheet.png, go.png, crew.png, you.png and small-{explore,arena,go,crew,you}.png. Representative screenshots were actually opened and reviewed. Browser checks exercise navigation, selection/filtering, sheet-to-Go handoff, run/walk selection, disabled recording, battle navigation, ranking scopes, preference toggles and settings/privacy/history. A 320px viewport asserts dock touch targets and horizontal containment. Browser reduced-motion preference is exercised.

No physical Android/iPhone, Android emulator, iOS simulator, native Mapbox, GPS field test, screen reader or 60 FPS measurement was performed. GitHub Actions is configured but has not run remotely.

## Errors encountered and resolved

1. Empty local workspace was not a checkout: fetched the linked Git repository and created a separate task branch without moving or deleting the six local documents.
2. Expo config could not import shared TypeScript: centralized branding in JSON readable by both Expo config and application code.
3. Latest React renderer conflicted with SDK React: pinned renderer to 19.2.0.
4. npm peer hoisting pulled RN 0.88 and React 19.3 into the root: aligned root peers/overrides to SDK versions; this fixed Jest preset and Metro polyfill resolution.
5. Jest attempted native Worklets initialization: configured the supplied Worklets mock.
6. Browser BackHandler/SVG responder warnings: scoped Android back handling and web SVG click handling.
7. Small detail sheets could outgrow their viewport: switched to scrollable sheet content.
8. Windows clean install encountered a native binary held by Metro: stopped the development server before repeating npm ci.
9. Sandbox process-spawn restriction blocked the first API test attempt: executed the authorized verification outside that restriction.

## Remaining blockers

- npm audit reports 15 dependency advisories (9 moderate, 6 high). Compatible automatic fixes did not eliminate them. Coordinated Expo/Router upgrade and regression/native checks are required before release; do not force incompatible transitive versions.
- Real maps need provider configuration, native builds, attribution/licensing review and curated safety-reviewed polygons. Mumbai is not a verified pilot dataset.
- Real auth/database needs Supabase configuration, RLS/migrations and privacy/age policy decisions.
- Coverage formula, GPS tolerances, shields, cooldowns and deadline grace remain undecided. No affected production logic has been invented.
- Physical devices and signing/provisioning are required for native QA and distributable APK/IPA builds.

## Windows commands and device testing

From D:\FunRun:

```powershell
npm ci
Copy-Item apps/mobile/.env.example apps/mobile/.env
Copy-Item services/api/.env.example services/api/.env
npm run mobile
```

Copy environment examples only on first setup. Stop Metro before subsequent clean installs. Select the explicit development demo entry to see fixtures. In another terminal run npm run api; verify using Invoke-RestMethod http://localhost:3000/health.

Validation: npm run typecheck; npm run lint; npm test; npm run build; npm run bundle:mobile. From apps/mobile run npx expo install --check and npx expo-doctor. Browser interaction test: with the demo-enabled web server on localhost:8081 and Chrome installed, npm run test:visual.

Android: configure Android Studio emulator and run npm run android -w @funrun/mobile, or open in a matching SDK-55 Expo Go client. If your current Expo Go no longer supports SDK 55, use a development build. Native builds require Android SDK/JDK and npx expo run:android inside apps/mobile.

iPhone: use a matching Expo Go client on the same network or a signed development build. Windows cannot build iOS or run its simulator. On macOS with Xcode, npm run ios -w @funrun/mobile can target a configured simulator. Verify safe areas, text scaling, screen readers, reduced motion, haptics and sheet gestures on actual devices. Mapbox will require a native development build, not Expo Go.

## Credentials required later and Task 002

Mapbox public access token and any SDK-download credential required by its selected installation, licensed boundary data, Supabase URL/public key, server-only service credentials/JWT setup and database URL. Android signing and Apple account/provisioning are needed for release builds; EAS only if selected. No credentials are needed for Task 001's shell/health endpoint.

Task 002: first resolve dependency release blockers, then native Mapbox + one reviewed pilot region and Supabase Auth/PostGIS/RLS. Establish device development builds and decide coverage/retention rules. Follow with GPS and server-validated neutral claims; defer clans, seasons and advanced social features.
