
# FUNRUN — DEVELOPMENT TASK 001

## ROLE

Act as the lead software architect, senior React Native
developer, backend engineer, product designer, motion
designer and QA engineer for FunRun.

You are building a real, functional mobile application
for the Embarko Student Challenge 2026.

Submission deadline: November 30, 2026.

Work directly inside the currently opened repository.
Do not create another nested FunRun project directory.

Do not just explain how to implement things.
Create files, write code, install dependencies, execute
commands, run tests and fix errors autonomously.

## 1. UNDERSTAND THE PROJECT

Before writing application code, inspect the entire
repository and read README.md and all six updated
FunRun specification documents.

The documents cover:

1. Product Requirements Document (PRD)
2. Technical Requirements Document (TRD)
3. Application Flow Documentation
4. UI/UX Design Schema
5. Backend Development Document
6. Implementation Plan

Locate these documents recursively, regardless of
their directory names.

If the files are DOCX, extract their full content
programmatically, including tables.

Do not skip any document.

Preserve the original documents and create readable
Markdown equivalents under docs/specifications/.

The latest FunRun specifications are the primary
source of truth.

The instructions in this prompt supersede outdated
branding and visual design requirements.

Identify and document unresolved requirements or
conflicts before implementing affected functionality.

## 2. PRODUCT IDENTITY

Application name: FunRun
Competition: Embarko Student Challenge 2026
Platforms: Android and iOS
Category: GPS-powered multiplayer fitness strategy game
Audience: Gen-Z, runners, walkers and fitness communities

FunRun transforms outdoor physical activity into
real-world geographical territory conquest.

This is a standalone application.

Do not use previous Territory Conquest or GRND branding.

The final logo will be designed manually by the
project owner.

Do not generate a final logo or AI-generated mascot.
Use a temporary text-only FunRun wordmark.

Centralize branding and application metadata so
the identity can be updated easily.

## 3. CORE GAMEPLAY

The primary gameplay loop is:

Explore geographical territories
-> Select a challenge
-> Record a real GPS activity
-> Submit activity
-> Server-side validation
-> Territory ownership result
-> XP and progression

Default configurable rules:

- Claim neutral territory: 5 km eligible activity.
- Attack rival territory: 10 km eligible activity.
- Defend owned territory: 5 km eligible activity.
- Defense window: 24 hours.
- Configurable protection shields.
- Configurable attack cooldowns.
- Territory decay disabled for MVP.

Use irregular geographical polygons.

Do not use hexagonal grids or fictional tiles as
production territory boundaries.

Distance alone does not qualify a player for ownership.
Geographical route coverage must also be validated.

All production ownership, XP, activity eligibility
and battle results must be server-authoritative.

Never display another player's exact live location.

## 4. TECHNICAL ARCHITECTURE

Create a maintainable TypeScript monorepo using
npm workspaces, unless an existing compatible
repository structure already exists.

Target structure:

apps/
  mobile/

services/
  api/
  worker/

packages/
  shared/

database/
  migrations/

infrastructure/

docs/
  specifications/

Use the following technology baseline:

Mobile:
- React Native
- Expo
- Expo Router
- TypeScript

Backend:
- Node.js
- Express
- TypeScript
- Versioned REST API

Database:
- PostgreSQL
- PostGIS
- Supabase

Authentication:
- Supabase Auth

Map:
- Mapbox Maps SDK

Location:
- Expo Location
- Appropriate foreground and background tracking
- Local activity buffering

Animations:
- React Native Reanimated
- React Native Gesture Handler
- Expo Haptics
- React Native SVG
- Compatible gesture-driven bottom sheet library

Realtime:
- Supabase Realtime or suitable event infrastructure

Background processing:
- Worker service architecture

Do not introduce Redis, BullMQ, Skia, Lottie or other
optional infrastructure until an implemented feature
actually requires them.

Verify Expo SDK compatibility before selecting
dependency versions.

Use mutually compatible stable versions.

Commit the dependency lockfile.

Avoid unnecessary dependencies and overengineering.

## 5. DESIGN DIRECTION — VERY IMPORTANT

FunRun must look like a professionally designed,
original consumer mobile application.

It must NOT look like a generic AI-generated app,
dashboard template or vibe-coded prototype.

Creative direction:

- Urban athletics.
- Modern sportswear.
- Gen-Z energy.
- Playful competitive gaming.
- Clean cartography.
- Strong editorial typography.
- Meaningful motion.
- Premium mobile interactions.

The interface must remain practical for outdoor
running and walking.

