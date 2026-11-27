import type { Activity } from "./model";
export async function draft(): Promise<Activity | null> {
  return null;
}
export async function history(): Promise<Activity[]> {
  return [];
}
export async function change(
  _update: (a: Activity | null) => Activity | null,
): Promise<Activity | null> {
  throw Error("Use a native build to record activities");
}
