# Screen inventory

## Task 003 running-first update

Normal Explore uses the native geographical map or an explicit unavailable state. GO opens free Run/Walk setup. /record handles permissions, recording, pause, summary and sharing. /local-history lists saved activities separately from practice history. Optional territory eligibility occurs after saving, in a future server flow.


Five primary destinations implemented under app/(tabs): Explore (provider-unavailable or isolated illustration + detail sheet), Arena (empty or example incoming/outgoing), Go (run/walk setup, unavailable recording), Crew (empty or fictional scope ranking), You (guest/demo identity, haptics, demo toggle, links).

Remaining route architecture: /flow/[screen]. Screens are explicit planned-state informational scaffolds, not production implementations. Splash is a root wordmark reveal. Inventory below covers all 26 requested screens:

| # | Screen | Route / status |
| --- | --- | --- |
| 01 | Splash | Root reveal / P01 |
| 02 | Onboarding | /flow/onboarding / explanation only |
| 03 | Login | /flow/login / P04 |
| 04 | Registration | /flow/registration / P04 |
| 05 | Profile setup | /flow/profile-setup / P04 |
| 06 | Explore | /(tabs) / P01 |
| 07 | Territory details | Demo sheet; /flow/territory-details / P03 |
| 08 | Territory filters | Demo all/unclaimed; /flow/territory-filters / P03 |
| 09 | Run setup | /(tabs)/go; /flow/run-setup / preview |
| 10 | GPS readiness | /flow/gps-readiness / P05 |
| 11 | Countdown | /flow/run-countdown / P05 |
| 12 | Active run | /flow/active-run / P05, outside dock |
| 13 | Paused run | /flow/paused-run / P05 |
| 14 | Run summary | /flow/run-summary / P05 |
| 15 | Validation | /flow/activity-validation / P06 |
| 16 | Capture result | /flow/capture-result / P06 |
| 17 | Arena | /(tabs)/arena / P01 |
| 18 | Battle details | /flow/battle-details / explanation only |
| 19 | Defense | /flow/defense-challenge / P06 |
| 20 | Crew | /(tabs)/crew / P01 |
| 21 | Player profile | /(tabs)/you; /flow/player-profile / guest only |
| 22 | History | /flow/activity-history / empty |
| 23 | Achievements | /flow/achievements / P07 |
| 24 | Notifications | /flow/notifications / P06 |
| 25 | Settings | /flow/settings; You controls / P01 |
| 26 | Privacy/safety | /flow/privacy-safety / foundation explanation |

State component supports loading, empty, error, offline, permission-denied, pending-review and unavailable. No server success animation is implemented. Future routes need specific interaction contracts and tests before being marked complete.

## Task 002 routes

The first-run field guide also opens at /flow/onboarding. Explore owns search, filters, illustrative territories and sheet state. Go configures the selected challenge. /activity owns the immersive countdown, running, paused, summary, submission and result states. Arena opens /arena-detail for defense or simulated expiry. Crew and You read the same practice session. /flow/settings persists preferences and /flow/activity-history lists accepted practice sessions. Generic future production routes retain their availability explanations.
