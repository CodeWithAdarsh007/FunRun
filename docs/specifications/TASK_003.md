
# FUNRUN — TASK 003
# CRITICAL PRODUCT CORRECTION, REAL MAPS AND GPS TRACKING

## ROLE

Act as a senior React Native mobile engineer,
fitness tracking application architect, geospatial
engineer, product designer and QA engineer.

Project: FunRun
Location: D:\FunRun
Competition: Embarko Student Challenge 2026
Deadline: November 30, 2026

Continue from the latest existing implementation.

Inspect the actual repository and Git history.
Do not assume Task 002 is fully complete.
Do not restart or recreate the project.

The project owner has rejected the current
territory-first product direction.

This prompt supersedes conflicting requirements
in previous prompts and project specifications.

Implement actual source code, not just a plan.


## 1. CRITICAL PRODUCT CORRECTION

FunRun is primarily a real-world GPS running
and walking application with additional
territory-based competitive gameplay.

It is NOT a territory challenge simulator
with compulsory predefined running challenges.

The normal running experience must work like
a professional outdoor activity tracker.

A runner must be able to:

- Open FunRun.
- Tap GO.
- Select running or walking.
- Start recording.
- Move anywhere on a real-world route.
- Pause and resume.
- Finish at any distance.
- Save the completed activity.
- Review distance, time, pace and route.
- Share their running achievement.

Users must NOT be required to:

- Select a territory before recording.
- Select a battle.
- Choose a predefined route.
- Set a distance target.
- Complete a minimum of 5 km.
- Travel to a particular ground or park.
- Remain inside a territory polygon.
- Complete a gaming challenge.

A run of 500 meters, 2.7 km, 10 km or any other
recordable distance is a legitimate activity.

Do not reject ordinary activities because
territory challenge requirements are not met.

Goals and territory challenges are optional.


## 2. UPDATE THE PRODUCT SPECIFICATIONS

Read the six FunRun specification documents,
AGENTS.md, DESIGN.md, MOTION.md and all current
architecture and progress documentation.

Preserve original specification documents.

Create:

docs/PRODUCT_DIRECTION_V3.md

Record the updated product direction:

Running-first GPS fitness application.
Territory conquest is an additional game layer.

Update Markdown specification equivalents,
README, AGENTS.md, DESIGN.md and relevant
architecture and screen documentation.

Ensure future agents cannot accidentally
reintroduce mandatory territory selection.

Record this prompt as the latest approved
product direction.


## 3. REVIEW THE EXISTING IMPLEMENTATION

Inspect:

- Existing Expo application.
- Existing navigation dock.
- Explore screen.
- GO screen.
- Arena screen.
- Activity controller.
- Demo state.
- Shared contracts.
- Existing map provider abstraction.
- Backend API.
- Existing tests.
- Dependency audit.
- Task 001 and Task 002 reports.

The current implementation shows an artificial
Millwater district map, stretched desktop layouts,
generic buttons and compulsory challenge setup.

These are not acceptable as the final application.

Preserve useful infrastructure and working features.

Isolate existing simulated gameplay rather than
mixing it with the real running experience.

Create a new local branch:

task/003-real-running

Base it on the latest valid project implementation.

Do not discard uncommitted user changes.
Do not push or merge without approval.


## 4. MOBILE-FIRST APPLICATION

FunRun is an Android and iOS application.

The current localhost screenshots display
mobile components stretched across desktop
browser width.

This is not the intended product presentation.

Prioritize actual mobile layouts.

Test at:

360 x 800
390 x 844
430 x 932

For web development previews:

- Constrain the mobile application shell.
- Use a sensible maximum preview width.
- Center the mobile preview on desktop.
- Preserve mobile proportions.
- Prevent map labels from scaling enormously.
- Prevent navigation from stretching edge to edge
  across desktop monitors.
- Prevent enormous full-width desktop buttons.

Do not constrain native phone or tablet layouts
using inappropriate desktop CSS.

