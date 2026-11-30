import {
  eligibleActivities,
  resolveChallenges,
  type CommunityHome,
} from "../community/model";
import {
  pause,
  started,
  statistics,
  type Activity,
  type Sample,
} from "../running/model";

const time = (day: number, hour = 12) => Date.UTC(2026, 10, day, hour);
const start = new Date(time(23, 0)).toISOString();
const end = new Date(time(30, 0)).toISOString();
const joined = new Date(time(23, 15)).toISOString();
const catalog: CommunityHome["catalog"] = [
  {
    code: "distance",
    name: "Distance",
    metric: "distance",
    target: 30,
    description: "Measured",
    startsAt: start,
    endsAt: end,
    joinable: true,
  },
  {
    code: "other-distance",
    name: "Other distance",
    metric: "distance",
    target: 100,
    description: "Measured",
    startsAt: start,
    endsAt: end,
    joinable: true,
  },
  {
    code: "days",
    name: "Days",
    metric: "days",
    target: 3,
    description: "UTC",
    startsAt: start,
    endsAt: end,
    joinable: true,
  },
  {
    code: "verified",
    name: "Verified",
    metric: "claimed",
    target: 3,
    description: "Server",
    startsAt: start,
    endsAt: end,
    joinable: true,
  },
];
const home: CommunityHome = {
  serverTime: end,
  catalog,
  joined: catalog.map(({ code }) => ({
    code,
    startsAt: start,
    endsAt: end,
    joinedAt: joined,
    progress: code === "verified" ? 1 : 0,
    completedAt: null,
  })),
};

function saved(id: string, when: number, overrides: Partial<Activity> = {}) {
  const a = started("Run", when - 60000, false);
  const sample = (timestamp: number, longitude: number): Sample => ({
    timestamp,
    latitude: 0,
    longitude,
    accuracy: 5,
    altitude: null,
    altitudeAccuracy: null,
    speed: null,
  });
  const measured = [sample(when - 20000, 0), sample(when - 10000, 0.0002)];
  const activity: Activity = {
    ...pause(a, when),
    owner: "athlete",
    status: "saved",
    id,
    ended: when,
    segments: [
      {
        start: a.started,
        points: measured,
        rawSamples: [...measured, sample(when - 1000, 40)],
      },
    ],
    ...overrides,
  };
  return { a: activity, m: { ...statistics(activity), distance: 99000 } };
}

test("only measured, saved, unique account activities can complete multiple personal challenges", () => {
  const a = saved("a", time(24));
  const results = eligibleActivities(
    [
      a,
      a,
      saved("b", time(24, 14)),
      saved("c", time(25)),
      saved("d", time(26)),
      saved("foreign", time(25), { owner: "other" }),
      saved("paused", time(26), { status: "paused" }),
    ],
    "athlete",
    time(27),
  );
  expect(results).toHaveLength(4);
  expect(results.every((x) => x.measured > 20 && x.measured < 23)).toBe(true);
  const current = resolveChallenges(home, results, {}).current;
  expect(current.find((r) => r.code === "distance")?.completed).toBe(
    time(24, 14),
  );
  expect(
    current.find((r) => r.code === "other-distance")?.progress,
  ).toBeGreaterThan(80);
  expect(current.find((r) => r.code === "days")?.completed).toBe(time(26));
  expect(current.find((r) => r.code === "verified")?.progress).toBe(1);
});

test("mocked, rejected, pre-join, deadline and GPS gap distances cannot earn progress", () => {
  const mock = saved("mock", time(25));
  mock.a.segments[0].rawSamples![2].mocked = true;
  const gap = saved("gap", time(25));
  gap.a.segments[0].gaps = [gap.a.segments[0].points[1].timestamp];
  const entries = eligibleActivities(
    [mock, gap, saved("before", time(23)), saved("expiry", time(30, 0))],
    "athlete",
    time(30),
  );
  expect(entries).toHaveLength(2);
  expect(
    resolveChallenges(home, entries, {}).current.map((r) => r.progress),
  ).toEqual([0, 0, 0, 1]);
});

test("an earned personal badge retains its period and completion timestamp across rollover", () => {
  const record = resolveChallenges(home, [], {}).current[0];
  const rollover = {
    ...home,
    catalog: home.catalog.map((entry) => ({
      ...entry,
      startsAt: end,
      endsAt: new Date(time(36, 0)).toISOString(),
    })),
  };
  const result = resolveChallenges(rollover, [], { [record.key]: time(27) });
  expect(result.current[0].completed).toBeUndefined();
  expect(result.joined[0].completed).toBe(time(27));
  expect(result.joined[0].startsAt).toBe(start);
});
