# Task 011 · Arena, inbox and final experience

## Mobile experience

- The Home avatar selects You through the tab navigator. The saved photo on You still opens the full-screen viewer, and Edit Profile retains photo upload, replacement and removal.
- Notifications has an accessible 48-point refresh icon and native pull-to-refresh. The icon rotates during the request when motion is enabled. Refreshes reuse the social and territory fetches, deduplicate concurrent requests and keep existing messages visible during loading and failures.
- Arena opens on Challenges. Territories retains active battles, editing and conquest history. Rankings retains the verified territory leaderboard. An active-defense banner opens Territories from any Arena section. Existing navigation still has six destinations.
- Seven community challenges are available. They include Weekly 10K, Weekend Warrior, Monthly 50K, Century Club, Consistency Club, Ground Hunter and Guardian. Users can browse the catalog, join an open period, see progress and deadlines, dismiss the completion celebration and find badges in Achievements. Saved challenge information remains visible during a service outage.

## Challenge rules and Supabase

Weekly periods run Monday through Sunday UTC, weekend periods Saturday through Sunday UTC and monthly periods use the UTC calendar month. The app displays local dates and the end time. The deadline is exclusive. The server computes current periods on request, so rollover needs no new schedule. A focused challenge view refreshes the catalog each minute and on returning to the foreground.

Participation is private and keyed by authenticated account, definition and period. Activities count when completed after joining and before the deadline. The app recomputes distance from accepted GPS points in saved, account-owned runs or walks. It excludes GPS gaps, rejected fixes and simulated activities, deduplicates IDs, and uses distinct UTC completion dates for Consistency Club. These personal results and badges are device-local. Ground Hunter and Guardian advance only from verified server `claimed` and `defended` events while the participation is active. Existing conquest locking and admission rules remain in place. Challenge joins and territory progress persist on the server, and historical badges stay associated with their original period.

[Migration 011](../database/migrations/202611300011_community_challenges.sql) was applied to the existing project after 010. It adds a private schema and catalog, RLS-protected participation with authenticated joins, and a listener for server-accepted territory events. Account deletion removes participation through the profile foreign key. Device cleanup removes scoped challenge caches and badge receipts. The deployment required no new privileged mobile configuration.

For another environment, apply migrations 004–010 first, then execute 011 once in the existing Supabase SQL Editor or run this exact CLI command. The existing FunRun project already has 011 installed.

```powershell
$projectRef = '<existing-project-reference>'
npx --yes supabase db query --remote=$projectRef --file database/migrations/202611300011_community_challenges.sql --yes
```

## Permanent account deletion

General deletion is enabled for eligible email/password accounts in the existing deployment. The release removed the disposable-email allowlist and enabled `FUNRUN_ACCOUNT_DELETION_ENABLED` using the established commands. An ordinary authenticated disposable account received `available`. An unsigned request received `401 unauthorized`. These were availability checks. The live destructive test and retry verification remain recorded in the [Task 010 report](TASK_010_ACCOUNT_AND_AVATAR_REPORT.md).

```powershell
npx --yes supabase secrets unset FUNRUN_ACCOUNT_DELETION_TEST_EMAIL --remote=$projectRef --yes
npx --yes supabase secrets set FUNRUN_ACCOUNT_DELETION_ENABLED=true --remote=$projectRef --yes
```

You → Settings → Account & Security → Delete Account still requires recent password verification and typed `DELETE`. The deactivation command, if needed, sets `FUNRUN_ACCOUNT_DELETION_ENABLED=false` through the same CLI command. Existing approved receipts can still resume.

## Verification

- Workspace TypeScript, affected-file lint and 47 mobile tests passed. The disposable PostGIS suite checked UTC week, weekend and leap-year boundaries, repeat and expired joins, isolation, verified capture and defense events, stable completion and account-deletion cascades.
- Hosted acceptance passed for seven catalog records, anonymous join denial, authenticated join and repeat safety, expired-period rejection, isolation between two disposable accounts and verified event completion in a rolled-back transaction. The fixtures were removed and the defense Cron job remains active. The same check verified nondestructive access to deletion for an ordinary account.
- Browser tests exercised Home → You and the photo viewer, inbox loading animation and concurrent request prevention, retained notices on failure, Arena sections and defense alert, joining, measured completion with scoped saved activity fixtures, no duplicate celebration, Achievements and offline viewing. Verified Light and System appearance and that reduced motion suppresses inbox rotation. Opened and cancelled account-deletion confirmation. [Inbox](../artifacts/task-011/01-inbox.png) · [Arena](../artifacts/task-011/02-arena-challenges.png) · [Completion](../artifacts/task-011/03-completion.png) · [Arena in Light](../artifacts/task-011/04-arena-light.png)

## Android standalone release

- [Task 011 APK](../artifacts/final/FunRun.apk) at `D:\FunRun\artifacts\final\FunRun.apk`, 68,045,674 bytes. SHA-256 `54ae1614a691cb8436d6a3495126562913081c587ae811092306b17c078d9bc2`. The [Task 010 fallback](../artifacts/final/FunRun-task010-fallback.apk) retained its original checksum.
- The ARM64-only release passed signature, embedded Hermes, launcher, package ID, native Mapbox token resource and public environment checks. It uses the same signing certificate as Task 010.
- `adb install -r` succeeded with the existing app data. The physical phone reported a cold launch with zero ADB reverse mappings. Fresh logcat contained zero FunRun or Mapbox fatal matches.
- On the phone, Home selected You without opening a modal. Its profile photo then opened the viewer. The inbox refresh control was present and tapped. Arena showed the live Weekly 10K and Join action, and both Territories and Rankings opened. The signed-in Settings screen showed Delete Account, and its warning and password and confirmation fields opened. The confirmation was exited without submission.
- No new outdoor GPS or screen-off field run was performed for this release. Personal challenge completion and badge persistence were exercised with isolated saved-activity fixtures. Authenticated join and verified territory completion were exercised against the hosted project using disposable accounts.

## Local implementation commit

- `f78f117` Profile navigation, inbox refresh and community challenges.