Native Android and iOS are the product targets.

Web is a secondary development preview.


## 5. REMOVE FAKE MAPS FROM THE NORMAL EXPERIENCE

The current fictional map contains locations such as
Millwater, Canal loop and East yard.

Do not use this fictional map in normal app mode.

Remove illustrative SVG cartography from
production Explore and GO screens.

Do not create a more detailed fictional map
as a substitute for a real map.

Integrate a genuine geographical map provider.

The map must render actual:

- Indian cities.
- Streets and roads.
- Locality names.
- Parks.
- Buildings where supported.
- Rivers and lakes.
- Geographical coordinates.
- User location.

Map coverage must not be limited to a single
predefined pilot-city image or viewport.

A runner anywhere in India should be able
to record activities using GPS.

Gaming territory availability may differ by region,
but running functionality must not depend on it.


## 6. REAL MAP PROVIDER

Prefer the existing planned Mapbox architecture.

Evaluate the installed Expo SDK version and
compatible @rnmapbox/maps version.

Use current official integration documentation.

Implement:

- Native Mapbox SDK integration.
- Expo config plugin configuration.
- Native development build setup.
- Map provider abstraction.
- Environment configuration.
- Public map access token configuration.
- Correct native build credentials where required.
- Map attribution and legal notices.

Do not hardcode secrets.

Public client tokens must be appropriately
scoped and separated from secret credentials.

Never embed a secret SDK downloads token or
server credential in the mobile application.

If a Mapbox account or token is required:

- Explain exactly how to obtain it.
- Document the required environment variables.
- Complete all independent implementation.
- Show an honest map unavailable state until configured.

Do not fake successful map rendering.

Do not automatically switch back to fictional
cartography when credentials are missing.

If Mapbox integration is incompatible with the
current environment, evaluate react-native-maps
as an alternative using genuine Google Maps
and Apple Maps providers.

Document the technical tradeoff before switching.

Do not install several native map SDKs unnecessarily.

Use a separate web adapter if required.

Do not assume native Mapbox components
will automatically work in the browser.

Prefer a compatible real web map adapter
if web preview remains supported.

Do not let web-only limitations block
native Android development.


## 7. MAP UX REQUIREMENTS

Use Strava as a functional quality reference,
not as a proprietary design to copy.

Create a clean, realistic and readable map.

Support:

- Pan.
- Pinch-to-zoom.
- User location.
- Recenter.
- Smooth camera movement.
- Optional follow-user mode.
- Map rotation when appropriate.
- North orientation reset.
- Readable streets.
- Dynamic geographical labels.
- GPS route polyline.
- Territory overlays when available.
- Map loading and error states.

Use a suitable light or outdoor-oriented map style.

The initial India map viewport may show the
country or a configured city before permission.

Once location permission is granted, focus
on the user's actual location.

Do not assume the user is in Mumbai, Pune
or any other hardcoded city.

Do not make territories obstruct important
map labels or road details.

Use separate layers for:

- Base map.
- User location.
- Current activity route.
- Historical route.
- Gameplay territory overlays.

Allow territory overlays to be disabled.

A runner must be able to use a clean
activity recording map without gameplay clutter.


## 8. REDESIGN THE GO DESTINATION

GO is the primary activity recording action.

It must not automatically open a territory challenge.

Default GO screen:

- Real map.
- Current user location when authorized.
- Activity type selector.
- GPS readiness status.
- Large Start Run action.
- Optional goal control.
- Optional challenge indicator only when selected.

Supported activity types:

- Outdoor running.
- Outdoor walking.

Default goal:

No goal / Free run.

Optional goals:

- Distance.
- Duration.

Do not make goal configuration mandatory.

Optional territory challenge selection should
be separate from ordinary activity recording.

Start Run must be available without a selected
territory, battle or goal.

Keep the flow extremely simple.


## 9. REAL GPS ACTIVITY RECORDING

Integrate Expo Location and any required
compatible supporting packages.

