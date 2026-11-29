# FunRun

## Standalone Android integration

The ARM64 release APK is available locally at `artifacts/final/FunRun.apk`. It includes the Hermes bundle, the branded launcher and splash assets, and the native Mapbox configuration. The app uses hosted Supabase and Mapbox. Free GPS recording and local activity history do not require a backend connection.

Task 007 verified the APK signature and bundled public configuration. The APK installed in place and cold-launched on a physical Android phone without Metro. Native Mapbox rendered, and the signed-in Arena loaded its live empty state during device testing. Supabase Auth and Mapbox responded successfully, and all six hosted gameplay RPCs denied anonymous execution. Workspace TypeScript, 29 focused mobile tests, and the local PostGIS regressions passed. [Final verification and remaining checks](docs/TASK_007_FINAL_REPORT.md)

## Dynamic territory conquest

Free outdoor running and walking still save locally. Signed-in players can opt into dynamic territory capture, set territory-specific attack challenges and defend within a server-timed window. The Phase B client uses authenticated Supabase functions and PostGIS. Apply the three incremental migrations and verify the Cron job before testing hosted gameplay. [Phase B verification and setup](docs/TASK_005_B_REPORT.md)

## Task 003 running-first update

Task 003 makes FunRun a running-first GPS application. GO records any outdoor run or walk, saves locally and shows history under You. Goals and territory competition are optional. See [the native setup and verification report](docs/TASK_003_REPORT.md) and [current product direction](docs/PRODUCT_DIRECTION_V3.md). Earlier task sections below describe the historical foundation.


## Task 002 practice experience

The P02 frontend adds an opt-in, accelerated practice game. Complete the field guide and choose **Enter practice**, or open practice from Explore. Search for Canal loop to claim, East yard to attack, or visit Arena to defend The grove. Each active second represents 500 m and 2:30 of simulated moving time. Finish after 10 ticks for a claim or defense and 20 ticks for an attack. Choose a submission scenario in the summary. XP, territories, battle state, activity history and rankings share the same in-memory session.

Local storage remembers field-guide completion, haptics and reduced motion. Settings can replay the guide or reset practice. Real identity, native maps, location collection and multiplayer remain future phases. The Task 001 sections below describe the earlier foundation. See [the P02 report](docs/TASK_002_REPORT.md) for current behavior and verification.


**Run your city. Make it yours.**

FunRun is a GPS-powered multiplayer fitness strategy game that turns outdoor runs and walks into real-world territory competition. Built for the **Embarko Student Challenge 2026**.

> Status: Task 001 foundation implemented; production gameplay is planned. See docs/PROGRESS.md for verification and limitations. The product description below describes the intended game.

## Why FunRun?

Running can become repetitive when the only reward is another distance or pace statistic. FunRun adds exploration, strategy and friendly competition: discover playable geographical zones, complete verified physical challenges and earn territory ownership.

## How it works

1. Explore nearby playable territories on an interactive real-world map.
2. Choose a neutral territory or challenge a rival-owned zone.
3. Record an outdoor run or walk using GPS.
4. Submit the activity for server-side distance, integrity and geographical coverage validation.
5. Claim, attack or defend a territory when the activity is accepted.
6. Earn progression and compete in regional rankings.

| Action | Proposed default |
| --- | --- |
| Claim | 5 km eligible activity |
| Attack | 10 km eligible activity |
| Defend | 5 km eligible activity |
| Defense window | 24 hours |
| New-owner protection | Configurable, initially 12–24 hours |

Distances and route coverage are configurable per territory. Running the required distance alone does not guarantee ownership. Territories use irregular real-world polygons, not hexagonal tiles. Decay is disabled for the MVP.

## Experience

- **Explore:** route-first map with readable streets, ownership overlays and gesture-driven territory details.
- **Go:** central run action, GPS readiness, countdown, live tracking, pause/resume and summary.
- **Arena:** attacks, defenses, deadlines and battle history.
- **Crew:** regional rankings; clans and social features are future scope.
- **You:** profile, activity history, progression and privacy controls.

The design uses an original urban athletic identity, a spring-animated navigation dock and purposeful motion. Volt lime, coral, aqua and violet accents sit against midnight ink and deep navy. Map clarity is inspired by Strava, without copying its interface or assets. Capture effects, haptics and XP transitions reinforce gameplay outcomes; reduced motion and distraction-free running are required. Final logo assets will be created by the project owner.

## Technology stack

| Layer | Technology |
| --- | --- |
| Mobile | React Native, Expo, Expo Router, TypeScript |
| Maps | Mapbox (subject to licensing and coverage review) |
| GPS | Expo Location |
| Motion | Reanimated, Gesture Handler, Expo Haptics, SVG |
| API | Node.js, Express, TypeScript |
| Database | PostgreSQL + PostGIS via Supabase |
| Authentication | Supabase Auth |
| Realtime | Supabase Realtime or equivalent |
| Background jobs | Durable worker; Redis/BullMQ if needed |

## Repository structure

```text
funrun/
├── apps/mobile/
├── services/api/
├── services/worker/
├── packages/shared/
├── database/migrations/
├── infrastructure/
├── docs/
├── AGENTS.md
├── DESIGN.md
├── MOTION.md
├── .env.example
└── README.md
```

## Development roadmap

- [x] Initial product and technical specifications
- [x] P00 — Project intelligence and implementation planning
- [x] P01 — Foundation and design system
- [ ] P02 — Interactive frontend
- [ ] P03 — Real map and playable polygons
- [ ] P04 — Authentication and database
- [ ] P05 — GPS recording
- [ ] P06 — Server validation and territory engine
- [ ] P07 — Battles, rankings and progression (as core-loop quality permits)
- [ ] P08 — Security, device testing and motion polish
- [ ] P09 — Build and submission

