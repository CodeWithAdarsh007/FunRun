# Task 007 · Final integration and standalone Android APK

## Hosted services

The existing mobile .env remained in place, ignored and untracked. Its Supabase URL is an HTTPS project base URL with no /rest/v1 suffix. The configured Supabase key and Mapbox token are public client credentials. Both Expo environment-disabling flags were unset for Android prebuild and release bundling.

| Probe | Result |
| --- | --- |
| Supabase Auth settings | HTTP 200 |
| Mapbox Outdoors style | HTTP 200 |
| Anonymous profile read | HTTP 401, SQLSTATE 42501 |
| All six gameplay RPCs | HTTP 401, SQLSTATE 42501, permission denied for the function |

The deployed gateway resolved funrun_territories, funrun_game_home, funrun_configure, funrun_begin_challenge, funrun_cancel_attack, and funrun_submit. Anonymous calls could not execute them. The owner confirmed migrations 004–007 and the active, every-minute Cron job ID 1. These probes used the public key and did not sign in, mutate gameplay, or observe a Cron execution. Signed-in multiplayer acceptance remains open.

## Build and regression scope

Task 007 integrates the existing authentication, GPS route filtering and pause boundaries, screen-off recording, dynamic territories, attack and defense, leaderboard, launcher branding, animated splash, and story-card sharing. The standalone uses hosted Supabase and Mapbox. Normal activity storage is local.

Android-only prebuild reused the existing native project. The Mapbox plugin generated the native public token string resource, and the native view still awaits setAccessToken before configuring telemetry or mounting the map. The Gradle command used cached Gradle 9.0.0, the repository toolchain init script, and the previously working loopback Maven dependency relay. The relay was build-time infrastructure.

Workspace TypeScript, focused mobile tests, and local PostGIS regression results are recorded below. Local spatial tests execute the actual SQL migrations and exercise claims, overlap, single-activity scoring, defense and expiry. They do not exercise hosted authentication or Cron.

## APK and test evidence

- Artifact. [FunRun.apk](../artifacts/final/FunRun.apk) is a 67,747,110 byte ARM64 standalone APK for com.funrun.mobile, version 0.1.0, version code 1.
- Integrity. SHA-256 is 805B5A4B0F70C00564A294936AA12E1DAF0D6A97F14791B70181F05DFFFC6AED. Android apksigner verified the signature and matched the signer on the previous hotfix. The final APK is debug-signed for internal sideloading and has a non-debuggable release manifest.
- Bundle. The APK contains a Hermes entry bundle, launcher and adaptive icon resources, and all four runtime branding drawables. Supabase URL, publishable key and the public Mapbox token matched the embedded values without printing them. The Android mapbox_access_token resource also matched. Scans found no recognized privileged Supabase or Mapbox keys in the bundle or resource table.
- Build fix. The initial Android bundle failed to resolve the shared branding PNGs. Metro now watches assets/branding, and the same ARM64 release build completed successfully.
- Fallback. [The previously working hotfix APK](../artifacts/task-004-2/FunRun-arm64-standalone-hotfix.apk) retains its original SHA-256.
- Checks. Workspace TypeScript, Metro config lint, all 29 focused mobile tests across six suites, and the disposable PostGIS SQL assertions passed. Navigation tests emitted React test-renderer act warnings. The 14 Phase A GPS tests are included.

## Physical Android acceptance

ADB detected an authorized phone. The in-place adb install -r attempt reached Android's package verifier while the screen was locked and returned INSTALL_FAILED_VERIFICATION_FAILURE. The phone remained locked on the follow-up check. The attempted update did not replace the previous installation. The final APK has the same signer as the prior hotfix and remains available at artifacts/final/FunRun.apk.

To complete device acceptance, unlock the phone and approve the USB installation prompt. Then run the following from the repository root:

```powershell
$adb = 'C:/Users/LENOVO/AppData/Local/Android/Sdk/platform-tools/adb.exe'
& $adb install -r artifacts/final/FunRun.apk
& $adb shell am force-stop com.funrun.mobile
& $adb shell am start -W -n com.funrun.mobile/.MainActivity
```

Confirm cold startup with no Metro or ADB reverse tunnel. Check the fresh crash buffer and confirm the runner splash, branded screens, native Mapbox tiles and Arena on the installed build. For signed-in acceptance, use two owner-controlled test profiles to exercise capture, attack, defense and scheduled transfer. Also verify the Phase A outdoor loop under screen-on, screen-off and pause/resume conditions and check story-image sharing with its route opt-in. No new APK build is needed to retry the installation.

The Metro packaging fix is committed as b23aac2.