Read current official platform documentation.

Implement real device location permission handling.

Request foreground location when the user
requires location-based functionality.

Explain why location access is needed.

Request background location separately when
required for screen-off recording.

Do not request unnecessary always-on access.

Handle:

- Permission granted.
- Permission denied.
- Permission permanently denied.
- Location services disabled.
- Approximate location.
- GPS accuracy limitations.
- Initial location acquisition.
- Temporary GPS signal loss.
- Network loss.

Record real GPS samples containing:

- Latitude.
- Longitude.
- Timestamp.
- Horizontal accuracy.
- Altitude when available.
- Speed when available.
- Mock location information where supported.

Never invent a valid GPS sample.

Do not calculate distance using fictional timers
or hardcoded simulated speed in production mode.

Separate real location acquisition from
the existing demo activity controller.


## 10. ACTIVITY TRACKING ENGINE

Implement a reliable activity state machine:

Idle
-> Preparing
-> Recording
-> Paused
-> Recording
-> Finishing
-> Saved

Include cancellation and recovery states.

Support:

- Start.
- Pause.
- Resume.
- Finish.
- Cancel.
- Session recovery where feasible.

Record samples using suitable accuracy and
time/distance intervals.

Avoid excessive GPS polling that harms battery.

Calculate:

- Total recorded distance.
- Elapsed duration.
- Moving time.
- Average pace.
- Current pace when reliable.
- Kilometer splits.
- Elevation gain when altitude quality supports it.

Use a tested geodesic distance calculation
such as Haversine or an appropriate library.

Reject invalid coordinate values.
Handle duplicate timestamps.
Handle out-of-order samples.
Account for horizontal accuracy.
Filter obvious GPS jumps.
Avoid excessive distance accumulation while stationary.

Do not draw false straight-line route segments
across long missing-data gaps.

Paused periods must not accumulate activity distance
or moving time.

Do not count movement during a paused interval
when recording resumes.

Do not display fabricated elevation, calories
or pace when reliable data is unavailable.

Keep client-computed statistics clearly
separate from future server-verified game metrics.


## 11. BACKGROUND AND SCREEN-OFF TRACKING

A real running application must support recording
when the phone screen is locked where permitted.

Use compatible Expo Location and TaskManager
background tracking infrastructure.

Configure appropriate:

- Android foreground location service.
- Android ongoing activity notification.
- iOS background location mode.
- Background location permissions.
- Platform-specific service behavior.

Respect device battery and operating system
restrictions.

Do not promise uninterrupted tracking when
the OS terminates the application or revokes
permissions.

Persist activity state and GPS samples safely.

If background recording cannot be verified
in the current development environment,
report it as implemented but unverified.

Provide exact physical-device testing steps.

Do not claim screen-off recording works
based only on a browser test.


## 12. LOCAL ACTIVITY STORAGE

A runner must be able to record an activity
without requiring a configured backend.

Implement persistent local activity storage.

Prefer a compatible durable local storage
solution such as Expo SQLite where appropriate.

Store:

- Activity ID.
- Activity type.
- Start time.
- End time.
- Elapsed time.
- Moving time.
- Distance.
- Route samples.
- Average pace.
- Splits.
- Available elevation metrics.
- Activity recording status.
- Synchronization status.

Buffer GPS data locally during recording.

Recover interrupted sessions where practical.

Protect sensitive location data.

Do not write private GPS samples into public
repository artifacts, telemetry or console logs.

Prepare future authenticated synchronization.

Do not block ordinary activity recording on
Supabase configuration.


## 13. ACTIVE RUN UI

Create a professional distraction-free
fitness recording interface.

Visual hierarchy:

Primary:
Large distance in kilometers.

Secondary:
Moving time and average pace.

Supporting:
GPS recording state and route map.

Provide a map-focused view and a statistics-focused
view where appropriate.

Allow switching between these views.

Provide large accessible:

- Pause control.
- Resume control.
- Finish control.

