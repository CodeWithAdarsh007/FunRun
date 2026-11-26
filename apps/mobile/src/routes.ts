/** Planned screens resolve to an honest scaffold until their phase is implemented. */
export const screens = {
  splash: {
    title: "FunRun",
    phase: "P01",
    detail: "A short wordmark reveal introduces the application.",
  },
  onboarding: {
    title: "Move. Explore. Make it yours.",
    phase: "P02",
    detail:
      "Choose a reviewed territory, record a real outdoor run or walk, then submit it. The server must verify distance, route coverage and integrity before any ownership or XP changes.",
  },
  login: {
    title: "Sign in",
    phase: "P04",
    detail:
      "Supabase authentication is not connected yet. No credentials are collected.",
  },
  registration: {
    title: "Create an account",
    phase: "P04",
    detail: "Registration, age eligibility and consent are planned.",
  },
  "profile-setup": {
    title: "Your runner profile",
    phase: "P04",
    detail: "Profile creation follows authenticated registration.",
  },
  "territory-details": {
    title: "Territory details",
    phase: "P03",
    detail:
      "Production territory rules require reviewed geographical boundaries. Explore offers illustrative details only in development demo mode.",
  },
  "territory-filters": {
    title: "Territory filters",
    phase: "P03",
    detail:
      "Production filters will include unclaimed, yours, rivals, under attack, shielded and unavailable.",
  },
  "run-setup": {
    title: "Run setup",
    phase: "P05",
    detail:
      "Go previews challenge distance and activity type. Production recording is not available.",
  },
  "gps-readiness": {
    title: "GPS readiness",
    phase: "P05",
    detail:
      "Foreground permission and accuracy checks will happen before recording. No GPS checks are running now.",
  },
  "run-countdown": {
    title: "Ready in three",
    phase: "P05",
    detail: "The countdown will start only after permission and GPS readiness.",
  },
  "active-run": {
    title: "Active run",
    phase: "P05",
    detail:
      "Recording is not implemented. This screen does not track distance or location.",
  },
  "paused-run": {
    title: "Paused run",
    phase: "P05",
    detail: "Pause and resume events will be buffered with the activity.",
  },
  "run-summary": {
    title: "Run summary",
    phase: "P05",
    detail:
      "No activity recorded. Device estimates must be clearly separated from verified results.",
  },
  "activity-validation": {
    title: "Activity validation",
    phase: "P06",
    detail: "No activity submitted. Validation will be server-authoritative.",
  },
  "capture-result": {
    title: "Territory result",
    phase: "P06",
    detail:
      "No ownership result. Capture motion requires a confirmed server event.",
  },
  "battle-details": {
    title: "Defense, explained.",
    phase: "P06",
    detail:
      "After a valid attack, the defender normally has 24 hours to complete an eligible 5 km activity. Deadline and coverage rules must be finalized before the battle engine is implemented.",
  },
  "defense-challenge": {
    title: "Defense challenge",
    phase: "P06",
    detail:
      "Production defense requires authenticated accepted activity and a server deadline.",
  },
  "player-profile": {
    title: "Player profile",
    phase: "P04",
    detail:
      "Public profiles will never expose exact live locations or private route history.",
  },
  "activity-history": {
    title: "Your activity history",
    phase: "P05",
    detail:
      "No recorded activities yet. Your private activity history will appear here after recording and authentication are connected.",
  },
  achievements: {
    title: "Achievements",
    phase: "P07",
    detail:
      "Achievements will follow verified activity. There are no earned achievements in this foundation.",
  },
  notifications: {
    title: "Notifications",
    phase: "P06",
    detail:
      "Notifications and permission controls are planned. No notification service is connected.",
  },
  settings: {
    title: "Made for your pace.",
    phase: "P01",
    detail:
      "Haptics can be disabled in You. Motion follows the operating system’s reduced-motion preference. Sound is off. Preferences currently reset when the app restarts.",
  },
  "privacy-safety": {
    title: "Your route is personal.",
    phase: "P01",
    detail:
      "This foundation collects no GPS data. Future tracking will ask for foreground permission first and explain background recording separately. Never enter private property or unsafe roads for a challenge. Other players will never see your exact live location. Retention, account deletion and consent policies need review before launch.",
  },
} as const;
