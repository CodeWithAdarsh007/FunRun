export type Mode = "Run" | "Walk";
export type Goal = { unit: "km" | "min"; value: number };
export interface Sample {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy: number | null;
  altitude: number | null;
  altitudeAccuracy: number | null;
  speed: number | null;
  mocked?: boolean;
}
export interface Segment {
  start: number;
  end?: number;
  points: Sample[];
}
export interface Activity {
  id: string;
  mode: Mode;
  goal?: Goal;
  started: number;
  ended?: number;
  status: "recording" | "paused" | "finishing" | "saved";
  segments: Segment[];
  name?: string;
  background: boolean;
  sync: "local";
  metrics?: Omit<ReturnType<typeof statistics>, "lines">;
}
export const started = (
  mode: Mode,
  now: number,
  background: boolean,
  goal?: Goal,
): Activity => ({
  id: String(now),
  mode,
  started: now,
  segments: [{ start: now, points: [] }],
  status: "recording",
  background,
  goal,
  sync: "local",
});
export function pause(a: Activity, now: number): Activity {
  if (a.status !== "recording") return a;
  return {
    ...a,
    status: "paused",
    segments: a.segments.map((s, i) =>
      i === a.segments.length - 1 ? { ...s, end: now } : s,
    ),
  };
}
export const resume = (a: Activity, now: number): Activity =>
  a.status === "paused"
    ? {
        ...a,
        status: "recording",
        segments: [...a.segments, { start: now, points: [] }],
      }
    : a;
export const finish = (a: Activity, now: number): Activity => ({
  ...pause(a, now),
  status: "finishing",
  ended: now,
});
export function meters(a: Sample, b: Sample) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, h)));
}
export function addSamples(a: Activity, batch: Sample[]): Activity {
  if (a.status !== "recording") return a;
  const segment = a.segments[a.segments.length - 1];
  const points = [...segment.points];
  for (const p of [...batch].sort((x, y) => x.timestamp - y.timestamp)) {
    if (
      ![p.latitude, p.longitude, p.timestamp].every(Number.isFinite) ||
      Math.abs(p.latitude) > 90 ||
      Math.abs(p.longitude) > 180 ||
      p.mocked ||
      p.timestamp < segment.start ||
      p.accuracy === null ||
      !Number.isFinite(p.accuracy) ||
      p.accuracy < 0 ||
      p.accuracy > 40
    )
      continue;
    const previous = points[points.length - 1];
    if (previous) {
      const seconds = (p.timestamp - previous.timestamp) / 1000;
      if (seconds <= 0) continue;
      const distance = meters(previous, p);
      if (
        seconds <= 30 &&
        (distance <
          Math.max(
            3,
            Math.min(12, (p.accuracy + (previous.accuracy ?? 0)) / 2),
          ) ||
          distance / seconds > 12)
      )
        continue;
    }
    points.push(p);
  }
  return points.length === segment.points.length
    ? a
    : { ...a, segments: [...a.segments.slice(0, -1), { ...segment, points }] };
}
export function statistics(a: Activity, now = Date.now()) {
  let distance = 0,
    moving = 0,
    gain = 0,
    hasAltitude = false,
    splitTime = 0,
    currentPace: number | null = null;
  const splits: number[] = [],
    lines: Sample[][] = [];
  for (const segment of a.segments) {
    let last: Sample | undefined,
      line: Sample[] = [];
    for (const p of segment.points) {
      const seconds = last ? (p.timestamp - last.timestamp) / 1000 : 0;
      if (!last || seconds > 30) {
        line = [];
        lines.push(line);
        currentPace = null;
      } else {
        const d = meters(last, p);
        while ((splits.length + 1) * 1000 <= distance + d && d > 0) {
          const at =
            moving + (seconds * ((splits.length + 1) * 1000 - distance)) / d;
          splits.push(at - splitTime);
          splitTime = at;
        }
        distance += d;
        moving += seconds;
        if (d >= 10) currentPace = (seconds * 1000) / d;
        if (
          last.altitude !== null &&
          p.altitude !== null &&
          last.altitudeAccuracy !== null &&
          p.altitudeAccuracy !== null &&
          last.altitudeAccuracy <= 10 &&
          p.altitudeAccuracy <= 10
        ) {
          hasAltitude = true;
          const rise = p.altitude - last.altitude;
          if (rise >= 3) gain += rise;
        }
      }
      line.push(p);
      last = p;
    }
  }
  return {
    distance,
    moving,
    elapsed: Math.max(0, ((a.ended ?? now) - a.started) / 1000),
    pace: distance > 0 ? (moving * 1000) / distance : null,
    currentPace,
    splits,
    lines,
    gain: hasAltitude ? gain : null,
  };
}
export const clock = (time: number | null) =>
  time === null || !Number.isFinite(time) || time < 0
    ? "--"
    : Math.floor(time / 60) +
      ":" +
      String(Math.floor(time % 60)).padStart(2, "0");
export function save(activity: Activity, name: string): Activity {
  if (activity.status !== "finishing") return activity;
  const { lines: _lines, ...metrics } = statistics(activity);
  return {
    ...activity,
    status: "saved",
    name: name.trim() || undefined,
    metrics,
  };
}
