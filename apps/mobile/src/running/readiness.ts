import { runCountdown } from "./countdown";
import {
  readinessAccuracy,
  readinessAge,
  readyFix,
  type Sample,
} from "./model";

export type ReadinessStatus = {
  state: "searching" | "ready" | "weak" | "unavailable";
  position?: Sample;
  message?: string;
};

type Watch = (
  onFix: (fix: Sample) => void,
  onError: (error: Error) => void,
) => Promise<() => void>;
const signalWait = 12_000;
const weakSignal = `No fresh GPS fix within ${readinessAccuracy} m. Move outdoors and try again.`;

// The same high-accuracy stream warms up, stays live through the countdown,
// and supplies the first measured point at or after GO.
export function setupReadiness(
  watch: Watch,
  update: (state: ReadinessStatus) => void,
) {
  let lifetime: object | undefined;
  let unsubscribe: (() => void) | undefined;
  let expiry: ReturnType<typeof setTimeout> | undefined;
  let latest: Sample | undefined;
  let position: Sample | undefined;
  const subscribers = new Set<(error?: Error) => void>();
  const emit = (error?: Error) => {
    for (const subscriber of subscribers) subscriber(error);
  };
  const clear = () => {
    lifetime = undefined;
    clearTimeout(expiry);
    unsubscribe?.();
    unsubscribe = undefined;
    latest = undefined;
    position = undefined;
  };
  const fresh = (after = -Infinity, now = Date.now()) =>
    readyFix(latest, now) && latest.timestamp >= after ? latest : undefined;

  function start() {
    if (lifetime) return;
    const token = {};
    lifetime = token;
    update({ state: "searching" });
    const fail = (error: Error) => {
      if (lifetime !== token) return;
      clear();
      update({ state: "unavailable", message: error.message });
      emit(error);
    };
    expiry = setTimeout(() => {
      if (lifetime === token && !fresh()) update({ state: "weak", position });
    }, signalWait);
    void watch((fix) => {
      if (
        lifetime !== token ||
        !readyFix(fix) ||
        (latest && fix.timestamp < latest.timestamp)
      )
        return;
      latest = position = fix;
      clearTimeout(expiry);
      expiry = setTimeout(
        () => {
          if (lifetime === token && !fresh())
            update({ state: "weak", position });
        },
        Math.max(0, fix.timestamp + readinessAge + 1 - Date.now()),
      );
      update({ state: "ready", position });
      emit();
    }, fail).then(
      (remove) => {
        if (lifetime === token) unsubscribe = remove;
        else remove();
      },
      (error: unknown) =>
        fail(
          error instanceof Error
            ? error
            : Error("Could not watch GPS. Try again."),
        ),
    );
  }

  function wait(
    signal: AbortSignal,
    after = -Infinity,
  ): Promise<Sample | undefined> {
    if (signal.aborted) return Promise.resolve(undefined);
    const available = fresh(after);
    if (available) return Promise.resolve(available);
    return new Promise((resolve, reject) => {
      const release = () => {
        clearTimeout(timer);
        signal.removeEventListener("abort", abort);
        subscribers.delete(onUpdate);
      };
      const abort = () => {
        release();
        resolve(undefined);
      };
      const onUpdate = (error?: Error) => {
        const fix = fresh(after);
        if (error || fix) {
          release();
          if (error) reject(error);
          else resolve(fix);
        }
      };
      const timer = setTimeout(() => onUpdate(Error(weakSignal)), signalWait);
      subscribers.add(onUpdate);
      signal.addEventListener("abort", abort, { once: true });
      start();
    });
  }

  return {
    fresh,
    wait,
    start,
    stop: () => {
      clear();
      emit(Error("GPS updates stopped. Try again."));
    },
  };
}

export async function waitForRecordingFix(
  gps: Pick<ReturnType<typeof setupReadiness>, "wait">,
  seconds: number,
  signal: AbortSignal,
  onTick: (count: number) => void,
  onGo: () => void,
) {
  if (
    !(await gps.wait(signal)) ||
    signal.aborted ||
    !(await runCountdown(seconds, signal, onTick)) ||
    signal.aborted
  )
    return;
  const cutoff = Date.now();
  onGo();
  const fix = await gps.wait(signal, cutoff);
  if (fix && !signal.aborted) return { fix, cutoff };
}
