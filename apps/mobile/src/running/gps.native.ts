import * as Location from "expo-location";
import * as Tasks from "expo-task-manager";
import { addSamples } from "./model";
import { change } from "./storage";
const task = "funrun-record-gps-v1";
const options = {
  accuracy: Location.Accuracy.High,
  timeInterval: 2000,
  distanceInterval: 3,
};
let watcher: Location.LocationSubscription | undefined;
const samples = (fixes: Location.LocationObject[]) =>
  fixes.map((f) => ({ ...f.coords, timestamp: f.timestamp, mocked: f.mocked }));
Tasks.defineTask<{ locations: Location.LocationObject[] }>(
  task,
  async ({ data, error }) => {
    if (!error && data?.locations.length)
      await change((a) =>
        a?.background ? addSamples(a, samples(data.locations)) : a,
      );
  },
);
export async function enable(background = false) {
  if (!(await Location.hasServicesEnabledAsync()))
    throw Error("Turn on location services and try again.");
  const p = await Location.requestForegroundPermissionsAsync();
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
  if (
    background &&
    !(await Location.requestBackgroundPermissionsAsync()).granted
  )
    throw Error(
      "Screen-off access was declined. You can still use foreground recording.",
    );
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
export async function locate() {
  await enable();
  const f = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });
  return samples([f])[0];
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
      showsBackgroundLocationIndicator: true,
      pausesUpdatesAutomatically: false,
      activityType: Location.ActivityType.Fitness,
      foregroundService: {
        notificationTitle: "FunRun is recording",
        notificationBody: "Return to FunRun to pause or finish.",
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
