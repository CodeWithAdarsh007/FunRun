import { addSamples, type Sample } from "./model";
import { change } from "./storage";
let watcher: number | undefined;
const settings: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};
function service() {
  if (!globalThis.isSecureContext || !globalThis.navigator?.geolocation)
    throw Error(
      "Location needs an HTTPS page or localhost and a supported browser.",
    );
  return navigator.geolocation;
}
function sample({ coords, timestamp }: GeolocationPosition): Sample {
  return {
    latitude: coords.latitude,
    longitude: coords.longitude,
    accuracy: coords.accuracy,
    altitude: coords.altitude,
    altitudeAccuracy: coords.altitudeAccuracy,
    speed: coords.speed,
    timestamp,
  };
}
function locationError(error: GeolocationPositionError) {
  return Error(
    error.code === 1
      ? "Allow location in browser site settings and try again."
      : "Could not get a GPS fix. Move outside or check location services.",
  );
}
export async function locate(): Promise<Sample> {
  return new Promise((resolve, reject) =>
    service().getCurrentPosition(
      (fix) => resolve(sample(fix)),
      (e) => reject(locationError(e)),
      settings,
    ),
  );
}
export async function watchReadiness(
  onFix: (fix: Sample) => void,
  onError: (error: Error) => void,
) {
  const source = service();
  const subscription = source.watchPosition(
    (fix) => onFix(sample(fix)),
    (error) => {
      if (error.code === 1) onError(locationError(error));
    },
    settings,
  );
  return () => source.clearWatch(subscription);
}
export async function enable(background = false) {
  if (background) throw Error("Screen-off recording requires the native app.");
  await locate();
}
export async function stop() {
  if (watcher !== undefined) {
    service().clearWatch(watcher);
    watcher = undefined;
  }
}
export async function running(_background: boolean) {
  return watcher !== undefined;
}
export async function finalPosition(
  _cutoff: number,
): Promise<Sample | undefined> {
  // The browser watcher delivers fixes directly and has no cached-fix API.
  return undefined;
}
export async function collect(
  id: string,
  background: boolean,
  onError: () => void,
) {
  if (background) throw Error("Screen-off recording requires the native app.");
  await stop();
  watcher = service().watchPosition(
    (fix) => {
      void change((a) =>
        a?.id === id ? addSamples(a, [sample(fix)]) : a,
      ).catch(onError);
    },
    onError,
    settings,
  );
}
export async function authorizedPosition(): Promise<Sample | undefined> {
  try {
    const status = await navigator.permissions.query({ name: "geolocation" });
    if (status.state === "granted") return await locate();
  } catch {
    /* unsupported or temporarily unavailable */
  }
}