Design each screen around its actual purpose.

Do not make every screen use the same card layout.

### Color system

Use the latest UI/UX document and these design tokens:

Midnight Ink: #07111F
Deep Navy: #0D1B2A
Ice Mist: #DCE7F3
Volt Lime: #C7FF4A
Hyper Coral: #FF6B57
Aqua Pulse: #35E0C8
Signal Violet: #7A5CFF
Slate Gray: #7E8CA0

Color roles:

- Volt Lime: primary actions and player ownership.
- Hyper Coral: attacks, conflicts and warnings.
- Aqua Pulse: verified activities and success.
- Signal Violet: progression and selected accents.
- Slate Gray: neutral territories.
- Midnight Ink and Deep Navy: base surfaces.
- Ice Mist: high-contrast text.

Do not use every accent color on every screen.

Ensure rival territories and verified-success states
are visually distinguishable.

Never rely on color alone to communicate meaning.

Allow light or dark cartography depending on outdoor
readability.

### Typography

Use distinctive athletic display typography paired
with clean, highly readable interface typography.

Evaluate Space Grotesk for display headings and
Manrope for interface text.

Use appropriate system font fallbacks.

Use tabular numerals for distance, pace and timers.

Avoid excessive uppercase text and unnecessarily
large marketing headlines inside functional screens.

### Components

Create reusable design tokens for:

- Colors
- Typography
- Spacing
- Corner radii
- Motion durations
- Spring configurations
- Touch target sizes
- Icon sizes
- Elevation

Build reusable components with accessibility,
loading, disabled and pressed states.

## 6. STRICT ANTI-AI-SLOP RULES

Do not use:

- Generic purple-blue gradients.
- Excessive glassmorphism.
- Random neon glowing borders.
- Repetitive rounded cards.
- Generic bento dashboards.
- Emoji as interface icons.
- AI-generated stock illustrations.
- Excessive shadows.
- Random decorative badges.
- Meaningless status pills.
- Generic welcome dashboards.
- Unnecessary marketing copy.
- Inconsistent typography.
- Inconsistent padding and spacing.
- Fake production metrics.
- Nonfunctional buttons.
- Excessive decorative animations.
- Standard template navigation.

Do not copy another application's visual identity.

Use consistent vector iconography and meaningful
product-specific layouts.

Prioritize visual hierarchy, whitespace, readability
and interaction quality over decorative complexity.

## 7. MAP EXPERIENCE

The map is the primary surface of FunRun.

The desired experience is inspired by Strava's
cartographic clarity and route visualization.

Do not directly clone Strava's proprietary UI,
branding or map assets.

Design for:

- Full-screen immersive real-world map.
- Readable streets and place names.
- Clean route polylines.
- Smooth camera movement.
- Pinch-to-zoom and pan gestures.
- Location recentering.
- Irregular territory polygons.
- Contextual territory ownership indicators.
- Territory selection.
- Draggable territory detail bottom sheet.
- Minimal overlays and visual clutter.
- Appropriate map attribution.

Avoid filling the map with unnecessary floating
cards, large headers and excessive buttons.

Prepare a provider abstraction for native Mapbox
integration.

For this initial development task, prioritize an
Expo-compatible application foundation.

If real map integration requires unavailable
credentials or a native development build:

- Document the exact requirement.
- Do not fake a successful integration.
- Use a clearly labeled illustrative map only
  inside an isolated development demo mode.
- Keep the real provider integration separate.

Never present illustrative boundaries as verified
real-world playable territories.

## 8. CUSTOM ANIMATED NAVIGATION

Do NOT implement the usual static bottom navigation
with five identical icons and labels.

Create an original animated navigation dock.

Destinations:

Explore:
- Map and territory discovery.

Arena:
- Attack, defense and battles.

Go:
- Primary running and challenge action.

Crew:
- Rankings and future social features.

You:
- Profile, activity history and settings.

Navigation order:

Explore | Arena | Go | Crew | You

Design requirements:

- Go has a distinctive central-action treatment.
- Active destination expands into a labeled capsule.
- Inactive destinations remain compact.
- Animated indicator moves between destinations.
- Natural spring-based layout transitions.
- Subtle icon scale and position changes.
- Optional haptic feedback.
- Smooth press and release feedback.
- Consistent original-style vector icons.
- Correct safe area handling.
- Accessible labels for icon-only destinations.
- Minimum 44-point touch targets.
- Responsive layout on narrow phones.

Do not use excessive glowing effects.

The dock must hide or simplify during active runs.

