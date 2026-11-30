# Task 009 · Final product polish

## Implementation

- Home has a compact branded header and greeting, a seven-day weekly overview, a measured distance headline, moving time, activity count and streak. An empty account shows real zero values, an empty chart and a Start Run action into GO. Saved activities remove the first-run prompt. The populated dashboard links to scoped activity details and to You → Stats. Your Ground distinguishes a confirmed zero from unavailable hosted data.
- Edit Profile can select a gallery image or invoke the native camera, preview it, and save or remove it once the avatar service is available. The picker allows square framing, and the app decodes, center-crops, resizes and compresses a 512 × 512 JPEG with a 2 MB cap. A failed selection or new upload leaves the previously registered photo in place. Home, You, Edit Profile, athlete search, accepted friends and the feed share the photo component and initials fallback.
- Dark remains the default. Light, Dark and System use one palette provider across the app shell, navigation, shared UI and screen surfaces. The setting is restored from local storage. System follows operating-system changes. Map layer settings remain independent. The splash and exported activity story keep their dark FunRun branding.

## Supabase handoff

The hosted gameplay and social RPCs resolved and denied anonymous execution with HTTP 401/42501. The new avatar RPC returned HTTP 404/PGRST202. Migration 008 is visible on the hosted API. Migration 009 and real hosted photo operations are pending.

1. In the existing project's SQL Editor, run [202611300009_private_avatars.sql](../database/migrations/202611300009_private_avatars.sql) once after migration 008. Keep the existing PostGIS extension, private schemas and defense Cron job.
2. In Storage, confirm the migration created a private bucket named funrun-avatars, with a 2 MB object limit and image/jpeg as its only permitted MIME type. Keep the bucket private. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control) · [Bucket restrictions](https://supabase.com/docs/guides/storage/buckets/fundamentals)
3. With disposable signed-in profiles, upload, replace and remove a photo. Reload the app and verify the photo remains when expected. Check discoverable and accepted-friend visibility, private exposure, blocking and protection against uploading into another user's folder. Check gallery denial and camera permission on native Android. Do not use the owner's private photos for testing.

The mobile app uses existing public configuration. Storage policies scope writes to the authenticated user's folder, allow other viewers to read only the registered photo under the visibility rules, and block removal of a currently registered object. After replacement, obsolete-file cleanup is best effort. A signed URL already issued can remain valid for up to five minutes. The client uses a shorter cache and falls back to initials if the image fails. Friend-request and leaderboard rows retain their existing presentation.

## Account deletion

Account deletion remains unavailable in this build. There is no delete-account button, destructive endpoint, or deployed Edge Function. A future deployment needs server-verifiable reauthentication, a retryable transaction and Storage/auth cleanup, including canceling active challenges before releasing owned territory. The cleanup should be exercised end to end with disposable accounts before exposing the control. Sign Out remains separate and only removes the local session.

## Verification

| Area | Result |
| --- | --- |
| Source | Workspace TypeScript and lint for affected files passed. |
| Mobile regressions | 33 distinct focused tests passed across two runs, covering the running route and persistence, privacy/scoping, fitness analytics, social and territory logic, and navigation/UI. One navigation case timed out during the concurrent build and passed on rerun. |
| Disposable database | The PostGIS gameplay, social and avatar suites passed. Avatar cases included a cross-account write rejection, access by accepted friends, blocked/private visibility, replacement, removal and rejection of a stale update. |
| Browser | Exercised guest and signed-in fixture Home, the seven zero positions, populated weekly stats and route, true zero ownership, Start Run to GO, Stats navigation, and Light persistence and live System changes. Local activities remained visible during a simulated hosted outage, and another account's local record stayed hidden. A real browser file picker processed a repository image. Isolated Storage responses covered upload, restored photo display, replacement, removal and keeping the old photo after an upload failure. No production activity or profile was seeded. |
| Hosted | Gameplay and Task 008 social RPC discovery and anonymous rejection confirmed. Hosted avatar changes, multiplayer writes and Cron execution remain unverified for this build. |
| Physical Android | `adb install -r` succeeded. ADB reported `LaunchState: COLD` with zero reverse mappings. FunRun stayed running, displayed This week, Your ground and the first-run prompt, and produced zero fresh FunRun or Mapbox fatal matches. Native tiles, outdoor tracking, screen-off recording, sharing, photo permissions and Android appearance still need a hands-on check on this APK. |

## Browser captures

Actual application captures at 390 × 844 are stored under `artifacts/task-009`. The signed-in views use isolated fixtures for the profile, saved activity and avatar. [Visual review](../artifacts/task-009/visual-review.jpg)

1. [New Home, Dark](../artifacts/task-009/01-new-home-dark.png) and [signed-in empty Home](../artifacts/task-009/01b-new-profile-dark-fixture.png)
2. [Populated Home, Dark](../artifacts/task-009/02-populated-home-dark-fixture.png)
3. [Home, Light](../artifacts/task-009/03-home-light.png)
4. [Athlete with photo](../artifacts/task-009/04-profile-photo-fixture.png)
5. [Edit Profile](../artifacts/task-009/05-edit-profile-fixture.png)
6. [Appearance settings](../artifacts/task-009/06-appearance-settings.png)
7. [You, Light](../artifacts/task-009/07-you-light.png)
8. [Activity history, Light](../artifacts/task-009/08-history-light.png)
9. [GO, Light](../artifacts/task-009/09-go-light.png)

An account deletion confirmation capture is unavailable because the feature is disabled. Small-screen review was performed at the browser capture size above.

## Android release

- Final APK at `D:\FunRun\artifacts\final\FunRun.apk` (68,008,346 bytes).
- SHA-256 `0d424a9381db024d904b7fdf2168ae51bcef650f6c798bc3a2dc20c7544d2918`.
- Preserved Task 008 fallback at `D:\FunRun\artifacts\final\FunRun-task008-fallback.apk`.
- Signature verified with APK scheme v2 and the same signing certificate as the fallback. The release is ARM64-only and non-debuggable, with package ID `com.funrun.mobile`.
- Verified the embedded Hermes entry bundle, launcher and adaptive icon resources, packaged shield, wordmark, lockup and splash artwork, native Mapbox token resource and all three public configuration values against the ignored `.env`. No recognized privileged Supabase or Mapbox keys were found. The installed release cold-launched with the embedded bundle.

## Local implementation commits

- `df04973` Weekly Home dashboard.
- `43e67fe` Private avatar storage and authorization tests.
- `35495f5` Mobile photo workflow and adaptive appearance.
