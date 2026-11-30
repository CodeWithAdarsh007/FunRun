# Task 010 · Account deletion and profile photos

## Profile photo viewer

Home, You, athlete search and profile results, friends, requests, shared activities and permitted leaderboard entries use the shared avatar viewer. The original stored photo opens in a full-screen dark modal with contain sizing, pinch and double-tap zoom, pan, a Close button and Android Back support. Profiles without an authorized image keep their initials. The photo editor continues to handle changes and removal separately.

The viewer revalidates authorization before opening and retries once with a fresh signed URL after an image load failure. Photos remain in the private `funrun-avatars` bucket. Existing profile visibility and blocking rules still apply. Migration 010 adds an optional opaque athlete reference to each eligible leaderboard result. A pending friend request alone grants no photo access. The app never renders Storage paths or signed URLs as text.

## Account deletion

You → Settings → Account & Security shows Delete Account only when the signed-in user passes the hosted availability check. The warning explains which hosted and device data will be removed and offers statistics export. The user must enter their current password and type `DELETE` before submission.

The Edge Function verifies the bearer token with Supabase Auth and checks the password by immediately signing in to the same verified account. It derives the target from the verified identity and rejects extra fields. Server-only SQL functions accept a short-lived intent and commit the gameplay and social cleanup under the existing gameplay transaction lock. Deleting a profile releases its occupied geometry, removes its rankings and cancels its reservations and live challenges. Other athletes keep their territory, and retained gameplay events drop the deleted athlete's identifiers and activity links. The existing defense Cron job remains unchanged.

The function removes the account's objects through the Storage API, requests hard deletion through Supabase Auth, then checks both services' database records before reporting completion. A random receipt is saved on the device before the irreversible request. The server stores only its digest. The receipt can resume an authorized operation after network loss or after Auth removal, and cannot start deletion. Device cleanup follows confirmed hosted deletion and removes only that account's SQLite or IndexedDB activities, pending submissions and local profile, avatar and inbox state. Guest and other accounts' activities are preserved. Fitness totals and achievements are derived from those scoped activities and hosted gameplay, so separate stores require no deletion.

## Hosted deployment and owner verification

Migration 010 and the `delete-account` function are deployed to the existing FunRun project. The authorized CLI passed a live test using only disposable accounts. The defense Cron job stayed active. New deletion requests were switched off after QA. The owner can release deletion in step 5 without rebuilding the APK. Steps 1–4 record the deployment and disposable test procedure.

