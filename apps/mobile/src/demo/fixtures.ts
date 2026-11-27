import { defaultRules, type Territory } from "@funrun/shared";
/** Fictional illustration coordinates, never GPS or playable boundaries. */
export const demoTerritories: (Territory & {
  points: string;
  center: [number, number];
})[] = [
  {
    id: "demo-canal",
    name: "Canal loop",
    status: "neutral",
    challengeDistanceM: defaultRules.claimDistanceM,
    points: "25,80 138,55 166,130 143,220 42,235 20,170",
    center: [85, 145],
  },
  {
    id: "demo-yard",
    name: "East yard",
    status: "rival",
    challengeDistanceM: defaultRules.attackDistanceM,
    points: "178,90 297,55 334,132 310,215 185,198 164,150",
    center: [245, 135],
  },
  {
    id: "demo-grove",
    name: "The grove",
    status: "owned",
    challengeDistanceM: defaultRules.claimDistanceM,
    points: "60,265 155,250 192,306 155,388 40,365 30,310",
    center: [108, 312],
  },
];
export const closedTerritory = {
  id: "demo-wharf",
  name: "Old wharf",
  points: "202,350 274,332 300,374 284,423 215,405",
  center: [249, 380] as [number, number],
  status: "unavailable" as const,
  challengeDistanceM: 0,
};
export const demoRankings = [
  { name: "Mira", score: 840, territories: 4 },
  { name: "Dev", score: 720, territories: 3 },
  { name: "Practice runner", score: 610, territories: 2 },
];
