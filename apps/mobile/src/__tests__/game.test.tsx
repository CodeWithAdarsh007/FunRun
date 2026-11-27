import {
  game,
  initial,
  type Game,
  type Kind,
  type Scenario,
} from "../demo/game";
const start = (kind: Kind = "Claim") =>
  game(initial, {
    type: "start",
    kind,
    id:
      kind === "Claim"
        ? "demo-canal"
        : kind === "Attack"
          ? "demo-yard"
          : "demo-grove",
    mode: "Run",
  });
const tick = (s: Game, n: number) =>
  Array.from({ length: n }).reduce<Game>((x) => game(x, { type: "tick" }), s);
function result(kind: Kind, scenario: Scenario = "Standard", ticks = 20) {
  let s = game(tick(start(kind), 3 + ticks), { type: "finish" });
  s = game(s, { type: "scenario", value: scenario });
  return tick(game(s, { type: "submit" }), 2);
}
test("countdown completes once and cannot restart", () => {
  const s = start();
  expect(
    game(s, { type: "start", kind: "Claim", id: s.id, mode: "Walk" }),
  ).toBe(s);
  expect(tick(s, 3).stage).toBe("active");
});
test("cancel during countdown stops progression", () =>
  expect(tick(game(start(), { type: "cancel" }), 5).stage).toBe("idle"));
test("pause freezes distance and moving time, resume advances", () => {
  const s = game(tick(start(), 6), { type: "pause" });
  expect(tick(s, 8)).toBe(s);
  expect(tick(game(s, { type: "resume" }), 1).ticks).toBe(4);
});
test.each([
  ["Review", "pending"],
  ["Coverage gap", "rejected"],
  ["Upload error", "error"],
] as const)("%s does not award XP", (scenario, stage) => {
  const s = result("Claim", scenario);
  expect(s.stage).toBe(stage);
  expect(s.xp).toBe(initial.xp);
});
test("short route is rejected", () =>
  expect(result("Claim", "Standard", 1).stage).toBe("rejected"));
test("claim awards once and changes ranking", () => {
  const s = result("Claim");
  expect(s.owned).toContain("demo-canal");
  expect(s.xp).toBe(760);
  expect(s.history).toHaveLength(1);
  expect(tick(game(s, { type: "submit" }), 2)).toBe(s);
});
test("attack opens battle without taking ownership", () => {
  const s = result("Attack");
  expect(s.attack).toBe("demo-yard");
  expect(s.owned).not.toContain("demo-yard");
});
test("defense forms shield and rejects another defense", () => {
  const s = result("Defense");
  expect(s.defense).toBe("shielded");
  expect(
    game(
      { ...s, stage: "idle" },
      { type: "start", id: s.id, kind: "Defense", mode: "Walk" },
    ).stage,
  ).toBe("idle");
});
test("expiry transfers grove and reset restores fixtures", () => {
  const s = game(initial, { type: "expire" });
  expect(s.owned).not.toContain("demo-grove");
  expect(game(s, { type: "reset" })).toEqual(initial);
});
