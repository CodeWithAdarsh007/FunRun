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

- Artifact. [FunRun.apk](../artifacts/final/FunRun.apk) is a 67,750,898 byte ARM64 standalone APK for com.funrun.mobile, version 0.1.0, version code 1.
- Integrity. SHA-256 is 6D37E31957372C778740CF36B470D59D027E4AE5612A6A8435100462AF6EE12A. Android apksigner verified the signature and matched the signer on the previous hotfix. The final APK is debug-signed for internal sideloading and has a non-debuggable release manifest.
- Bundle. The APK contains a Hermes entry bundle, launcher and adaptive icon resources, and the account branding drawables and the SVG splash artwork. Supabase URL, publishable key and the public Mapbox token matched the embedded values without printing them. The Android mapbox_access_token resource also matched. Scans found no recognized privileged Supabase or Mapbox keys in the bundle or resource table.
- Build fix. The initial Android bundle failed to resolve the shared branding PNGs. Metro now watches assets/branding, and the same ARM64 release build completed successfully.
- Fallback. [The previously working hotfix APK](../artifacts/task-004-2/FunRun-arm64-standalone-hotfix.apk) retains its original SHA-256.
- Checks. Workspace TypeScript, Metro config lint, all 29 focused mobile tests across six suites, and the disposable PostGIS SQL assertions passed. Navigation tests emitted React test-renderer act warnings. The 14 Phase A GPS tests are included.

## Physical Android acceptance

The in-place adb install -r succeeded after the phone was unlocked. The existing signed-in profile survived. The first installed build revealed that the runner appeared before the stationary raster logo could decode. The shield, track and wordmark now render as SVG paths derived from the supplied artwork using the existing SVG dependency. The progress animation and real initialization gate remain in place. Mobile TypeScript and focused lint passed after the fix. A targeted ARM64 rebuild produced the APK and integrity hash listed above.

The corrected APK installed in place and cold-launched with zero Metro listeners and zero ADB reverse mappings. FunRun had a live process after launch, and the fresh crash buffer had zero FunRun or Mapbox configuration exceptions.

Native Mapbox rendered real tiles on the corrected APK. Before the splash-only correction, the device also rendered the account shield and wordmark, the Explore territory zoom prompt, and the signed-in Arena with empty territory, challenge and leaderboard sections. This verifies a hosted authenticated read path. No territory was available to select, and gameplay writes, defense expiry and Cron execution were not exercised.

The first build's captured splash frames showed the animated runner. Captures on the corrected build went from system startup to Explore without catching the short splash interval. A complete visual pass of the corrected animation remains open. Full outdoor GPS, screen-off and story-share regression on the final APK also remain open.

The verified Metro packaging fix is committed as b23aac2. The previous hotfix fallback was preserved. The APK uses the same debug signer for in-place installation. A public store submission would need the owner's distribution signing setup.