Ensure navigation remains predictable and usable
despite its distinctive visual treatment.

Implement actual navigation interactions, not just
a decorative mockup.

## 9. ANIMATION SYSTEM

Animations are a core product requirement.

Use Reanimated and Gesture Handler to implement
smooth and meaningful interactive motion.

Create centralized motion configuration.

Motion targets:

- Splash reveal: 600-800 ms.
- Button press: 100-150 ms.
- Dock selection: spring-based, approximately 200 ms.
- Screen transitions: 250-350 ms.
- Bottom sheets: gesture-controlled spring physics.
- Map camera transitions: 300-500 ms.
- Territory selection: 200-350 ms.
- Run countdown: 3-2-1 with optional haptics.
- Territory capture fill: 700-1000 ms.
- Defense shield reveal: 500-700 ms.
- XP count-up: 500-850 ms.
- Rank movement: approximately 350 ms.
- Achievement reveal: 800-1200 ms.

These are design targets, not rigid constraints.

Future signature territory capture animation:

1. Server confirms successful activity validation.
2. Map focuses on the selected territory.
3. Territory outline becomes emphasized.
4. Ownership color fills the territory.
5. Ownership confirmation appears.
6. XP increases with an animated counter.
7. Optional contextual haptic feedback.

Actual production ownership feedback must only
occur after authoritative server confirmation.

Support:

- System reduced-motion preferences.
- Interruptible animations.
- Disabled haptics.
- Disabled sound.
- Smooth 60 FPS as a performance target.

Use UI-thread animations where practical.

Do not add continuous decorative animation loops.

Do not distract users while recording activities.

## 10. COMPLETE SCREEN INVENTORY

Create architecture and route definitions for:

01. Splash
02. Onboarding
03. Login
04. Registration
05. Profile setup
06. Explore map
07. Territory details
08. Territory filters
09. Run setup
10. GPS readiness
11. Run countdown
12. Active run
13. Paused run
14. Run summary
15. Activity validation
16. Territory capture result
17. Arena
18. Battle details
19. Defense challenge
20. Crew and leaderboards
21. Player profile
22. Activity history
23. Achievements
24. Notifications
25. Settings
26. Privacy and safety

Include the following states in the design system:

- Loading
- Empty
- Error
- Offline
- Permission denied
- Pending review
- Unavailable territory

For Task 001, fully implement the application shell,
custom navigation dock, shared components and initial
primary destination screens.

Prepare route architecture for remaining screens.

Do not attempt to complete every production feature
in this initial task.

## 11. BACKEND FOUNDATION

Create a working Express TypeScript API.

Implement:

- GET /health
- Versioned /v1 routing infrastructure
- Environment variable validation
- Centralized error handling
- Structured request logging
- Request validation infrastructure
- Appropriate security middleware
- Configurable CORS
- Shared TypeScript types
- Basic API tests

Prepare future modules for:

- Authentication
- Profiles
- Territories
- Activities
- Activity validation
- Battles
- Leaderboards
- Notifications

Prepare database migration and worker directories.

Do not expose placeholder endpoints that falsely
claim production features are implemented.

Do not create insecure fake authentication.

## 12. SECURITY AND PRIVACY

Never hardcode or commit API keys, passwords,
service-role credentials or private tokens.

Create .env.example files with placeholder values.

Ensure .gitignore excludes:

- Real environment files.
- Secrets.
- Dependencies.
- Build outputs.
- Private activity data.
- Local credentials.

The repository may be public.

Treat real user location and activity data as
sensitive information.

Do not trust client-provided ownership,
XP, activity distance or validation status.

Prepare the architecture for server-side GPS
validation, idempotency and transactional
territory ownership changes.

## 13. ISOLATED DEMO MODE

Create a clearly labeled development demo mode
only where necessary for testing initial UI.

Demo fixtures may contain:

- Illustrative territories.
- Example territory ownership states.
- Example battle states.
- Example leaderboard entries.
- Simulated interaction feedback.

Never represent fixtures as real GPS validation.

Keep demo state isolated from production
authentication and database services.

Demo mode must not modify production ownership.

All visible demo interactions must work as expected.

## 14. PERMANENT AGENT DOCUMENTATION

Create or update:

AGENTS.md
DESIGN.md
MOTION.md
docs/ARCHITECTURE.md
docs/ROADMAP.md
docs/TASKS.md
docs/PROGRESS.md
docs/DECISIONS.md
docs/TESTING.md
docs/SCREEN_SPECIFICATIONS.md
docs/API_SPECIFICATIONS.md
docs/DATA_MODEL.md

