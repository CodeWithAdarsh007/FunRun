# APPLICATION FLOW DOCUMENT

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


User journeys • Navigation and gameplay state flows

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Primary Navigation

| Tab | Purpose | Key screens |
| --- | --- | --- |
| Explore | Explore the game world | Map, territory details, filters, region rankings |
| Go | Record activity | Pre-run checks, active run, pause, finish, result |
| Arena | Manage competition | Incoming attacks, outgoing attacks, defense challenge, history |
| Crew | Compare progress | Locality, city, state, national, clan |
| You | Identity and progression | Stats, achievements, settings, privacy, help |

## 2. First-time User Journey

Splash → intro explaining GPS gameplay and safety → sign up/login → age and terms confirmation → location permission explanation → choose display name/avatar → select home city (optional; not used to reveal exact home location) → map tutorial → first practice run → results and eligibility explanation.

## 3. Returning User Journey

Open app → refresh map and battle notifications → show active shield/territory status → user chooses Explore, Go or Arena → activity / challenge → server validation → ownership and XP result → updated leaderboard.

## 4. Run Recording Flow

User taps Go; app explains required location permission and battery considerations.

Pre-run screen shows GPS readiness, supported region, activity type and safety reminder.

User starts; app records timestamped location samples and displays elapsed time, distance and a simple safe-to-glance status.

Pause/resume is recorded as explicit session events; suspicious gaps are retained for validation.

On finish, show route preview and estimated metrics; user submits activity.

Server validates integrity and territory eligibility; activity becomes Accepted, Pending Review or Rejected.

Only accepted activity can create a claim, attack or defense result.

## 5. Territory Claim Flow

Map → select neutral playable territory → view rules (challenge distance, coverage, cooldown, safety status) → Start Claim Run → complete activity → submit → server validation → claim transaction → ownership event → map refresh and achievement.

## 6. Attack Flow

Map → select owned territory → inspect attack eligibility and shield/cooldown → select Attack → app displays required distance and response rules → complete eligible activity → server validates → battle created → defender notified → battle state visible in Arena.

## 7. Defense Flow

Push/in-app notification → battle detail (attacker, territory, deadline, required defense distance) → user chooses Defend → run in eligible target region under configured route coverage rules → submit → server validation → if valid before deadline, battle becomes Defended and owner remains; if deadline expires first, battle resolution transfers ownership to attacker.

## 8. Race Conditions & Edge Cases

| Scenario | Expected behaviour |
| --- | --- |
| Two players attack simultaneously | Server locks territory/battle row; only one active battle per territory in MVP |
| Defender finishes at deadline | Server timestamp of validated submission determines result; define grace window explicitly |
| GPS/network lost | Session buffers locally; upload later; battle deadline remains server-controlled |
| User pauses for long period | Pause duration excluded from moving time; suspicious session may be reviewed |
| Territory shield active | Attack button disabled with expiry explanation |
| Territory boundary unavailable | Show unavailable state; do not allow claim or attack |
| Activity flagged | Show pending review; do not transfer ownership until resolved |
| User deletes account | Revoke sessions, process deletion/retention obligations and anonymize permitted public records |

## 9. Notifications

Territory under attack

Defense deadline reminders (opt-in and rate-limited)

Territory defended / captured

Shield activated / expired

Clan challenge started / completed

Leaderboard milestone

## 10. Safety and Permission UX

Explain why location is needed before invoking OS permission prompts.

Do not require always-on location for browsing or profile use.

Warn users not to run through private property or unsafe routes.

Avoid showing another player's live location or exact route.

Provide one-tap emergency exit from an activity and incident/report flow.

## 11. Custom dock and interaction flow

Dock order: Explore, Arena, Go, Crew, You. Go is the distinctive central action; it opens challenge/run setup, not an immediate GPS session. Active destination expands into a labeled pill; inactive items use compact accessible icons.

Explore: full-screen map → select irregular polygon → draggable detail sheet → claim/attack intent → Go setup. Back dismisses the sheet before leaving Explore.

Go: permission explanation → GPS readiness → start → 3–2–1 countdown → active run → pause/resume or finish → route summary → submit → validation → result. Hide/simplify dock during recording; provide accessible exit and confirmation.

Arena: incoming/outgoing battles → detail → defense challenge → Go setup; server deadlines remain authoritative. Crew: city rankings first, social/clan later. You: profile, history, settings and privacy.

Capture feedback only after server-confirmed ownership; pending review has neutral progress feedback, rejection shows reason codes. Offline retry must not duplicate submissions.

Demo mode is a visibly marked separate journey with deterministic fixtures and no production writes.
