# FunRun design

## Task 003 running-first update

GO prioritizes Run or Walk, GPS readiness, and start. Optional goals never block free activity. Keep recording metrics legible and hide the dock during recording and pause. Use genuine Mapbox maps in normal native mode. Keep fictional geography inside opt-in practice. The browser shell is centered at a maximum of 480 pixels.


Urban athletics, modern sportswear, Gen-Z competitive play, clean cartography and editorial typography. Design each screen for its purpose: map canvas, battle timeline, glanceable run controls, ranking rows, personal settings. Avoid repetitive cards and generic dashboard navigation. Outdoor usability is the priority.

Tokens live in apps/mobile/src/theme.ts. Midnight Ink #07111F and Deep Navy #0D1B2A form base surfaces; Ice Mist #DCE7F3 text. Volt Lime #C7FF4A means primary action/player ownership; Hyper Coral #FF6B57 conflict/warning; Aqua Pulse #35E0C8 verified success; Signal Violet #7A5CFF progression; Slate Gray #7E8CA0 neutral territory. Do not use every accent on every screen. Pair every state with text or an icon. Use secondary text #AABBD0 for readability rather than small slate text.

Space Grotesk display + Manrope UI are bundled, with platform fallback if font loading fails. Use tabular numerals, 4-point spacing rhythm, moderate radii, at least 44-point targets (48 default), safe areas and scalable text. Functional headings stay restrained. Font choice needs native outdoor review.

Map occupies the primary surface. Real provider requires readable streets/place names, clean route polylines, restrained irregular polygons, pan/zoom/recenter, attribution and a draggable detail sheet. No hexagonal grids or fictional production tiles. Demo illustration is original and explicitly not geographical. No production map features are claimed in P01.

Dock order: Explore | Arena | Go | Crew | You. Go is central and distinctive; active item expands into a capsule with a moving indicator; inactive icons stay compact and accessible. Hide the dock on recording routes. Narrow screens and large text require QA.

Forbidden: purple-blue gradients; excessive glassmorphism; neon borders; repetitive rounded cards; bento dashboards; emoji icons; AI stock illustrations; excessive shadows; decorative badges; meaningless pills; generic welcome dashboards; marketing copy inside functional screens; inconsistent typography/spacing; fabricated production metrics; nonfunctional enabled controls; decorative loops; standard static five-identical-tab navigation. No final generated logo/mascot, cloned branding or proprietary map assets.

Shared components include press/loading/disabled states, empty/error/offline/permission-denied/pending-review/unavailable messaging. Interaction state must be explicit. Full English/Hindi localization, native screen-reader checks and 5–8 runner usability tests remain future work.

Complete source requirements: docs/specifications/TASK_001.md sections 5–9 and the UI/UX specification.

## P02 visual direction

Millwater uses a light paper map, layered white streets, parks, water and block footprints. Dashes and ownership text distinguish unclaimed land; violet marks rivals, coral conflict and muted dotted outlines closed access. Search and filter tools share the top line. The sheet snaps to 29% or 75% and scrolls for longer content. The dock carries an italic GO wordmark. Retain the bundled Space Grotesk and Manrope pairing to avoid an additional display family. Practice identity remains visible throughout the simulated flow.
