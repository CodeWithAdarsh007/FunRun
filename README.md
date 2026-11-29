# FunRun

**Run Anywhere. Claim Your Ground. Defend What's Yours.**

FunRun records outdoor runs and walks, builds personal fitness analytics from saved activity, and offers optional real-world territory competition. Free recording and local history are available to guests and work without a connection.

## The app

| Destination | What you can do |
| --- | --- |
| Home | See weekly distance, moving time, activity charts, personal insights and recent activity |
| Explore | Browse real Mapbox maps, switch layers, and select nearby territory |
| Arena | Review owned ground, attack attempts, defense deadlines, results and the area leaderboard |
| GO | Start a run or walk with a fresh GPS fix, pause or resume, and save a local activity |
| Crew | Find discoverable athletes, manage friend requests, and view shared summaries |
| You | Review activity history, trends, personal records, badges and territory |

Activities are private by default. Friend sharing publishes an optional statistics-only summary. An exact route can be included separately in the native story image. Opting into territory capture sends measured GPS evidence for server validation and makes the captured territory boundary visible to other players.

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

Apply the database migrations in order to a new Supabase project. Projects already on migration 007 only need [migration 008](database/migrations/202611290008_athletes_and_friends.sql) for extended profiles, friend requests, blocks and shared summaries. Confirm that the existing territory deadline Cron job remains active. Authenticated gameplay uses Supabase RPCs and PostGIS. The Express service is independent of the app’s gameplay path.

## Android and verification

The signed ARM64 standalone artifact is stored locally at `artifacts/final/FunRun.apk` and uses an embedded Hermes bundle. The stable Task 007 fallback is `artifacts/final/FunRun-task007-fallback.apk`. Task 008 passed 30 focused mobile tests, workspace TypeScript, affected lint and disposable PostGIS checks. The [Task 008 report](docs/TASK_008_CONSUMER_UPGRADE_REPORT.md) records browser captures, the hosted migration requirement and pending physical-device verification. Earlier device evidence is in the [Task 007 report](docs/TASK_007_FINAL_REPORT.md).

[Product direction and territory rules](docs/PRODUCT_DIRECTION_V3.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md)