Competition deadline: **30 November 2026**. The first milestone is a reliable authenticated map → GPS activity → server validation → territory claim loop. Broader India coverage, clans, seasons and advanced achievements follow later.

## Documentation

The six original version 2.0 DOCX specifications are preserved in the root; readable equivalents with tables are in `docs/specifications/`. Decisions, architecture, screen inventory and actual test results are maintained separately in `docs/`.

## Implemented in Task 001

- Expo Router shell with Explore, Arena, Go, Crew and You; expanding animated dock, distinct Go action, text-only splash, reusable accessible components and bundled fonts.
- Explicit opt-in development demo: illustrative territory selection and draggable sheet, run/walk setup, example battles and rankings. No real GPS, ownership, authentication or XP.
- Express API with health, versioned router boundary, validated environment, security middleware, structured redacted logs and tests.
- npm workspaces, shared contracts, worker interface, migration boundary, CI and persistent documentation.

## Getting started on Windows PowerShell

Use Node.js 24 LTS and npm. Run from the existing repository root:

```powershell
Set-Location D:\FunRun
npm ci
Copy-Item apps/mobile/.env.example apps/mobile/.env
Copy-Item services/api/.env.example services/api/.env
npm run mobile
```

Copy examples only for initial setup; preserve your existing local settings. Demo eligibility requires EXPO_PUBLIC_DEMO_ENABLED=true and a development build. It starts OFF; choose **Explore the development demo** or toggle **Development demo** in You. Production exports cannot enter demo mode. Demo preferences are in-memory.

In a second PowerShell terminal:

```powershell
Set-Location D:\FunRun
npm run api
# In another terminal while the API is running:
Invoke-RestMethod http://localhost:3000/health
```

API environment is loaded from services/api/.env. No external credentials are needed for /health or the shell. A device calling a future API needs your computer's LAN address, not localhost; don't put private server secrets in EXPO_PUBLIC variables.

### Android

Start an Android Studio emulator, then run npm run android -w @funrun/mobile, or scan the development QR using an Expo Go client compatible with SDK 55. If the installed store client no longer supports SDK 55, use a matching development build. A native build requires Android Studio/JDK/SDK and npx expo run:android from apps/mobile. Those tools/builds have not been verified here.

### iPhone and iOS

A physical iPhone can open the SDK-55-compatible Expo Go project on the same network. Current App Store Expo Go may target newer SDKs: in that case use a signed development build from macOS/Xcode or EAS, requiring your Apple account and provisioning. Windows cannot run the iOS simulator or compile iOS locally. On macOS, npm run ios -w @funrun/mobile opens a configured simulator. Physical-device behavior remains unverified.

### Verification and builds

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run bundle:mobile
Set-Location apps/mobile
npx expo install --check
npx expo-doctor
```

npm run build compiles the API; npm run start -w @funrun/api runs it (supply environment via the host for this production command). npm run bundle:mobile exports Android/iOS JavaScript assets and web to apps/mobile/dist; it does **not** create an APK, IPA or prove native device performance. For a browser preview run npm run web -w @funrun/mobile.

### Native Mapbox and later credentials

Mapbox is an unavailable provider contract in Task 001. P03 requires @rnmapbox/maps, its Expo native plugin, a development build, a public scoped Mapbox access token, any SDK download credential required by the provider, and licensed safety-reviewed polygons. Mapbox native rendering is not supported in Expo Go. Never pass fixture drawing coordinates as real territory geometry.

P04 needs Supabase project URL and public publishable key in mobile, server-only service credentials/JWT verification configuration and a PostGIS database connection. Later release builds need Android signing and Apple signing/provisioning; EAS account/project only if using EAS. No service has been purchased or deployed.

## Current limitations

No real authentication, location collection, background GPS, local activity buffer, database schema, worker execution, production map, validation, claims, battles, notifications or earned XP. Planned screens are labeled scaffolds. API /v1 endpoints return 404 until implemented. Native accessibility, safe areas, motion performance and field GPS behavior require device QA. See docs/TESTING.md for exact evidence and dependency advisories.

## Privacy, safety and fair play

- The backend is authoritative for gameplay and ownership.
- GPS anomalies and duplicate activities are checked; uncertain activities may require review.
- No public live opponent locations or private route history by default.
- Playable polygons require safety and licensing review; never encourage trespassing or unsafe running.
- Demo fixtures and simulated GPS are clearly labeled and isolated from real ownership.
- Never commit API secrets, private GPS traces or database credentials.

## Project status and licensing

FunRun is a working brand; commercial trademark clearance and geographical data licensing are pending. Public source visibility does not itself grant a reuse license. No license is selected yet.

---

**Every run is a new way to explore.**

For repeatable browser interaction checks (Chrome installed), start the development server with demo eligibility, then in a second terminal run:

```powershell
npm run test:visual
```

Screenshots are written to ignored `artifacts/`. This is browser-based phone viewport testing, not native Android/iOS verification. Stop Metro before running `npm ci` on Windows because loaded native libraries can be locked.

## Task 004 accounts and maps

The existing mobile environment supplies the public Supabase URL and publishable key and the public Mapbox token. Account access lives under You, and land on Explore to see real Mapbox tiles in a native development client or a WebGL-enabled browser. To enable hosted profile saving, run the migration in the FunRun project SQL Editor. See [Task 004 service integration](docs/TASK_004_REPORT.md).

## Task 004.1 browser recording

On localhost or HTTPS, use **GO → Set up a run or walk → Check GPS → Start Run**. Keep the tab visible during the activity. You can pause, resume and save a run or walk without a goal. Browser activities stay in IndexedDB on that browser and origin. Account onboarding offers separate location and notification choices. [Verification and Android build instructions](docs/TASK_004_1_REPORT.md)
