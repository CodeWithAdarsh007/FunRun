import React, { createContext, useContext, useState } from "react";
import * as Haptics from "expo-haptics";

interface Session {
  demo: boolean;
  setDemo: (value: boolean) => void;
  haptics: boolean;
  setHaptics: (value: boolean) => void;
  pulse: () => void;
}
const Context = createContext<Session | null>(null);
export const demoAllowed = () =>
  __DEV__ && process.env.EXPO_PUBLIC_DEMO_ENABLED === "true";
export function SessionProvider({ children }: React.PropsWithChildren) {
  const [demo, updateDemo] = useState(false);
  const [haptics, setHaptics] = useState(true);
  return (
    <Context.Provider
      value={{
        demo,
        setDemo: (value) => updateDemo(value && demoAllowed()),
        haptics,
        setHaptics,
        pulse: () => {
          if (haptics) void Haptics.selectionAsync().catch(() => {});
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("SessionProvider missing");
  return value;
}
