# Task 003 running foundation

Branch `task/003-real-running` starts from Task 002 commit `63238f3`. The version 3 direction puts GO, private local activity and history first. Practice retains its separate map, simulated game sessions and results. The API and server authority boundary remain unchanged.

## Implemented

- GO opens an untargeted run or walk setup by default. Distance and duration goals are optional and have no bearing on saving.
- Native Mapbox 10.2 uses the Outdoors style and built-in map attribution, camera, zoom, pan, rotation, recenter and north reset. It starts with an India viewport and focuses on an authorized fix or recorded route. Historical routes fit bounds. Web, missing token and loading failures have their own states. The provider contract accepts reviewed Polygon/MultiPolygon geometry for future integration. No reviewed territory dataset is configured.
- Expo Location requests foreground access only after a location action. Screen-off recording requests background access separately after the user selects it. Native recording stores timestamped fixes with accuracy, altitude, speed and supported mock signals. Accuracy, drift, speed and timestamp checks filter unusable fixes. Pause and long gaps break route segments. Haversine distance, moving/elapsed time, average pace, splits and quality-gated elevation derive from samples. No goal or gameplay eligibility check is used for saving.
- Expo TaskManager receives opt-in screen-off GPS batches. Android generates a location foreground service configuration with an ongoing recording notification. iOS background mode is configured. SQLite WAL transactions persist local drafts and saved activities. Reopening a stopped recording presents a paused draft. Android device backup is disabled. The database uses the app's private sandbox and has no app-managed encryption or upload.
- Separate active recording screen with map/stat views and hidden dock. Finish opens a named save or confirmed discard flow. You opens real local history outside practice. The local route outline works independently of map tiles. A 1080 × 1920 PNG story card can be sent through native sharing. The route is excluded by default. Text sharing excludes coordinates. Transparent PNG, route-only export, cropping and direct Instagram posting remain future work.
- Mobile web preview is centered and limited to 480 pixels. Native layouts use device width.

## Native setup

Create or sign in to a Mapbox account. Open the [Mapbox access tokens console](https://console.mapbox.com/account/access-tokens/) and obtain a public token beginning with `pk.` for your app, with the required map read scopes. Set `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN` in the mobile .env. Public tokens are embedded in the client and must never have secret scopes. The 10.2 native plugin supports optional Android build authentication through `RNMAPBOX_MAPS_DOWNLOAD_TOKEN` when required by the SDK repository. Use a separate secret with Downloads:Read only if requested by the selected native SDK build. Supply it through the Gradle process environment or user Gradle properties. Keep any iOS download credential in the build machine's external credential store if its package manager requests one. Never use EXPO_PUBLIC for build credentials. See [RNMapbox installation](https://rnmapbox.github.io/docs/install).

Install Android Studio, a supported JDK and Android SDK platform and platform-tools. Set ANDROID_HOME to the installed SDK, use an emulator or enable Developer options and USB debugging on your phone, and accept its USB authorization prompt. Check the device before building.

```powershell
Set-Location D:\FunRun
npm ci
Set-Location apps/mobile
if (!(Test-Path .env)) { Copy-Item .env.example .env }
notepad .env
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:Path = "$env:ANDROID_HOME\platform-tools;$env:Path"
adb devices
npx expo run:android --device
# For later sessions with the native app already installed:
npx expo start --dev-client
```

On iPhone, use a signed EAS development build on remote macOS, or run `npx expo run:ios --device` from macOS with Xcode and signing set up. Open the installed client, then connect to Metro. Expo Go lacks this app's native Mapbox and background tracking configuration. Windows supports the Android build and Metro, while iOS compilation requires macOS.

## Verification and screenshots

Android prebuild completed and generated Mapbox's Maven configuration, Android background-location and foreground-service permissions, and disabled Android backup. Expo config introspection and version checks passed, and Expo Doctor passed 20/20. The browser walkthrough ran at 360 × 800, 390 × 844, 430 × 932 and 1366 × 900. It checked the unavailable-map state, free setup, optional goal removal, centered desktop sizing and empty history. See `artifacts/task-003` for screenshots and logs. Native-only permission dialogs, real map tiles, running, paused and saved route screens need device captures. No private routes were used for browser screenshots.

No attached Android device or configured Android SDK was detected. There was no authenticated map render, physical foreground or screen-off recording, native SQLite device test, installed APK/IPA or native image share verification. Recorder tests use synthetic test traces and storage tests substitute an in-memory SQLite interface.

The dependency audit reported 16 entries, six high and ten moderate. The additional direct Expo Sharing entry is a propagated moderate config-plugin advisory. The original Expo/Router/CLI and query parsing findings remain. The compatible fix dry run found zero changes. Resolve these with a compatible SDK/Router upgrade and native regression testing.

## Device checklist and next work

1. Open outdoors, grant precise foreground permission, confirm the geographical map and focus on your GPS position.
2. Start a free run with no target and move. Check route, distance and moving time, then pause and move before resuming. Confirm no pause bridge.
3. Repeat with screen-off enabled. Lock the phone, move, unlock and check the route, then finish and save.
4. Relaunch and confirm history, date, distance and elapsed/moving time. Repeat with interruption, denied permission, location disabled and airplane mode.
5. Inspect the story image in the share sheet with its default route-hidden setting and separately with route opt-in. Verify both native platforms.

Next, verify Android and iPhone recording outdoors, tune drift/moving-time thresholds with consented traces, and assess the snapshot storage cost on longer activities. Then add reviewed pilot overlays and authenticated game evaluation independently of local recording.


## Automated results

Type checking and ESLint passed. The final test run passed 31 mobile tests and six API tests, including the existing game and health coverage. The storage suite exercises draft recovery, short-run saving, cancellation and history through a mocked SQLite interface. Permission tests cover disabled services, permanent denial, approximate permission and separate screen-off consent. The app disables Mapbox event telemetry through the SDK. Native tile requests still use the viewport to request map data.
