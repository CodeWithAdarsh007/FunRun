# Motion contract

## Task 003 running-first update

Real recording uses steady metrics and camera movements. No looping competition decoration during activity. Capture and XP animations apply only to practice game results until server-authoritative game evaluation exists.


Central values: apps/mobile/src/theme.ts. Use Reanimated UI-thread motion and Gesture Handler. Motion must be meaningful, interruptible and respect system reduced motion. Haptics are optional; no audio is implemented. No decorative loops or recording distractions. 60 FPS is a target, not a verified claim.

| Trigger | Target | Behavior / status |
| --- | --- | --- |
| Initial wordmark | 600–800 ms | P01 reveal |
| Button press/release | 100–150 ms | Timing scale 1 → .97 → 1; system reduction |
| Dock selection | spring ~200 ms | Width/layout + moving indicator; damping 22, stiffness 260 |
| Screen change | 250–350 ms | Reserved; instant route transitions currently avoid accessibility mismatch |
| Detail sheet drag | interruptible spring | Gorhom/Gesture Handler; dismissible, reduced motion |
| Map camera | 300–500 ms | Planned native provider |
| Territory selection | 200–350 ms | Selection outline now static; animated fill planned |
| Run start | 3–2–1 | Planned, after GPS ready, optional haptics |
| Server-confirmed capture | 700–1000 ms | Planned; focus, outline, fill, confirmation, XP, haptic |
| Confirmed defense | 500–700 ms | Planned shield reveal |
| Confirmed XP | 500–850 ms | Planned counter |
| Rank change | ~350 ms | Planned |
| Achievement | 800–1200 ms | Planned, skippable |

Never animate production success from a client optimistic update or fixture. Pending review cannot trigger ownership feedback. Capture events must carry server identity/version. Test interrupted navigation, repeated presses, OS reduced motion, haptics off, sheet gestures and native frame performance before release.

## P02 practice motion

Practice countdown changes every second. Run metrics advance only while active. A validation result triggers a territory trace followed by fill, a 675 ms XP counter and a shield on defense. Rankings animate layout changes over 350 ms. The guide uses an original route drawing. Saved reduced motion overrides system motion in the direction of less animation. Native frame timing awaits device measurement.
