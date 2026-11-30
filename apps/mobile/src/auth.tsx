import "react-native-url-polyfill/auto";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, Platform } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import { createClient, processLock, type Session } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase =
  url?.startsWith("https://") && key?.startsWith("sb_publishable_")
    ? createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          storage: Storage,
          lock: processLock,
        },
      })
    : null;
export const permissionKey = (id: string) =>
  "funrun.permission-onboarding.v1." + id;
const guestKey = "funrun.guest-access.v1";
type Gate = "loading" | "welcome" | "account" | "open";
const Auth = createContext<{
  session: Session | null;
  loading: boolean;
  gate: Gate;
  enterGuest: () => Promise<void>;
  finishOnboarding: (id: string, notifications: string) => Promise<void>;
  forgetDeletedAccount: (id: string) => Promise<boolean>;
}>({
  session: null,
  loading: true,
  gate: "loading",
  enterGuest: async () => {},
  finishOnboarding: async () => {},
  forgetDeletedAccount: async () => false,
});
export function AuthProvider({ children }: React.PropsWithChildren) {
  const [session, set] = useState<Session | null>(null);
  const [loading, load] = useState(!!supabase);
  const [guest, setGuest] = useState<boolean>();
  const [onboarded, setOnboarded] = useState<{ id: string; done: boolean }>();
  const deleted = useRef(new Set<string>());
  const id = session?.user.id;
  useEffect(() => {
    let live = true;
    void Storage.getItem(guestKey)
      .then((value) => {
        if (live) setGuest(value === "yes");
      })
      .catch(() => {
        if (live) setGuest(false);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!id) {
      setOnboarded(undefined);
      return;
    }
    let live = true;
    void Storage.getItem(permissionKey(id))
      .then((value) => {
        if (live) setOnboarded({ id, done: value === "done" });
      })
      .catch(() => {
        if (live) setOnboarded({ id, done: false });
      });
    return () => {
      live = false;
    };
  }, [id]);
  const enterGuest = async () => {
    await Storage.setItem(guestKey, "yes");
    setGuest(true);
  };
  const finishOnboarding = async (userId: string, notifications: string) => {
    await Storage.multiSet([
      [permissionKey(userId), "done"],
      ["funrun.notification-preference." + userId, notifications],
    ]);
    setOnboarded({ id: userId, done: true });
  };
  const forgetDeletedAccount = async (userId: string) => {
    const auth = supabase?.auth;
    const active = await auth?.getSession();
    if (active?.data.session && active.data.session.user.id !== userId)
      return false;
    deleted.current.add(userId);
    const signedOut = await auth
      ?.signOut({ scope: "local" })
      .catch(() => undefined);
    if ((!signedOut || signedOut.error) && url) {
      // The server has confirmed deletion. Remove persisted auth state even
      // when the sign-out request itself was interrupted.
      const storageKey =
        "sb-" + new URL(url).hostname.split(".")[0] + "-auth-token";
      await Storage.multiRemove([
        storageKey,
        storageKey + "-user",
        storageKey + "-code-verifier",
      ]);
    }
    await Storage.removeItem(guestKey);
    setGuest(false);
    set((current) => (current?.user.id === userId ? null : current));
    return true;
  };
  const gate: Gate =
    loading || guest === undefined || (id && onboarded?.id !== id)
      ? "loading"
      : id
        ? onboarded?.done
          ? "open"
          : "account"
        : guest
          ? "open"
          : "welcome";
  useEffect(() => {
    if (!supabase) return;
    const auth = supabase.auth;
    const { data } = auth.onAuthStateChange((_event, value) => {
      set(value && deleted.current.has(value.user.id) ? null : value);
      load(false);
    });
    const refresh = (state: string) => {
      if (state === "active") void auth.startAutoRefresh();
      else void auth.stopAutoRefresh();
    };
    const sub =
      Platform.OS !== "web"
        ? AppState.addEventListener("change", refresh)
        : null;
    if (sub) refresh(AppState.currentState);
    return () => {
      data.subscription.unsubscribe();
      sub?.remove();
      if (sub) void auth.stopAutoRefresh();
    };
  }, []);
  return (
    <Auth.Provider
      value={{
        session,
        loading,
        gate,
        enterGuest,
        finishOnboarding,
        forgetDeletedAccount,
      }}
    >
      {children}
    </Auth.Provider>
  );
}
export const useAuth = () => useContext(Auth);
