import React, { createContext, useContext, useEffect, useState } from "react";
import Storage from "@react-native-async-storage/async-storage";
import { mapStyles, type MapStyle } from "../maps/styles";
import type { Units } from "./model";

export type AppearanceMode = "Light" | "Dark" | "System";
type Countdown = 0 | 3 | 5 | 10;
const initial = {
  units: "km" as Units,
  appearance: "Dark" as AppearanceMode,
  countdown: 3 as Countdown,
  style: "Default" as MapStyle,
  territories: true,
  background: false,
};
type Prefs = typeof initial;
const key = "funrun.consumer-settings.v1";

const Context = createContext<{
  prefs: Prefs;
  update: (p: Partial<Prefs>) => void;
  ready: boolean;
}>({ prefs: initial, update: () => {}, ready: false });
export function PreferencesProvider({ children }: React.PropsWithChildren) {
  const [prefs, set] = useState(initial),
    [ready, load] = useState(false);
  useEffect(() => {
    let live = true;
    void Storage.getItem(key)
      .then((json) => {
        if (!live || !json) return;
        const p = JSON.parse(json) as Partial<Prefs>;
        set({
          appearance:
            p.appearance === "Light" || p.appearance === "System"
              ? p.appearance
              : "Dark",
          units: p.units === "mi" ? "mi" : "km",
          countdown:
            p.countdown === 0 || p.countdown === 5 || p.countdown === 10
              ? p.countdown
              : 3,
          style:
            p.style && Object.hasOwn(mapStyles, p.style) ? p.style : "Default",
          territories: p.territories !== false,
          background: p.background === true,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (live) load(true);
      });
    return () => {
      live = false;
    };
  }, []);
  function update(p: Partial<Prefs>) {
    const next = { ...prefs, ...p };
    set(next);
    void Storage.setItem(key, JSON.stringify(next)).catch(() => {});
  }
  return (
    <Context.Provider value={{ prefs, update, ready }}>
      {children}
    </Context.Provider>
  );
}
export const usePreferences = () => useContext(Context);
