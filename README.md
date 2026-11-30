# FunRun

**Run Anywhere. Claim Your Ground. Defend What's Yours.**

FunRun records outdoor runs and walks, builds personal fitness analytics from saved activity, and offers optional real-world territory competition. Free recording and local history are available to guests and work without a connection.

## The app

| Destination | What you can do |
| --- | --- |
| Home | See weekly distance, moving time, activity count and streak, seven days of activity, owned ground and the latest saved activities. New athletes can start through GO. |
| Explore | Browse real Mapbox maps, switch layers, and select nearby territory |
| Arena | Review owned ground, attack attempts, defense deadlines, results and the area leaderboard |
| GO | Start a run or walk with a fresh GPS fix, pause or resume, and save a local activity |
| Crew | Find discoverable athletes, manage friend requests, and view shared summaries |
| You | Review activity history, trends, personal records, badges and territory |

Activities are private by default. Friend sharing publishes an optional statistics-only summary. An exact route can be included separately in the native story image. Opting into territory capture sends measured GPS evidence for server validation and makes the captured territory boundary visible to other players.

The Appearance setting offers Dark, Light and System. Dark remains the default. Tap an authorized profile photo to open the full-size image with pinch and double-tap zoom. Photos use private Supabase Storage. Permanent account deletion is deployed and passed a hosted disposable-account test. General access is switched off pending owner release.

## Run locally

Use Node 24 and npm workspaces.

```powershell
npm ci
npm run web -w @funrun/mobile -- --localhost
npm run typecheck
npm test -w @funrun/mobile
```

Use [the example environment file](apps/mobile/.env.example) to configure the existing Supabase project base URL, publishable key and public Mapbox token. Keep app environment files out of Git. A native development or standalone build is required for native Mapbox, screen-off recording and image export.

The disposable database checks use an optional local test runtime. Installation and verification commands are in the [Task 008 report](docs/TASK_008_CONSUMER_UPGRADE_REPORT.md).

## Hosted setup

Apply the database migrations in order to a new Supabase project. [Migration 009](database/migrations/202611300009_private_avatars.sql) configures private photos. [Migration 010](database/migrations/202611300010_account_deletion.sql) adds leaderboard avatar authorization and account cleanup. Keep the existing `funrun-resolve-defense` Cron job active. The [Task 010 report](docs/TASK_010_ACCOUNT_AND_AVATAR_REPORT.md) records the hosted deletion release status and commands.

## Android and verification

The signed ARM64 standalone APK is stored locally at `artifacts/final/FunRun.apk`. The previous APK is preserved at `artifacts/final/FunRun-task009-fallback.apk`. The Task 010 build passed in-place installation, cold launch without Metro, loading a saved hosted avatar, and closing the viewer on a physical Android phone. Previous verification is recorded in the [Task 009 report](docs/TASK_009_FINAL_POLISH_REPORT.md).

[Product direction and territory rules](docs/PRODUCT_DIRECTION_V3.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md)