Hide the normal navigation dock during
active and paused runs.

Do not include territory battle messages,
leaderboard cards or distracting promotions
during an active activity.

Optional goal progress should appear only
when the user has selected a goal.

Do not show a mandatory 5 km target.

Use smooth state transitions and subtle
contextual haptic feedback.

Avoid animated elements that encourage
continuous screen viewing while running.


## 14. RUN COMPLETION AND ACTIVITY SUMMARY

After a runner finishes, show a real
activity summary.

Include:

- Actual recorded route.
- Distance.
- Moving time.
- Elapsed duration.
- Average pace.
- Kilometer splits.
- Elevation gain when reliable.
- Activity date and time.

Allow the runner to:

- Name the activity.
- Save the activity.
- Discard with confirmation.
- Review the route.
- Share the result.

Saving an ordinary activity must succeed
independently of territory eligibility.

Do not require game validation before
saving a normal activity.

Do not invent statistics.

If data is unavailable, display an
appropriate unavailable state.

Render a visually distinctive activity
summary with real route geometry.


## 15. INSTAGRAM SHARE EXPERIENCE

Implement or prepare an original FunRun
activity sharing system.

The desired experience is inspired by
fitness activity sharing on Instagram Stories.

Do not copy Strava branding or templates.

Generate share graphics using actual
recorded activity statistics.

Support design variants:

1. Full-screen story card:
   1080 x 1920 image.

2. Transparent PNG:
   Route geometry and activity statistics.

3. Minimal route-only graphic.

4. Activity summary card.

Use:

- Temporary FunRun text wordmark.
- Original athletic typography.
- Actual distance.
- Actual pace.
- Actual duration.
- Actual GPS route geometry.

Do not generate inaccurate statistics.

Do not invent a route.

Use compatible view-capture or graphics
rendering libraries where appropriate.

Support saving the generated image
and opening the native share sheet.

Use direct Instagram Stories integration
only if officially supported and configured.

Do not promise direct posting without
required integration or user interaction.

Allow route location to be hidden or
trimmed before sharing.

Do not expose sensitive home or work locations
through automatic public route sharing.

Prioritize the working recorder and map
before advanced share template customization.


## 16. ACTIVITY HISTORY

Update the You destination to include
real saved local activities.

Provide:

- Recent runs.
- Recent walks.
- Activity dates.
- Distance.
- Duration.
- Average pace.
- Route thumbnails where practical.
- Activity detail navigation.

Use real local data.

Do not use fixture runs as real history.

Provide a meaningful empty state before
the user records their first activity.

Prepare future authenticated sync.

Never overwrite actual saved activities
when resetting demonstration data.


## 17. TERRITORY GAMEPLAY — NEW ARCHITECTURE

Territory conquest is an additional layer
on top of the running tracker.

Do not remove the gameplay concept entirely.

Separate:

Activity recording:
Records and saves normal runs.

Game evaluation:
Determines whether a recorded activity
qualifies for a territory action.

A normal run may intersect:

- Zero playable territories.
- One playable territory.
- Multiple playable territories.

All these activities remain valid as
ordinary recorded activities.

Preserve configurable gameplay defaults:

- Neutral claim: 5 km eligible activity.
- Attack: 10 km eligible activity.
- Defense: 5 km eligible activity.
- Defense window: 24 hours.

These are game eligibility requirements,
not running requirements.

Optional challenges may still target
specific geographical territories.

After saving an activity, prepare the
recorded route for future server-side
territory eligibility evaluation.

Do not automatically grant ownership
using client-computed statistics.

Do not invent automatic territory
selection or ownership rules.

Record unresolved decisions about:

- Multiple eligible territories.
- Automatic neutral claim behavior.
- Whether explicit claim confirmation is required.
- Required route coverage.
- Reuse of an activity across game actions.

Production game ownership remains
server-authoritative.


## 18. REAL GEOGRAPHICAL TERRITORIES

The base map must have India-wide coverage.

