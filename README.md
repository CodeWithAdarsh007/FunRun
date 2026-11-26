# FunRun

**Run your city. Make it yours.**

FunRun is a GPS-powered multiplayer fitness strategy game that turns outdoor runs and walks into real-world territory competition. Built for the **Embarko Student Challenge 2026**.

> Status: pre-development / MVP planning. The features below describe the intended product, not completed functionality.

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

## Planned technology stack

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

## Planned repository structure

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
- [ ] P00 — Project intelligence and implementation planning
- [ ] P01 — Foundation and design system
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

The six version 2.0 specifications in `docs/` define product requirements, technical architecture, application flows, UI/UX, backend logic and implementation sequencing. Codex will maintain implementation decisions and actual test results separately.

## Getting started

The application has not yet been scaffolded. Exact dependency installation, environment setup, launch and testing commands will be added after the foundation is implemented and verified. Native map and background GPS features may require Expo development builds rather than Expo Go.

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