1. For another environment, confirm migrations 004–009 are applied. In the SQL Editor, run [202611300010_account_deletion.sql](../database/migrations/202611300010_account_deletion.sql) once, or use the CLI migration command below. Keep the existing PostGIS setup, private schemas, `funrun-avatars` bucket and `funrun-resolve-defense` Cron job. Use the explicit file when earlier migrations were applied through the dashboard.
2. From `D:\FunRun` run the following with the authorized Supabase CLI. Substitute the existing project's reference from its dashboard. The server-only `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are supplied by the Edge environment. The mobile `.env` requires no changes. [Supabase Edge environment variables](https://supabase.com/docs/guides/functions/secrets)

   ```powershell
   npx --yes supabase login
   $projectRef = '<existing-project-reference>'
   npx --yes supabase db query --remote=$projectRef --file database/migrations/202611300010_account_deletion.sql --yes
   npx --yes supabase secrets set FUNRUN_ACCOUNT_DELETION_ENABLED=false --remote=$projectRef --yes
   npx --yes supabase functions deploy delete-account --remote=$projectRef --no-verify-jwt --use-api --yes
   ```

   The [Edge Function source](../supabase/functions/delete-account/index.ts) verifies the user JWT before accepting a new deletion. The gateway flag lets the app resume an already authorized deletion after Auth has removed the user. Resume requires its original high-entropy receipt. [Supabase Edge authentication](https://supabase.com/docs/guides/functions/auth)

3. Create an email/password disposable test account. Restrict the first enablement to its email and leave the owner's account out of this test.

   ```powershell
   $testEmail = '<disposable-account-email>'
   npx --yes supabase secrets set 'FUNRUN_ACCOUNT_DELETION_ENABLED=true' "FUNRUN_ACCOUNT_DELETION_TEST_EMAIL=$testEmail" --remote=$projectRef --yes
   ```

4. Sign in as the disposable athlete. Check cancel, a wrong password and an incorrect confirmation. Seed that athlete's avatar, friend connections, a shared summary and territory/challenge cases through legitimate app flows. Confirm deletion, then verify its absence from Supabase Auth, Profile, Storage, friends, feed and leaderboard. Try signing in again. Validate that a second disposable athlete keeps their territory and other data. Check interruption and retry, local cleanup and return to Welcome. Repeat with a newly created disposable account if multiple runs are needed.
5. After those checks pass, release deletion for all eligible accounts by removing the allowlist. To pause new requests, set `FUNRUN_ACCOUNT_DELETION_ENABLED=false`. Receipts for already approved deletions can still finish.

   ```powershell
   npx --yes supabase secrets unset FUNRUN_ACCOUNT_DELETION_TEST_EMAIL --remote=$projectRef --yes
   npx --yes supabase secrets set FUNRUN_ACCOUNT_DELETION_ENABLED=true --remote=$projectRef --yes
   ```

## Verification

- Workspace TypeScript and lint for affected files passed. All 44 mobile tests passed, including navigation, GPS route fidelity, permissions, local storage, fitness, submission and gameplay regressions.
- Disposable PostGIS tests passed for authorized and blocked leaderboard photos, cancelled and cross-account intents, profile and social cleanup, territory release, pending reservations, attack and defense cancellation, retained opponent history, denial of stale-token uploads, early confirmation rejection, and duplicate completion. The test runtime exercised the deadline reconciliation SQL directly.
- The Deno Edge test passed with mocked Supabase HTTP services. It verified the off switch, unauthorized access, disposable-email gating, wrong password, incorrect confirmation, cross-account input rejection, a Storage interruption and retry after Auth deletion and a failed finalization response.
- The production SQLite deletion statement was exercised in disposable SQLite. It removed the deleted account's explicit owner records and legacy gameplay jobs while preserving guest, other-account, unowned and malformed records.
- Browser testing used the real app with isolated service fixtures. Verified Home, You, incoming requests, friends, search, activity feed and leaderboard avatars, initials fallback, image refresh after an expired URL, Dark/Light/System, pinch and double-tap zoom, and Close. Tested cancel, disabled deletion, bad password and confirmation, pending deletion across reload and network failure, preservation of guest and other-account IndexedDB data, scoped removal and return to Welcome. [Viewer](../artifacts/task-010/01-fullscreen-photo.png) · [Deletion warning](../artifacts/task-010/02-deletion-warning.png) · [Password confirmation](../artifacts/task-010/03-deletion-reauthentication.png)
- Hosted verification passed with the function restricted to one disposable email. Tested cancellation, incorrect password and confirmation, unsigned and disallowed-account requests, cross-account inputs, and direct RPC authorization. Confirmed permanent Auth removal, failed sign-in afterward, avatar and profile removal, friendship and share cleanup, removal from the leaderboard, territory release, cancellation of active defense, attack and a pending reservation, preservation of the peer's owned territories, and idempotent receipt retry. Temporary gameplay fixtures and both disposable accounts were removed. The owner’s account was used only to open its existing photo on the connected device.

## Android standalone APK

- [Final APK](../artifacts/final/FunRun.apk), 68,027,414 bytes. SHA-256 `6c68c96c5424880cdaf5ea4945c58bb0d7c59d5f2f7863735f10fe42a46de632`.
- [Task 009 fallback](../artifacts/final/FunRun-task009-fallback.apk), preserved with its original checksum and signing identity.
- The ARM64 release passed signature, embedded Hermes, package ID, native Mapbox access token resource, launcher resources and public Supabase configuration checks. No recognized privileged credentials were found in the APK.
- ADB installed the APK in place with `adb install -r` and reported a cold launch with zero reverse mappings. Fresh logcat contained zero FunRun or Mapbox fatal matches. The full-size saved hosted photo loaded from You on the connected Android phone, and both Android Back and Close returned to the profile. Pinch and double-tap were exercised in the browser.

## Local commits

- `fdbd335` Full-screen authorized avatar viewer.
- `e387685` Account deletion, scoped device cleanup and verification.