Playable game territories may initially be
limited to reviewed pilot regions.

Do not claim that every location in India
already has a playable territory.

Do not use randomly generated polygons
as real production boundaries.

Do not use hexagonal grids.

Prepare territory GeoJSON and PostGIS
integration interfaces.

Use legally sourced and safety-reviewed
territory geometry when available.

If a geographical territory dataset is not
configured, render the genuine base map
without ownership polygons.

Ordinary running must remain available.

Do not make access to territory datasets
a prerequisite for GPS recording.


## 19. NAVIGATION REDESIGN

Preserve the five destinations:

Explore | Arena | GO | Crew | You

Their updated responsibilities:

Explore:
Real-world map and optional territory discovery.

Arena:
Optional competitive gameplay.

GO:
Normal running and walking recording.

Crew:
Leaderboards and future social experience.

You:
Activity history, statistics and settings.

GO must not default to a territory challenge.

Maintain the custom animated navigation dock.

Make the dock compact and mobile-friendly.

Do not let navigation capsules expand
across the entire desktop viewport.

Preserve:

- Spring-based selection.
- Accessible labels.
- Press feedback.
- Safe areas.
- Reduced motion.
- Distinctive central GO action.

Hide the dock when an activity is recording.


## 20. VISUAL DESIGN CORRECTION

The existing application looks overly
generic and unfinished.

Use the current FunRun palette:

#07111F
#0D1B2A
#DCE7F3
#C7FF4A
#FF6B57
#35E0C8
#7A5CFF
#7E8CA0

Use lime selectively rather than turning
every primary element into a huge lime rectangle.

Improve:

- Typography.
- Visual hierarchy.
- Activity metrics.
- Map composition.
- Compact controls.
- Icon consistency.
- Navigation.
- Mobile spacing.
- Activity summary design.

Use original sportswear-inspired visual
compositions.

Avoid:

- Generic AI dashboards.
- Excessive cards.
- Generic gradients.
- Excessive glow.
- Oversized desktop buttons.
- Fictional maps.
- Fake statistics.
- Unnecessary decorative text.
- Nonfunctional controls.

Do not redesign the final logo.

The project owner will create it manually.


## 21. DEMO MODE

Preserve simulated gameplay only as an
explicitly selected demonstration mode.

Demo mode must be clearly separated from:

- Real GPS recording.
- Real activity history.
- Production map data.
- Production ownership.
- Real user accounts.

Normal app mode must not default to
fictional Millwater gameplay.

Demo activity must never be presented
as an actual outdoor run.

Do not require a simulated challenge
to demonstrate ordinary app navigation.

Do not delete real activities when
resetting demo state.


## 22. SECURITY AND PRIVACY

Never commit:

- API secrets.
- Map SDK download credentials.
- Private GPS routes.
- Real user location data.
- Personal account credentials.

Use .env.example for configuration.

Respect Android and iOS permissions.

Keep precise activity routes private by default.

Do not publicly display live player locations.

Preserve server-authoritative game evaluation.

Inspect remaining dependency advisories.

Apply compatible security fixes.

Do not run npm audit fix --force blindly.


## 23. TESTING

Add automated tests for:

- Free run without territory selection.
- Free run without target selection.
- Run start.
- Pause and resume.
- Moving-time calculation.
- Distance calculation.
- GPS sample filtering.
- Stationary GPS drift.
- Duplicate points.
- Invalid coordinates.
- Long location gaps.
- Session cancellation.
- Session completion.
- Activity persistence.
- Session recovery.
- Activity history.
- Map unavailable state.
- Location permission states.
- Separation of demo and real data.
- Optional goal configuration.
- Saving activities with zero eligible territories.

Preserve existing backend and gameplay tests.

Use synthetic GPS traces only as test fixtures.

Do not present test fixtures as real recorded runs.

Run all available:

