# Task 002 interactive frontend

Branch `task/002-interactive-ui` starts at `cf8e2d4`. Use `git log -1 --oneline` for the local review commit and `git diff --stat cf8e2d4..HEAD` for the full file inventory.

## What changed

Explore now uses an original light illustration of Millwater, with arterial and side streets, building footprints, a canal, green space, four irregular zones and a route line. The text and outline styles distinguish neutral, rival, under attack, shielded, owned and closed zones. Search, filtering and a zoom/recenter toggle replace the full-width filter. The territory sheet opens at 29% and expands to 75%, with scrolling, drag gestures and accessible buttons. Space Grotesk and Manrope remain bundled. The dock has a dedicated GO wordmark. The practice indicator occupies one quiet line.

The four-page guide can be skipped or replayed. Local AsyncStorage remembers guide completion, haptics and reduced motion. Practice session state stays in React memory. Ending practice resets the game. Settings also offers an explicit reset.

The countdown, active activity, pause, confirmation, summary, simulated submission and result use a separate stack route without the dock. The deterministic controller advances 500 m and 150 simulated seconds per active tick. Pause freezes both. Each accepted practice result grants 150 XP. Server configuration for real coverage, shields and cooldowns remains undecided. The simulation uses the shared distance defaults and explicit coverage scenarios.

A claim changes ownership, an attack opens an outgoing battle, and a defense protects The grove. Arena supports simulated expiry. Submit a short run or choose Coverage gap for rejection, Review for pending status and Upload error for a retryable failure. A reducer rejects duplicate transitions and cannot award again on duplicate submission. Profile/history and local/city rankings read the same results.

The app animates the splash wordmark and route, dock selection, sheet transitions, countdown numerals, result outline/fill, defense shield, XP count and ranking layout. Simulated acceptance drives result motion. Sound is off. Timing and native frame rate require device review.

## Implementation and QA

Changes are concentrated in apps/mobile/app, apps/mobile/src/demo, the map illustration, dock, session provider and tests. The dynamic route uses [slug] to avoid a React Navigation parameter collision. The Expo-compatible AsyncStorage library and synchronized lockfile are the dependency changes. The Express API contract remains the Task 001 implementation.

Ran npm ci, workspace typecheck, lint, npm test, API build, Expo SDK dependency checking, Expo Doctor and Expo export for all platforms. Seventeen mobile tests and six API tests passed. Expo Doctor passed all 20 checks. Browser walkthroughs used desktop Chrome at 360 × 800, 390 × 844 and 430 × 932. The walkthrough covers field-guide entry, territory selection, sheet positions, claim, pause/resume, finish, validation, XP, defense and navigation. The additional state tests cover expiry, attack, reset, rejection, review and upload errors. Screenshots are in artifacts/task-002, named 01-splash through 18-settings. before.png preserves the original owner-reviewed sheet.

Visual review found that entering practice remounted the splash, the collapsed sheet had too much internal padding, an early capture caught a route transition and the old settings route resolved to an unknown screen. The provider now retains the navigator, the compact sheet has tighter spacing and browser assertions wait for specific screen content.

## Dependency security

Audit reported 15 affected dependency entries, six high and nine moderate. Omitting development dependencies left 14, six high and eight moderate. A compatible audit-fix dry run proposed zero changes. Raw reports are in artifacts/task-002/audit.json, audit-runtime.json and compatible-fixes.json.

| Dependencies | Classification and exposure |
| --- | --- |
| expo, expo-router | Direct production dependencies with propagated high advisories. Router query parsing can process external links. Review deep-link handling before release. |
| decode-uri-component, query-string | Transitive high entries in router decoding. Runtime relevance depends on the incoming URL and code path. |
| @expo/cli, nested zod | Transitive high entries in Expo tooling. CLI paths affect development/build environments. The audited nested version differs from the app's shared schema package. |
| @expo/config, config-plugins, fingerprint, local-build-cache-provider, metro-config, prebuild-config, glob, minimatch | Transitive moderate entries associated with file matching, project inspection and build tooling. Production installation classification alone does not establish mobile runtime reachability. |
| jest-expo | Direct development dependency, moderate through its config dependencies. Test-time exposure. |

Resolve the advisories through a supported coordinated SDK/Router update and regression testing. Avoid exposing development servers or processing untrusted build inputs. No forced breaking dependency override was applied.

## Launch and device testing

From Windows PowerShell, with Metro stopped for installation:

```powershell
Set-Location D:\FunRun
npm ci
if (!(Test-Path apps/mobile/.env)) { Copy-Item apps/mobile/.env.example apps/mobile/.env }
npm run mobile
```

Enable EXPO_PUBLIC_DEMO_ENABLED=true in the mobile development environment. Complete the guide and select Enter practice. For browser QA run npm run web -w @funrun/mobile and, in another terminal, npm run test:visual. For Android, start a configured emulator and run npm run android -w @funrun/mobile. A physical Android or iPhone needs a matching SDK 55 Expo Go client or a compatible development build. A previous native build needs rebuilding to include AsyncStorage. On macOS with Xcode, npm run ios -w @funrun/mobile opens the configured simulator. Windows cannot run the iOS simulator.

## Limits and Task 003

The map and activities are illustrative. No real coordinates, authentication, multiplayer or ownership writes occur. Browser walkthroughs cannot establish physical safe areas, screen-reader behavior, native gesture performance or measured frame rate. The demo offers discrete zoom/recenter. Continuous native camera controls and licensed geography belong to the provider integration. Capture focuses a separate result illustration. Login/registration remain unavailable account entry screens. Demo expiry is manually triggered, and progression/history are session-scoped.

Task 003 should integrate native Mapbox in a development build with attribution and one reviewed, licensed district, then verify map readability, gestures, cutouts, dynamic type and accessibility on Android and iPhone before connecting GPS or server-authoritative gameplay.
The browser script also captures frame sequences for sheet expansion, capture and shield formation. See the sheet-frame, capture-frame and shield-frame PNGs alongside the numbered screenshots. The full browser journey checks outgoing attack creation and saved preferences after reload.
