# FunRun product direction v3

Approved in the Task 003 owner brief. This direction supersedes conflicting instructions in the original specifications and in Tasks 001 and 002. The original DOCX files remain preserved. The complete new brief is in [Task 003](specifications/TASK_003.md).

FunRun is an outdoor GPS running and walking tracker with optional territory competition. The standard path is GO → Run or Walk → Start → Pause or Resume if needed → Finish → Save → Review or Share. A user can record any distance on any outdoor route with location access. A goal, territory, battle, predefined route, account, map token, territory dataset and server availability are never gates for recording or local saving.

Explore is a geographical map. Territories come from eligible measured GPS paths and are loaded by viewport. Arena presents live challenges and rankings. Crew keeps its existing purpose. Opt-in development practice has its own simulated state and schematic cartography. It cannot write local real-activity history or change live ownership.

Task 005 Phase B supersedes the fixed claim, attack and defense distances in the v2 specifications. Eligible open routes capture 10 m on either side, eligible closed loops capture enclosed area, and a mixed route can capture both. The backend awards unclaimed area to an opted-in runner. The recorded activity remains valid if the capture fails. Owners can set attack targets between 1× and 3× their validated activity distance. Attack and defense each require a single activity, scored by eligible distance inside the territory. A successful attack starts a 24-hour defense window. Ownership transfers only after the defense deadline expires without a successful response. [Implemented rules and rollout gates](TASK_005_B_REPORT.md)

Keep real routes private on device by default. Show unavailable map, permission and signal states honestly. Share aggregate stats by default and require a separate choice before including the route. No live opponent location.