- Dependency installation checks.
- Type checking.
- Linting.
- Unit tests.
- API tests.
- API build.
- Expo Doctor.
- Native configuration validation.
- Android build or export where applicable.
- iOS configuration or export where applicable.
- Web preview checks where supported.

A JavaScript export is not proof of
successful native SDK integration.

A browser screenshot is not proof of
working native GPS recording.

Report each verification level accurately.


## 24. PHYSICAL DEVICE TESTING

Provide exact Windows PowerShell commands
for Android native development.

Document:

- Map provider account setup.
- Required environment variables.
- Android Studio configuration.
- Native development build.
- USB debugging or device connection.
- Metro startup.
- Installation on a physical Android phone.

For iPhone, document supported build options.

Do not claim an iOS native build can be
compiled locally on Windows without
an appropriate remote macOS build service.

Create a physical-device test checklist:

1. Open app outside.
2. Grant appropriate location permission.
3. Confirm actual geographical map.
4. Confirm current GPS position.
5. Start a free run without a territory.
6. Move along a real outdoor route.
7. Confirm route polyline updates.
8. Pause recording.
9. Resume recording.
10. Lock the screen and continue moving.
11. Unlock the device.
12. Finish the activity.
13. Save the activity.
14. Restart the app.
15. Confirm saved activity history.
16. Review actual distance and duration.

Report which tests were actually performed.


## 25. VISUAL QA

Render actual mobile-sized application screens.

Generate screenshots for:

- Explore with genuine map when configured.
- GO free-run setup.
- Location permission state.
- GPS readiness.
- Active run statistics.
- Active run map.
- Paused run.
- Activity summary.
- Activity history.
- Share preview where implemented.

Store non-sensitive screenshots under:

artifacts/task-003/

Do not use real private residential routes
in committed screenshots.

Clearly label screenshots using test locations
or simulated GPS input.

Review the actual output.

Fix:

- Oversized map labels.
- Desktop stretching.
- Clipped text.
- Navigation overflow.
- Excessive empty space.
- Generic controls.
- Poor mobile hierarchy.

Do not claim real map rendering was verified
if credentials are missing.


## 26. PRIORITY ORDER

Implement in this exact priority order:

P0:
Remove compulsory territory challenge selection.

P0:
Configure real native geographical map integration.

P0:
Implement real foreground GPS recording.

P0:
Implement distance, duration, pace and route tracking.

P0:
Implement pause, resume, finish and local saving.

P0:
Implement mobile activity summary and history.

P1:
Background location recording and recovery.

P1:
Activity sharing graphics.

P1:
Native share sheet and transparent PNG export.

P2:
Additional visual and animation refinements.

P2:
Future game evaluation integration interfaces.

Do not spend excessive time polishing
simulated territory battles.

Prioritize real native running functionality.


## 27. TASK COMPLETION REPORT

Create:

docs/TASK_003_REPORT.md

Update:

README.md
AGENTS.md
DESIGN.md
MOTION.md
docs/PRODUCT_DIRECTION_V3.md
docs/ARCHITECTURE.md
docs/SCREEN_SPECIFICATIONS.md
docs/PROGRESS.md
docs/DECISIONS.md
docs/TESTING.md
docs/TASKS.md

Report:

- Product direction corrections.
- Map provider selected.
- Map configuration status.
- Actual real-map rendering status.
- GPS functionality implemented.
- Real versus simulated recording status.
- Foreground location verification.
- Background location verification.
- Activity storage implementation.
- Activity sharing implementation.
- Physical-device testing status.
- Automated test results.
- Security audit findings.
- Missing credentials.
- Exact Windows launch commands.
- Screenshots.
- Remaining blockers.
- Next task recommendation.
- Local branch and commit hash.

Do not mark unverified native functionality
as tested.

Do not deploy publicly.
Do not purchase services.
Do not commit secrets.
Do not push or merge without approval.

Implement autonomously.

If credentials block one part, continue
all independent implementation.

Stop after completing the real running
foundation and associated mobile UX.

START IMPLEMENTATION NOW.