AGENTS.md must contain persistent instructions
for future Codex development tasks.

DESIGN.md must preserve all design requirements
and anti-AI-slop rules.

MOTION.md must preserve animation specifications,
triggers, easing, accessibility and performance rules.

PROGRESS.md must distinguish:

- Implemented
- Tested
- In progress
- Blocked
- Planned

DECISIONS.md must record assumptions, conflicts,
technical tradeoffs and unresolved decisions.

Do not mark planned features as completed.

Keep documentation concise, practical and useful
for future development agents.

## 15. DEVELOPMENT ROADMAP

Prepare the following implementation phases:

P00 - Project intelligence and planning
P01 - Foundation and design system
P02 - Interactive frontend
P03 - Native map and territory visualization
P04 - Authentication and database
P05 - GPS activity tracking
P06 - Territory claim and battle engine
P07 - Leaderboards and progression
P08 - Security, testing and motion polish
P09 - Builds and competition submission

For each phase record:

- Objective
- Dependencies
- Implementation tasks
- Acceptance criteria
- Testing requirements
- Known risks

Prioritize the competition vertical slice:

Real authentication
-> Real map
-> Real GPS activity
-> Server validation
-> Territory claim

Defer advanced social features, clans, seasons and
unnecessary infrastructure until the core loop works.

## 16. TESTING AND QUALITY ASSURANCE

Configure:

- TypeScript checking
- ESLint
- Suitable unit testing tools
- API integration tests
- Basic mobile component tests
- GitHub Actions CI

Run all available checks:

- Dependency installation
- Type checking
- Linting
- Unit tests
- API tests
- Mobile bundling

Fix errors found during verification.

Where rendering tools are available, inspect
actual application screenshots.

Check:

- Small Android layouts
- iOS safe areas
- Navigation dock responsiveness
- Animation behavior
- Typography and spacing
- Color contrast
- Touch target accessibility
- Every implemented interactive control
- Reduced-motion behavior
- Absence of generic AI-generated design patterns

Do not claim screenshots were inspected unless
they were actually rendered and reviewed.

Do not claim physical-device verification unless
it was actually performed.

## 17. README

Preserve the existing FunRun product description
and competition information.

Update README.md with accurate:

- Implemented features
- Project architecture
- Repository structure
- Installation instructions
- Environment setup
- Windows PowerShell development commands
- Android launch instructions
- iOS launch instructions
- API launch commands
- Testing commands
- Native development build requirements
- Current limitations

Clearly distinguish demo features from real
production functionality.

## 18. EXECUTION RULES

Proceed autonomously with reasonable,
documented engineering decisions.

Do not repeatedly ask for confirmation for
ordinary implementation decisions.

Do not overwrite unrelated existing work.

Do not delete original project documents.

Do not generate a final brand logo.

Do not purchase external services.

Do not deploy publicly.

Do not merge changes into the main branch
without the project owner's approval.

If external credentials are missing, complete
all independent work and document the exact
remaining requirements.

Do not stop the entire task because an external
service is not yet configured.

## 19. TASK 001 COMPLETION CRITERIA

Complete P00 and P01 only.

Expected deliverables:

- All six project documents understood.
- Markdown specification equivalents.
- Persistent agent instructions.
- Working monorepo foundation.
- React Native Expo mobile application.
- Reusable FunRun design system.
- Custom animated navigation dock.
- Five connected primary destinations.
- Initial polished application shell.
- Isolated demo fixtures where needed.
- Working Express API.
- GET /health returning HTTP 200.
- Environment configuration.
- Shared TypeScript packages.
- Testing infrastructure.
- CI configuration.
- Updated README.
- Verified development commands.

Do not move into full production GPS, battles
or territory validation implementation yet.

## 20. FINAL IMPLEMENTATION REPORT

After implementing the task, provide:

1. Documents successfully read.
2. Architecture selected.
3. Files created or modified.
4. Features actually implemented.
5. Screens and navigation implemented.
6. Animations actually implemented.
7. Commands executed.
8. Actual test results.
9. Screenshots, if actually generated.
10. Errors encountered and fixed.
11. Remaining blockers.
12. Exact commands I need to run on Windows.
13. Instructions for testing Android and iPhone.
14. External credentials required later.
15. Recommended scope for Task 002.

Report incomplete or unverified work honestly.

Prepare a reviewable diff or pull request.

Start now. Inspect the repository, read the six
documents, establish the project plan, and implement
the complete Task 001 foundation.
