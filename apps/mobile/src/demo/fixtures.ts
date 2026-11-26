import type { Territory } from "@funrun/shared";
/** Fictional illustration coordinates, never GPS or playable boundaries. */
export const demoTerritories: (Territory & {
  points: string;
  center: [number, number];
})[] = [
  {
    id: "demo-canal",
    name: "Canal loop",
    status: "neutral",
    challengeDistanceM: 5000,
    points: "25,80 138,55 166,130 143,220 42,235 20,170",
    center: [85, 145],
  },
  {
    id: "demo-yard",
    name: "East yard",
    status: "rival",
    challengeDistanceM: 10000,
    points: "178,90 297,55 334,132 310,215 185,198 164,150",
    center: [245, 135],
  },
  {
    id: "demo-grove",
    name: "The grove",
    status: "owned",
    challengeDistanceM: 5000,
    points: "60,265 155,250 192,306 155,388 40,365 30,310",
    center: [108, 312],
  },
];
export const demoRankings = [
  { name: "Mira", score: 840, territories: 4 },
  { name: "Dev", score: 720, territories: 3 },
  { name: "Practice runner", score: 610, territories: 2 },
];
