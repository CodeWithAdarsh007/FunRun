# Task 004.2 submission fixes

## Running and discard

The original handler called React Native Alert.alert. React Native Web's Alert export implements alert as an empty method, so clicking the button never reached a confirmation or its delete callback in Chrome. FunRun now renders a cross-platform modal with Keep activity and Discard activity. Keep closes only the modal. Confirm stops the browser watcher or native location service, deletes only the matching draft through IndexedDB or SQLite, exits to GO, and unmounts the recording poll. GPS callbacks check both draft identity and recording state before writing, so a deleted draft cannot be recreated by an in-flight fix.

GO requests an initial fix within 40 m before a new recording, shows measured accuracy when available, and explains poor signal. The recording layout puts GPS status and map toggle at the top, large distance and elapsed time in the middle, and an accessible circular pause/resume control with Finish and Discard at the bottom. Unavailable or non-finite duration and pace values render as ASCII double hyphen. Guest recording remains local and independent of hosted services.

## Startup and Supabase

Tabs wait for session and local onboarding restoration. A first visit leads to Welcome with Create account, Sign in and Continue as guest. Guest access is persisted only after an explicit choice. Returning authenticated accounts with completed onboarding open Explore. An incomplete account opens profile setup or resumes permissions after its existing profile is loaded. Successful first profile save leads to a foreground location explanation, then optional notification permission. Notification preference is recorded per user on that device.

The app preserves the configured environment and hosted profile schema. It uses Supabase password sign-in, signup, confirmation resend and the optional OTP code, with email link confirmation followed by sign-in supported when the template sends a link. Email and password inputs have basic validation and password visibility. The profile row uses the authenticated ID. Auth settings and Mapbox style returned HTTP 200, invalid credentials returned HTTP 400, and anonymous profile access returned HTTP 401. These live probes verify reachability and anonymous denial. A hosted successful signup still requires a real inbox, and no successful hosted profile write was observed in these probes.

## Owner verification

From Windows PowerShell run:

```powershell
Set-Location D:\FunRun
npm run web -w @funrun/mobile -- --localhost --port 8084
```

Open localhost:8084 in a fresh browser profile or private window. Choose Create account, enter an inbox you control, then confirm the email link and return to Sign in. If the email includes a code, enter it in the confirmation screen. Save a display name, choose location and notification preferences, and verify the row in Supabase Table Editor under public.profiles. Reload Explore and verify the session remains signed in. Never share a password or code.

Native permission, GPS and real Mapbox runtime checks require a connected ARM64 Android phone. A development APK uses Metro, started from apps/mobile with npx expo start --dev-client. A standalone internal demo APK includes the app bundle and is debug-signed for internal sideloading. It is not a Play Store release.


## Verification evidence

Typecheck, lint, API build, 32 mobile tests, six API tests, Expo dependency compatibility and Expo Doctor (20/20) passed. Chrome rendered live Mapbox tiles with injected GPS. The walkthrough covered auto-centering, Check GPS, Start Run, pause and resume, saving and restoring history, and discarding active, paused, unsaved summary and recovered drafts. Keep preserved the active session, and delayed fixes did not recreate discarded drafts. The two account walkthroughs used simulated responses and exercised both grant and skip paths. The fourteen browser captures are in the local artifacts/task-004-2 directory. The npm audit reports six high and ten moderate advisories, which remain open for release review.

## Android artifacts and local handoff

Gradle assembled the ARM64 development and standalone APKs successfully. Both signatures verified and both packages identify as com.funrun.mobile for arm64-v8a. Only the standalone APK contains assets/index.android.bundle. The development APK requires Metro. The standalone APK is debug-signed for internal installation. ADB returned an empty device list, so installation, startup, the native map, permissions and device GPS remain unverified.

To install and launch the standalone build on a connected, authorized ARM64 device:

```powershell
Set-Location D:\FunRun
$adb = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
& $adb devices
& $adb install -r .\artifacts\task-004-2\FunRun-arm64-standalone.apk
& $adb shell am start -n com.funrun.mobile/.MainActivity
```

To use the development build, install FunRun-arm64-dev.apk with the same adb command, then start its Metro server:

```powershell
Set-Location D:\FunRun\apps\mobile
npx expo start --dev-client
```

Run git log -1 --format=%H -- docs/TASK_004_2_REPORT.md from the repository root to find the local handoff commit.
