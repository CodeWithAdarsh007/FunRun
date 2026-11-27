# PRODUCT REQUIREMENTS DOCUMENT

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


PRD • Product vision, scope and gameplay rules

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Executive Summary

FunRun is a standalone mobile multiplayer fitness game in which people use verified outdoor running or walking sessions to claim, attack and defend real-world geographical territories. The product overlays game ownership and competition on a real map of India. It is not an IRLXP mode and will have its own brand, identity, accounts, progression and roadmap.

The core loop is: discover nearby territory → start a GPS activity → complete a valid route challenge → claim or challenge territory → receive XP/rank changes → return to defend, explore and compete.

## 2. Product Vision & Principles

Make movement more motivating through strategic, social and location-based competition.

Use real geographical boundaries rather than hexagonal game tiles.

Reward legitimate effort, consistency, exploration and sportsmanship—not merely raw distance.

Keep gameplay safe: never encourage trespassing, unsafe road crossings, night-time risk-taking or running while looking at the phone.

Build for India-wide availability from the architecture stage, while launching and validating in selected pilot cities.

## 3. Target Users

| Persona | Need | Product value |
| --- | --- | --- |
| Casual runner / walker | A reason to stay consistent | Short quests, nearby neutral zones, progress and friendly competition |
| Competitive runner | Meaningful competition beyond distance | Territory battles, rankings, verified stats |
| Friend group / running club | Shared goals and identity | Clans, group challenges, city competitions |
| New fitness participant | Low-pressure motivation | Beginner-friendly missions and accessible routes |

## 4. Goals & Non-goals

Goals

Deliver a reliable GPS activity tracker and map-based territory game.

Enable users to claim, attack and defend territories under transparent rules.

Provide local, city, state and national rankings.

Create safe, fair and anti-cheat-aware competition.

Support future expansion to more Indian cities without redesigning the data model.

Non-goals for MVP

Not a medical, coaching or calorie-accuracy product.

Not a navigation app or guaranteed-safe route planner.

No real-money wagering, cash prizes or paid territory advantages.

No live player stalking or public display of exact home/work locations.

No automatic ownership of entire administrative neighbourhoods without a defined playable polygon and validation.

## 5. MVP Scope

| Priority | Feature | MVP definition |
| --- | --- | --- |
| P0 | Account & profile | Sign up, age gate, profile, consent, privacy controls |
| P0 | Map & territory layer | Map of supported pilot areas; territory polygons and ownership overlay |
| P0 | GPS activity | Start/pause/resume/finish, route recording, distance, duration, pace, permission handling |
| P0 | Claim rules | Eligible route coverage and distance thresholds; server validates before ownership changes |
| P0 | Attack & defense | Attack challenge, defender notification, response window, outcome and cooldown |
| P0 | Leaderboard | Locality/city pilot ranking; national framework ready, show only eligible regions |
| P0 | Anti-cheat | Mock-location signals, speed/route anomaly checks, duplicate activity and review state |
| P1 | Clans | Create/join clan, clan score and group leaderboard |
| P1 | Seasons & events | Time-bound competition, resettable seasonal score, permanent profile records |
| P2 | Advanced quests | Bounties, special events, exploration missions and cosmetics |

## 6. Core Territory Model

A territory is a server-defined polygon on the real map, associated with a display name and geographic hierarchy (locality, city, state). It is not automatically equivalent to a full municipal ward or neighbourhood. Each territory has a boundary, playable status, capture route/coverage rules, owner, state, cooldown and event history.

Important design decision: A territory's area and its required running distance are different concepts. A 5 km territory does not necessarily have a 5 km perimeter. MVP should use a configured challenge distance and minimum GPS route coverage for each territory, not assume the map boundary perimeter equals the run distance.

## 7. Proposed Gameplay Rules (configurable)

| Rule | Proposed starting value | Notes |
| --- | --- | --- |
| Initial claim | 5 km eligible activity | Illustrative default; territory-specific rules may differ |
| Attack | 10 km eligible activity | User's proposed 2× attack effort; test for fairness and fatigue |
| Defense | 5 km eligible activity | Defender gets a response window after a valid attack |
| Defense window | 24 hours | Starts when attack is validated; use server time |
| New-owner protection | 12–24 hours | Shield blocks a new attack; exact duration to be tested |
| Attack cooldown | Per territory and attacker | Prevents repeated harassment and farming |
| Ownership cap | Not fixed for MVP | Avoid arbitrary cap until playtesting; use diminishing returns if needed |
| Decay | Off by default in MVP | Test later; inactivity decay can unfairly punish illness, travel or accessibility needs |

## 8. Claim / Attack / Defense State Machine

| State | Meaning | Allowed transition |
| --- | --- | --- |
| Neutral | No owner | Claimed after valid claim activity |
| Owned | Current player owns territory | Attack can be initiated if eligible |
| Under attack | Valid attacker completed required challenge | Defender can defend; timer can expire |
| Defended | Defender completed valid defense | Return to Owned; attacker cooldown applies |
| Captured | Defender window expired without successful defense | Ownership transfers to attacker |
| Shielded | Temporary protection active | Attack disabled until expiry |

## 9. User Stories & Acceptance Criteria

As a runner, I can see supported territories and their status before starting an activity.

As a player, I can record a run and see distance, duration and route after finishing.

As a player, I can submit an eligible activity for a claim or attack; the server—not the phone—decides whether it qualifies.

As a territory owner, I receive an alert when an attack is confirmed and can view the defense deadline.

As a defender, I can complete the defined defense challenge and retain ownership if validated before the deadline.

As a player, I can see why an activity was rejected or flagged and request a review where appropriate.

As a user, I can hide my profile from public discovery and control location sharing.

## 10. Success Metrics

| Metric | Definition |
| --- | --- |
| Activation | New users who complete onboarding and first valid activity |
| Weekly active runners | Users completing at least one valid activity in a week |
| Run completion rate | Started sessions that finish and pass validation |
| Territory engagement | Claims, attacks and defenses per active player |
| Fair-play rate | Flagged/rejected sessions and confirmed abuse rate |
| Retention | D1, D7 and D30 returning users |
| Safety signals | Reported unsafe routes, incidents and privacy complaints |

## 11. Risks & Open Decisions

Territory boundary data and legal/licensing terms for map and boundary datasets must be confirmed.

GPS accuracy varies by phone, urban canyon, weather and network; do not reject solely on one noisy sample.

Long attack distances may favour high-volume runners; validate with user research and playtests.

Location data is sensitive. Minimize collection, restrict access, set retention limits and provide deletion controls.

Define age eligibility, consent, community moderation and incident reporting before public launch.

Final distance thresholds, territory size, defense timer, shields and scoring remain tunable until pilot results.

## 12. FunRun v2 product decisions

FunRun is the working brand; final logo is owner-designed. Use a temporary text wordmark. Commercial name clearance remains pending.

Audience emphasis: Gen-Z runners and walkers; playful urban sports identity, not a conventional fitness dashboard.

Competition submission: 30 November 2026. Preserve full P0 product scope as the target, but prioritize a real map, authenticated activity, server validation and neutral claim for the submission. Battles and basic city ranking follow if the core loop passes.

Navigation: Explore, Arena, Go (central action), Crew (rankings initially), You. Crew social and clan features remain P1.

Pilot city and safe playable polygon dataset require confirmation. Mumbai is a proposed pilot, not a verified dataset. Coverage threshold, shields and cooldowns remain configurable.

Any demo mode must be isolated, labeled and unable to change real ownership. No fabricated production metrics.
