# FunRun development instructions

## Task 003 running-first update

Task 003 and docs/PRODUCT_DIRECTION_V3.md take precedence over earlier task scopes and specs. GO must record and save untargeted outdoor runs and walks of any distance with local storage. Never require a territory, battle, minimum distance, goal, backend or map token. Only optional server-side game evaluation uses distance and coverage eligibility. Demo reset must never affect local real activity data.


Read README.md, docs/PROGRESS.md, docs/DECISIONS.md and all six v2 specifications before changing domain behavior. Task scope in docs/specifications/TASK_001.md supersedes conflicting older phase definitions. Preserve original DOCX files.

Work in this repository root using npm workspaces. Do not nest another project. Keep TypeScript strict, secrets out of source, and package-lock.json synchronized. Run npm run typecheck, npm run lint, npm test, npm run build and npm run bundle:mobile for meaningful foundation changes.

FunRun is standalone. Use centralized packages/shared/brand.json and the temporary text wordmark. Owner supplies final logo. Follow DESIGN.md and MOTION.md; do not use emoji icons, generic dashboards, fake metrics or decorative loops.

Production ownership, XP, battle outcomes and eligibility are server-authoritative. Never trust client distance or user IDs. Validate route coverage as well as distance. Require authenticated token verification, idempotency, database transactions and audited ownership events before enabling real claims. Never expose exact opponent locations.

Demo state is opt-in, development-only, visibly labeled, in-memory and has no production service client. Do not bypass the demo guard or pass fixture boundaries to real maps. Native Mapbox requires a development build; Expo Go cannot prove native map integration.

Task 001 completes P00/P01 only. Credentials do not block independent work. Record unresolved requirements before implementing dependent features. Do not buy services, deploy publicly or merge into main without owner approval. Do not overwrite unrelated work.

Update progress with Implemented, Tested, In progress, Blocked and Planned separately. Never claim screenshots, physical device testing, 60 FPS, CI execution or production behavior without evidence. Future code must preserve privacy-conscious logging and explicit unavailable states.
