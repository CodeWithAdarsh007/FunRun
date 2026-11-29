import {
  addSamples,
  clock,
  finish,
  meters,
  pause,
  resume,
  started,
  statistics,
  type Sample,
} from "../running/model";
const point = (
  latitude: number,
  timestamp: number,
  options: Partial<Sample> = {},
): Sample => ({
  latitude,
  longitude: 73,
  timestamp,
  accuracy: 4,
  altitude: null,
  altitudeAccuracy: null,
  speed: null,
  ...options,
});
test("starts a free run with no territory or goal", () => {
  const a = started("Run", 1000, false);
  expect(a.status).toBe("recording");
  expect(a.goal).toBeUndefined();
  expect(a.sync).toBe("local");
});
test("optional goal remains separate from distance and save status", () => {
  const a = started("Walk", 1000, true, { unit: "min", value: 10 });
  expect(finish(a, 3000)).toMatchObject({
    status: "finishing",
    goal: { unit: "min", value: 10 },
  });
});
test("measures distance, moving seconds and pace from real geometry", () => {
  const p = point(19, 1000),
    q = point(19.0001, 5000);
  const r = statistics(addSamples(started("Run", 1000, false), [p, q]), 6000);
  expect(meters(p, q)).toBeCloseTo(11.119, 2);
  expect(r.distance).toBeCloseTo(11.119, 2);
  expect(r.moving).toBe(4);
  expect(r.elapsed).toBe(5);
  expect(r.pace).toBeCloseTo(359.73, 1);
});
test("pause ignores samples and resume starts a disconnected segment", () => {
  const s = addSamples(started("Run", 1000, false), [
    point(19, 1000),
    point(19.0001, 5000),
  ]);
  const p = pause(s, 6000);
  expect(addSamples(p, [point(19.2, 7000)])).toBe(p);
  const r = statistics(
    addSamples(resume(p, 9000), [
      point(19.3, 8000),
      point(19.4, 9000),
      point(19.4001, 13000),
    ]),
  );
  expect(r.lines.map((l) => l.length)).toEqual([2, 2]);
  expect(r.distance).toBeCloseTo(22.239, 2);
  expect(r.moving).toBe(8);
});
test("filters stationary drift, duplicate timestamps, out-of-order points, jumps and invalid coordinates", () => {
  const p = point(19, 5000);
  const s = addSamples(started("Walk", 1000, false), [p]);
  const r = addSamples(s, [
    point(19.000005, 7000),
    point(19.0001, 5000),
    point(19.0001, 4000),
    point(21, 9000),
    point(92, 11000),
    point(19.0001, 13000, { accuracy: 90 }),
    point(19.0001, 15000, { mocked: true }),
  ]);
  expect(r).toBe(s);
});
test("long gaps do not create a straight-line bridge or fabricate pace", () => {
  const a = addSamples(started("Run", 1000, false), [
    point(19, 1000),
    point(19.1, 45000),
  ]);
  const s = statistics(a);
  expect(s.lines).toHaveLength(2);
  expect(s.distance).toBe(0);
  expect(s.pace).toBeNull();
  expect(s.gain).toBeNull();
});
test("finishing a short run closes the recording without an eligibility check", () => {
  const a = addSamples(started("Run", 1000, false), [
    point(19, 1000),
    point(19.0001, 5000),
  ]);
  const done = finish(a, 8000);
  expect(done.segments[0].end).toBe(8000);
  expect(statistics(done).distance).toBeLessThan(500);
  expect(addSamples(done, [point(19.0002, 9000)])).toBe(done);
});
test("interpolates kilometer splits without fabricating altitude", () => {
  const points = Array.from({ length: 101 }, (_, i) =>
    point(19 + i * 0.0001, 1000 + i * 4000),
  );
  const s = statistics(addSamples(started("Run", 1000, false), points));
  expect(s.distance).toBeGreaterThan(1000);
  expect(s.splits).toHaveLength(1);
  expect(s.splits[0]).toBeCloseTo(359.73, 1);
  expect(s.gain).toBeNull();
});

test("unavailable activity time is safe ASCII", () => {
  for (const value of [null, NaN, Infinity, -1])
    expect(clock(value)).toBe("--");
  expect(clock(63)).toBe("1:03");
});
