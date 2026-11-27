# Decisions and unresolved requirements

## Task 003 running-first update

Running is independent of territory eligibility. Mapbox 10.2 remains the sole native provider, web uses an explicit unavailable adapter, and the bundled location SDK uses an app-private SQLite database. Open gameplay decisions include multiple eligible territories, automatic neutral claim, explicit confirmation, route coverage and reuse of one activity for several actions.


- Task 001 overrides the older phase-1 auth/map/staging exit gate: implement P00/P01 shell and API only. No production gameplay endpoints.
- Existing remote README and originals are preserved. Work occurs on task/001-foundation; no main merge or public deployment.
- Expo SDK 55 stable maintenance line selected for established RN/bottom-sheet compatibility; resolve native versions using expo install and check with Expo Doctor. Newer SDK 58 exists; no upgrade churn before the competition.
- Use npm workspaces, TypeScript, Router, Express 5 and shared Zod contracts. Worker is a contract only until durable jobs are implemented; no Redis/BullMQ.
- Native Mapbox is a future adapter: requires native development build, public access token, licensing/India coverage review and curated polygons. Demo is explicit, in-memory and unavailable in release builds.
- Coverage formula, GPS tolerances, pause eligibility, defense deadline/grace, shield duration and attacker cooldown remain UNRESOLVED. Do not implement affected ownership logic until decided.
- Mumbai is a candidate only. No licensed/safety-reviewed pilot dataset exists in this repository.
- Age gate, privacy retention/deletion policy, moderation and map pricing need owner decisions before launch.
- Prompt palette overrides legacy rival-blue description: coral + Rival label distinguishes conflict from aqua verified success.
- Space Grotesk headings and Manrope UI will use bundled font packages with system fallback. Hindi localization and 5–8 runner usability study are planned, not completed.
- No final logo, production metrics, live opponent positions, client-side XP or ownership writes.


## Dependency and workspace findings

- Initial npm peer hoisting selected React 19.3 / RN 0.88 alongside the SDK-55 app. Pinning root development peers and workspace overrides to React 19.2.0 / RN 0.83.10 corrected Jest and Metro resolution; keep versions aligned when upgrading Expo.
- React renderer is pinned to 19.2.0. Worklets uses its supplied mock in Jest; component tests do not establish native animation performance.
- npm audit reports 15 advisories (9 moderate, 6 high) in the SDK-55 tree as of 27 Nov 2026, including decode-uri-component/query-string, glob/minimatch and CLI Zod 3. Compatible npm audit fix did not eliminate these. Do not force major transitive replacements; upgrade Expo/Router together and rerun native QA before release. This is a release blocker, not a claim of production readiness.
- Browser QA found unsupported BackHandler web registration and SVG responder warnings; platform-specific handlers fixed them. Small-screen sheet content uses a scroll container.
- Windows npm ci cannot replace native binaries while Metro holds them open. Stop development servers before reinstalling dependencies.

## P02 decisions

Practice uses fictional drawing coordinates and accelerated deterministic ticks. A standard submission assumes simulated coverage; the coverage-gap scenario rejects it. These controls define no production GPS thresholds. Successful attacks create an outgoing battle. Claim and defense outcomes update only the in-memory practice state. An accepted activity grants 150 fixture XP. Only guide completion and accessibility preferences are stored on device. AsyncStorage was installed through Expo's SDK version resolver.
