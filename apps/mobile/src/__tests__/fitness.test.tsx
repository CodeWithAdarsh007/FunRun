import {
  activityFacts,
  activityMilestones,
  distanceLabel,
  fitness,
  paceLabel,
  records,
  totals,
} from "../fitness/model";
import { runCountdown } from "../running/countdown";
import { started, type Activity } from "../running/model";

const day = (date: number) => new Date(2026, 10, date, 10).getTime();
function saved(
  date: number,
  owner: Activity["owner"],
  distance: number,
  moving: number,
  mode: Activity["mode"] = "Run",
): Activity {
  const a = started(mode, day(date), false);
  return {
    ...a,
    owner,
    status: "saved",
    metrics: {
      distance,
      moving,
      elapsed: moving + 20,
      pace: (moving * 1000) / distance,
      currentPace: null,
      gain: null,
      splits: [],
    },
  };
}
test("activity scope separates accounts and quarantines unattributed legacy rows", () => {
  const rows = [
    saved(23, "a", 1000, 300),
    saved(24, "b", 3000, 900),
    saved(25, null, 400, 200),
    saved(26, undefined, 600, 250),
  ];
  expect(totals(activityFacts(rows, "a")).distance).toBe(1000);
  expect(totals(activityFacts(rows, null)).distance).toBe(400);
  expect(totals(activityFacts(rows, null, true)).distance).toBe(600);
  expect(activityFacts(rows, "a", true)).toEqual([]);
});
test("weighted pace, local calendar ranges and run-only records use measured totals", () => {
  const rows = [
    saved(22, "a", 800, 230),
    saved(23, "a", 1000, 300),
    saved(24, "a", 3000, 1800, "Walk"),
  ];
  const facts = activityFacts(rows, "a"),
    week = fitness(facts, "Week", day(27));
  expect(week.distance).toBe(4000);
  expect(week.pace).toBe(525);
  expect(week.series.slice(0, 2).map((d) => d.value)).toEqual([1000, 3000]);
  expect(week.previousWeek).toBe(800);
  expect(fitness(facts, "Month", day(27)).distance).toBe(4800);
  expect(fitness(facts, "Year", day(27)).distance).toBe(4800);
  expect(records(facts)).toMatchObject({ run: 1000, walk: 3000, fastest: 300 });
  expect(distanceLabel(1609.344, "mi")).toBe("1.00 mi");
  expect(paceLabel(300, "mi")).toBe("8:02 /mi");
});
test("consistent and streak achievements unlock once on qualifying calendar days", () => {
  const rows = [22, 23, 24, 25, 26, 27, 28].map((date) =>
    saved(date, "a", 1000, 300),
  );
  const facts = activityFacts(rows, "a");
  const milestones = activityMilestones(facts);
  expect(milestones.find((b) => b.id === "consistent")?.date).toBe(day(25));
  expect(milestones.find((b) => b.id === "momentum")?.date).toBe(day(28));
  expect(milestones.find((b) => b.id === "5k")?.date).toBeUndefined();
  expect(fitness(facts, "Week", day(29)).currentStreak).toBe(7);
});
test("countdown starts once and never advances a canceled recording", async () => {
  jest.useFakeTimers();
  try {
    const first = new AbortController();
    const begin = jest.fn(),
      tick = jest.fn();
    const result = runCountdown(3, first.signal, tick).then((go) => {
      if (go) begin();
    });
    jest.advanceTimersByTime(2999);
    expect(begin).not.toHaveBeenCalled();
    first.abort();
    jest.advanceTimersByTime(3000);
    await result;
    expect(begin).not.toHaveBeenCalled();

    const second = new AbortController();
    const again = runCountdown(3, second.signal, tick).then((go) => {
      if (go) begin();
    });
    jest.advanceTimersByTime(5000);
    await again;
    expect(begin).toHaveBeenCalledTimes(1);
    expect(tick).toHaveBeenLastCalledWith(0);
    await expect(runCountdown(0, second.signal, tick)).resolves.toBe(true);
  } finally {
    jest.useRealTimers();
  }
});
