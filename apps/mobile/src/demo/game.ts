import { defaultRules } from "@funrun/shared";
export type Stage =
  | "idle"
  | "countdown"
  | "active"
  | "paused"
  | "summary"
  | "submitting"
  | "validating"
  | "accepted"
  | "pending"
  | "rejected"
  | "error";
export type Kind = "Claim" | "Attack" | "Defense";
export type Scenario = "Standard" | "Review" | "Coverage gap" | "Upload error";
export const distanceFor = (kind: Kind) =>
  kind === "Attack"
    ? defaultRules.attackDistanceM
    : kind === "Defense"
      ? defaultRules.defenseDistanceM
      : defaultRules.claimDistanceM;
export interface Game {
  stage: Stage;
  kind: Kind;
  id: string;
  mode: string;
  countdown: number;
  ticks: number;
  xp: number;
  owned: string[];
  attack: string | null;
  defense: "incoming" | "shielded" | "expired";
  history: { id: string; meters: number; kind: Kind }[];
  scenario: Scenario;
}
export const initial: Game = {
  stage: "idle",
  kind: "Claim",
  id: "demo-canal",
  mode: "Run",
  countdown: 3,
  ticks: 0,
  xp: 610,
  owned: ["demo-grove"],
  attack: null,
  defense: "incoming",
  history: [],
  scenario: "Standard",
};
export type Action =
  | { type: "start"; id: string; kind: Kind; mode: string }
  | { type: "scenario"; value: Scenario }
  | {
      type:
        | "tick"
        | "pause"
        | "resume"
        | "finish"
        | "cancel"
        | "submit"
        | "expire"
        | "reset";
    };
export function game(s: Game, a: Action): Game {
  switch (a.type) {
    case "reset":
      return initial;
    case "expire":
      return s.defense === "incoming" && s.stage === "idle"
        ? {
            ...s,
            defense: "expired",
            owned: s.owned.filter((id) => id !== "demo-grove"),
          }
        : s;
    case "start":
      if (
        s.stage !== "idle" ||
        (a.kind === "Claim" && s.owned.includes(a.id)) ||
        (a.kind === "Defense" && s.defense !== "incoming") ||
        (a.kind === "Attack" && s.attack === a.id)
      )
        return s;
      return {
        ...s,
        ...{ id: a.id, kind: a.kind, mode: a.mode },
        stage: "countdown",
        countdown: 3,
        ticks: 0,
        scenario: "Standard",
      };
    case "pause":
      return s.stage === "active" ? { ...s, stage: "paused" } : s;
    case "resume":
      return s.stage === "paused" ? { ...s, stage: "active" } : s;
    case "finish":
      return ["active", "paused"].includes(s.stage)
        ? { ...s, stage: "summary" }
        : s;
    case "cancel":
      return { ...s, stage: "idle", ticks: 0 };
    case "scenario":
      return s.stage === "summary" || s.stage === "error"
        ? { ...s, scenario: a.value }
        : s;
    case "submit":
      return ["summary", "error"].includes(s.stage)
        ? { ...s, stage: "submitting" }
        : s;
    case "tick":
      if (s.stage === "countdown")
        return s.countdown === 1
          ? { ...s, stage: "active" }
          : { ...s, countdown: s.countdown - 1 };
      if (s.stage === "active") return { ...s, ticks: s.ticks + 1 };
      if (s.stage === "submitting") return { ...s, stage: "validating" };
      if (s.stage !== "validating") return s;
      if (s.scenario === "Upload error") return { ...s, stage: "error" };
      if (s.scenario === "Review") return { ...s, stage: "pending" };
      if (s.scenario === "Coverage gap" || s.ticks * 500 < distanceFor(s.kind))
        return { ...s, stage: "rejected" };
      return {
        ...s,
        stage: "accepted",
        xp: s.xp + 150,
        owned: s.kind === "Claim" ? [...s.owned, s.id] : s.owned,
        attack: s.kind === "Attack" ? s.id : s.attack,
        defense: s.kind === "Defense" ? "shielded" : s.defense,
        history: [
          { id: s.id, kind: s.kind, meters: s.ticks * 500 },
          ...s.history,
        ],
      };
  }
}
