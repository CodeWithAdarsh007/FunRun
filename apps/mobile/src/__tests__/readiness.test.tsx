import {
  setupReadiness,
  waitForRecordingFix,
  type ReadinessStatus,
} from "../running/readiness";
import { addSamples, started, statistics, type Sample } from "../running/model";

const initial = 1_800_000_000_000;
const point = (timestamp = Date.now(), accuracy = 8): Sample => ({
  latitude: 18,
  longitude: 72,
  timestamp,
  accuracy,
  speed: null,
  altitude: null,
  altitudeAccuracy: null,
});

function stream() {
  const update = jest.fn<void, [ReadinessStatus]>();
  const remove = jest.fn();
  let fix!: (fix: Sample) => void;
  let fault!: (error: Error) => void;
  const watch = jest.fn(async (onFix: typeof fix, onError: typeof fault) => {
    fix = onFix;
    fault = onError;
    return remove;
  });
  const gps = setupReadiness(watch, update);
  return {
    gps,
    watch,
    update,
    remove,
    emit: (sample = point()) => fix(sample),
    fault: (error: Error) => fault(error),
  };
}
beforeEach(() => jest.useFakeTimers({ now: initial }));
afterEach(() => jest.useRealTimers());

test("automatically replaces an expired fix without restarting the native watch", async () => {
  const { gps, watch, emit, update, remove } = stream();
  gps.start();
  await Promise.resolve();
  emit();
  expect(update).toHaveBeenLastCalledWith({
    state: "ready",
    position: point(),
  });
  await jest.advanceTimersByTimeAsync(5001);
  expect(update).toHaveBeenLastCalledWith(
    expect.objectContaining({ state: "weak" }),
  );
  const waiting = gps.wait(new AbortController().signal);
  emit(point(initial, 3));
  emit(point(Date.now() + 1, 3));
  emit({ ...point(Date.now(), 3), mocked: true });
  emit(point(Date.now(), 21));
  expect(gps.fresh()).toBeUndefined();
  emit(point(Date.now(), 20));
  await expect(waiting).resolves.toEqual(point(Date.now(), 20));
  expect(watch).toHaveBeenCalledTimes(1);
  gps.stop();
  expect(remove).toHaveBeenCalledTimes(1);
});

test.each([0, 3, 5, 10])(
  "%ss countdown uses exactly one measured fix at or after GO",
  async (seconds) => {
    const { gps, emit, watch } = stream();
    const controller = new AbortController();
    const tick = jest.fn();
    const go = jest.fn();
    gps.start();
    await jest.advanceTimersByTimeAsync(1);
    emit();
    await jest.advanceTimersByTimeAsync(1);
    const waiting = waitForRecordingFix(
      gps,
      seconds,
      controller.signal,
      tick,
      go,
    );
    await jest.advanceTimersByTimeAsync(seconds * 1000);
    expect(go).toHaveBeenCalledTimes(1);
    expect(tick.mock.calls.map(([n]) => n)).toEqual(
      seconds ? Array.from({ length: seconds + 1 }, (_, i) => seconds - i) : [],
    );
    const cutoff = Date.now();
    await jest.advanceTimersByTimeAsync(1000);
    emit(point(cutoff - 1));
    const first = point();
    emit(first);
    await expect(waiting).resolves.toEqual({ cutoff, fix: first });
    expect(watch).toHaveBeenCalledTimes(1);
    const activity = addSamples(
      started(seconds % 2 ? "Walk" : "Run", first.timestamp, seconds > 0),
      [point(cutoff - 1), first],
    );
    expect(activity.segments[0].points).toEqual([first]);
    expect(statistics(activity).distance).toBe(0);
    gps.stop();
  },
);

test("start with an expired fix waits before countdown, then shows waiting again at GO", async () => {
  const { gps, emit } = stream();
  gps.start();
  emit();
  await jest.advanceTimersByTimeAsync(5100);
  const tick = jest.fn();
  const signal = new AbortController().signal;
  const waiting = waitForRecordingFix(gps, 3, signal, tick, jest.fn());
  expect(tick).not.toHaveBeenCalled();
  emit();
  await jest.advanceTimersByTimeAsync(3000);
  expect(tick.mock.calls).toEqual([[3], [2], [1], [0]]);
  emit();
  await expect(waiting).resolves.toMatchObject({ fix: point() });
  gps.stop();
});

test("cancelling during countdown or at GO cannot start a recording", async () => {
  for (const until of [1000, 3000]) {
    const { gps, emit } = stream();
    gps.start();
    emit();
    const controller = new AbortController();
    const running = waitForRecordingFix(
      gps,
      3,
      controller.signal,
      jest.fn(),
      jest.fn(),
    );
    await jest.advanceTimersByTimeAsync(until);
    controller.abort();
    emit();
    await expect(running).resolves.toBeUndefined();
    gps.stop();
  }
});

test("wait failures time out with guidance and the live watch can recover", async () => {
  const { gps, emit, fault, watch } = stream();
  const signal = new AbortController().signal;
  const waiting = gps.wait(signal);
  const timed = expect(waiting).rejects.toThrow("No fresh GPS fix within 20 m");
  await jest.advanceTimersByTimeAsync(12000);
  await timed;
  emit();
  await expect(gps.wait(signal)).resolves.toEqual(point());
  expect(watch).toHaveBeenCalledTimes(1);
  fault(Error("Location permission denied"));
  const next = gps.wait(signal);
  fault(Error("Location permission denied"));
  await expect(next).rejects.toThrow("Location permission denied");
  gps.stop();
});
