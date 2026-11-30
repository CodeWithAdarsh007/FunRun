import * as Location from "expo-location";
import * as Tasks from "expo-task-manager";
import { addSamples, readyFix, type Sample } from "./model";
import { change } from "./storage";
const task = "funrun-record-gps-v1";
const options = {
  accuracy: Location.Accuracy.BestForNavigation,
  timeInterval: 1000,
  distanceInterval: 0,
};
let watcher: Location.LocationSubscription | undefined;
const samples = (fixes: Location.LocationObject[]) =>
  fixes.map((f) => ({ ...f.coords, timestamp: f.timestamp, mocked: f.mocked }));
Tasks.defineTask<{ locations: Location.LocationObject[] }>(
  task,
  async ({ data, error }) => {
    // While paused, the collector can still deliver late pre-pause fixes.
    // Only fixes measured inside a recording window reach the stored route.
    if (!error && data?.locations.length)
      await change((a) =>
        a?.background ? addSamples(a, samples(data.locations)) : a,
      );
  },
);
function requirePrecise(p: Location.LocationPermissionResponse) {
  if (!p.granted)
    throw Error(
      p.canAskAgain
        ? "Allow location to record an outdoor activity."
        : "Allow location in system settings and try again.",
    );
  if (p.android?.accuracy === "coarse" || p.ios?.accuracy === "reduced")
    throw Error(
      "Enable precise location in system settings for route recording.",
    );
}
export async function enable(background = false) {
  if (!(await Location.hasServicesEnabledAsync()))
    throw Error("Turn on location services and try again.");
  requirePrecise(await Location.requestForegroundPermissionsAsync());
  if (
    background &&
    !(await Location.requestBackgroundPermissionsAsync()).granted
  )
    throw Error(
      "Screen-off access was declined. You can still use foreground recording.",
    );
}
export async function watchReadiness(
  onFix: (fix: Sample) => void,
  onError: (error: Error) => void,
) {
  if (!(await Location.hasServicesEnabledAsync()))
    throw Error("Turn on location services and try again.");
  requirePrecise(await Location.getForegroundPermissionsAsync());
  const subscription = await Location.watchPositionAsync(
    options,
    (fix) => onFix(samples([fix])[0]),
    () =>
      onError(
        Error(
          "GPS updates were interrupted. Check location settings and try again.",
        ),
      ),
  );
  return () => subscription.remove();
}
export async function authorizedPosition() {
  const p = await Location.getForegroundPermissionsAsync();
  if (!p.granted || !(await Location.hasServicesEnabledAsync()))
    return undefined;
  const fix = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return samples([fix])[0];
}
export async function locate(): Promise<Sample> {
  await enable();
  const requested = Date.now();
  return new Promise((resolve, reject) => {
    let subscription: Location.LocationSubscription | undefined;
    let best: Sample | undefined;
    let done = false;
    const complete = (fix?: Sample) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      subscription?.remove();
      if (fix) resolve(fix);
      else
        reject(
          Error("Could not get a fresh GPS fix. Move outdoors and try again."),
        );
    };
    const timeout = setTimeout(() => complete(best), 10_000);
    void Location.watchPositionAsync(
      options,
      (location) => {
        if (location.timestamp < requested || location.mocked) return;
        const [fix] = samples([location]);
        if (!best || (fix.accuracy ?? Infinity) <= (best.accuracy ?? Infinity))
          best = fix;
        if (readyFix(fix)) complete(fix);
      },
      () => complete(best),
    ).then(
      (watch) => {
        if (done) watch.remove();
        else subscription = watch;
      },
      () => complete(best),
    );
  });
}
export async function finalPosition(
  cutoff: number,
): Promise<Sample | undefined> {
  return new Promise((resolve) => {
    const complete = (fix?: Sample) => {
      clearTimeout(timer);
      resolve(fix);
    };
    const timer = setTimeout(complete, 1000);
    void Location.getLastKnownPositionAsync({
      maxAge: 3000,
      requiredAccuracy: 30,
    }).then(
      (fix) => {
        complete(
          fix && fix.timestamp <= cutoff && fix.timestamp >= cutoff - 3000
            ? samples([fix])[0]
            : undefined,
        );
      },
      () => complete(),
    );
  });
}
export async function running(background: boolean) {
  return background ? Location.hasStartedLocationUpdatesAsync(task) : !!watcher;
}
export async function stop() {
  watcher?.remove();
  watcher = undefined;
  if (await Location.hasStartedLocationUpdatesAsync(task))
    await Location.stopLocationUpdatesAsync(task);
}
export async function collect(
  id: string,
  background: boolean,
  onError: () => void,
) {
  if (background) {
    await Location.startLocationUpdatesAsync(task, {
      ...options,
      deferredUpdatesDistance: 0,
      deferredUpdatesInterval: 0,
      showsBackgroundLocationIndicator: true,
      pausesUpdatesAutomatically: false,
      activityType: Location.ActivityType.Fitness,
      foregroundService: {
        notificationTitle: "FunRun activity in progress",
        notificationBody: "Open FunRun to manage your activity.",
      },
    });
  } else {
    watcher = await Location.watchPositionAsync(
      options,
      (f) => {
        void change((a) =>
          a?.id === id ? addSamples(a, samples([f])) : a,
        ).catch(onError);
      },
      onError,
    );
  }
}
