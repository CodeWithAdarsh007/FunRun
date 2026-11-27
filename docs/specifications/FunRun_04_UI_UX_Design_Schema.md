# UI/UX DESIGN SCHEMA

> Historical v2 specification. [Product direction v3](../PRODUCT_DIRECTION_V3.md) takes precedence. GO records and saves outdoor runs and walks independently of territory, goals, minimum distance, accounts and server validation. Game eligibility rules apply only to optional competition.


Visual direction • Design system • Screen specifications

FunRun | Pan-India GPS fitness strategy game

Version 2.0  |  27 November 2026  |  Pre-development baseline

## 1. Experience Direction

The product should feel like a premium competitive outdoor game—not a conventional fitness dashboard. Visual inspiration can come from strategy-game territory maps and sports tracking apps, but the interface must remain legible outdoors, accessible and low-distraction during a run.

## 2. Visual Design Principles

Map-first: the real map is the main game surface.

Game-like but functional: dramatic ownership colors and battle states, restrained effects and clear information hierarchy.

Outdoor readability: high contrast, large controls, sunlight-friendly surfaces and minimal text during runs.

Safety-first interaction: no complex menus, battles or map browsing while an activity is recording.

Accessible: color is never the only indicator; pair ownership colors with labels, patterns or icons.

## 3. Proposed Design Tokens

| Token | Proposed value | Usage |
| --- | --- | --- |
| Background | #07111F | Main dark surfaces |
| Surface | #0D1B2A | Cards and sheets |
| Primary | #C7FF4A | Primary CTA, player-owned territory |
| Accent | #35E0C8 | Success, verified activity |
| Danger | #FF6B57 | Attack warning / error |
| Neutral territory | #7E8CA0 | Unclaimed region |
| Text primary | #DCE7F3 | Main text |
| Text secondary | #AABBD0 | Metadata |
| Typography | Athletic display / readable sans | Readable UI; gaming display face only for headings |
| Corner radius | 12–18 px | Cards, buttons, sheets |
| Progression | #7A5CFF | XP and selected accents |

## 4. Ownership & Battle Visual Language

| State | Visual treatment | Accessible label |
| --- | --- | --- |
| Neutral | Muted grey fill + thin border | Unclaimed |
| My territory | Volt lime fill/outline | Owned by you |
| Other player | Distinct blue fill + rival label | Owned by another player |
| Clan territory | Clan accent + emblem | Clan controlled |
| Under attack | Coral border; no flashing loop | Under attack |
| Shielded | Shield icon + subtle ring | Protected until [time] |
| Unavailable | Hatched/greyed polygon | Not playable |

## 5. Screen Specifications

| Screen | Main components | Primary action |
| --- | --- | --- |
| Onboarding | Value proposition, location rationale, permissions, profile setup | Continue / grant while using |
| World Map | Search, location recenter, territory polygons, legend, map filters, bottom sheet | Select territory |
| Territory Detail | Name, owner, status, challenge distance, coverage rule, shield/cooldown, history | Claim / Attack / View |
| Run Setup | Activity type, GPS accuracy status, challenge target, safety note | Start run |
| Active Run | Large timer/distance, pause/finish, GPS status, minimal map | Pause / Finish |
| Run Summary | Route preview, distance, time, pace, validation state, territory progress | Submit |
| Battle Detail | Territory, attacker/defender, progress, deadline, rules, history | Attack / Defend |
| Leaderboard | Scope selector, time period, rank, score breakdown | View profile |
| Profile | Avatar, level/XP, stats, badges, privacy settings | Edit / Settings |

## 6. World Map Interaction

Map occupies most of the screen; persistent top search and profile/notification access.

Tap territory to open a bottom sheet rather than navigating away immediately.

Show only nearby or selected-region territory labels at high zoom to avoid clutter.

Provide a legend and filters: Neutral, Mine, Others, Under Attack, Shielded, Unavailable.

Use clustering/generalization at low zoom; load detailed playable boundaries only when zoomed in.

Never show exact live location of other players; map ownership is territory-level, not person tracking.

## 7. Run Mode UX

Use one dominant Start/Pause/Finish control with large touch target.

Keep screen awake only where platform and battery policy allow; show battery guidance.

Provide audio/haptic cues as optional settings.

Do not require looking at map during running; use voice/audio prompts optionally.

Show GPS quality and recording state clearly; avoid claiming perfect GPS accuracy.

## 8. Motion & Game Feedback

Capture: territory fill transition, short sound/haptic and clear success summary.

Attack: battle banner and deadline countdown; avoid aggressive or anxiety-inducing notification loops.

Defense: shield/defense result animation with reduced-motion alternative.

Level-up/XP: short, skippable feedback; never obscure core stats.

Respect OS reduced-motion settings and allow sound/haptics to be disabled.

## 9. Responsive & Accessibility

Design for small Android screens first, then larger phones and iOS.

Support dynamic text scaling, screen readers, high contrast and color-blind-safe state indicators.

Avoid tiny map controls and text over complex map areas.

Use skeleton/loading and offline/error states for map and activity upload.

Localize core strings for English and Hindi initially; structure for additional Indian languages.

## 10. Design Deliverables Before Coding

Low-fidelity wireframes for all P0 screens.

High-fidelity map, territory detail, run and battle screens.

Clickable prototype for claim, attack and defense flows.

Component library and token sheet.

Empty, loading, error, offline, permission-denied and pending-review states.

Usability test with at least 5–8 target runners before finalizing.

## 11. FunRun visual and navigation direction

Use a playful urban athletic identity and original vector iconography. No final logo generation: owner supplies it. Temporary text-only FunRun wordmark.

Map: Strava-inspired route-first clarity, readable streets, restrained polygon fills, strong route contrast, real map attribution, smooth pan/zoom and recenter. Evaluate light and dark cartography; do not copy proprietary styles or assets.

Dock: Explore / Arena / Go / Crew / You. Central Go action is visually distinct. Selected destination expands with spring motion; inactive icons stay compact with accessibility labels. No static five-identical-tab treatment. Hide dock during active run.

Use bold athletic headings, readable interface typography and tabular metrics; choose font after rendering. Keep 4px spacing rhythm, intentional whitespace, moderate radii and few cards.

Avoid generic gradients, glassmorphism, glowing borders, emoji icons, repetitive bento grids, meaningless badges, fake statistics, stock AI imagery and decorative loops. Every visible action works or is explicitly unavailable.

## 12. Motion specification and quality gates

Splash wordmark reveal: ~700 ms; tab transition: ~180 ms; button feedback: ~120 ms; camera selection: ~350 ms; bottom sheet: interruptible spring.

Run countdown: 3–2–1 with optional haptics. During recording, update route and metrics without distracting effects.

Server-confirmed capture: ~800 ms territory fill and emblem reveal; defense: ~600 ms shield; XP count-up: 500–850 ms; rank movement: ~350 ms. These are proposed targets, not rigid timings.

Respect system reduced motion, optional haptics/sound, touch targets, safe areas, contrast and outdoor readability. Target 60 FPS; test rather than claim performance.

Before UI approval inspect rendered screens on small Android and iOS layouts, gestures, empty/loading/offline/error/permission states, typography, navigation, route contrast and all buttons. Custom high-fidelity mockups and exact map style are pending.
