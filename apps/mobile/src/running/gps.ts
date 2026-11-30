import type { Sample } from "./model";
export async function enable(_background = false) {
  throw Error(
    "Location recording requires the Android or iOS development build.",
  );
}
export async function authorizedPosition(): Promise<Sample | undefined> {
  return undefined;
}
export async function locate(): Promise<Sample> {
  await enable();
  throw Error("Location unavailable");
}
export async function watchReadiness(
  _onFix: (fix: Sample) => void,
  _onError: (error: Error) => void,
): Promise<() => void> {
  throw Error("Live location recording is unavailable on this platform.");
}
export async function running(_background: boolean) {
  return false;
}
export async function finalPosition(
  _cutoff: number,
): Promise<Sample | undefined> {
  return undefined;
}
export async function stop() {}
export async function collect(
  _id: string,
  _background: boolean,
  _onError: () => void,
) {
  await enable();
}
