import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import { useAuth, supabase } from "../auth";
import { useSession } from "../session";
import type { Fact } from "../fitness/model";
import { clearAvatarCache } from "../fitness/avatar";

export interface Athlete {
  id: string;
  name: string;
  username: string | null;
  bio: string;
  discoverable: boolean;
  requests: boolean;
}
export interface Connection {
  id: string;
  name: string;
  username: string | null;
  bio: string;
  state: "incoming" | "outgoing" | "accepted";
  requestedAt: string;
  acceptedAt: string | null;
  requestedByMe: boolean;
}
export type FriendAction =
  "send" | "accept" | "decline" | "cancel" | "remove" | "block" | "unblock";
export interface SocialHome {
  profile: Athlete;
  friends: Connection[];
  blocked: { id: string; name: string }[];
  feed: {
    id: string;
    actor: string;
    name: string;
    title: string;
    mode: "Run" | "Walk";
    distance: number;
    moving: number;
    at: string;
  }[];
  sharedIds: string[];
  competitive: {
    claims: number;
    first: string | null;
    fifth: string | null;
    guardian: string | null;
    conqueror: string | null;
    largest: number | null;
  };
}
async function rpc<T>(token: string, name: string, args = {}) {
  if (!supabase) throw Error("Connection unavailable.");
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 12_000);
  try {
    const { data, error } = await supabase
      .rpc(name, args)
      .setHeader("Authorization", "Bearer " + token)
      .abortSignal(abort.signal);
    if (error?.code === "23505")
      throw Error("That username is already in use.");
    if (error?.code === "22023" || error?.code === "42501")
      throw Error(error.message);
    if (error) throw Error("This service is unavailable right now.");
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}
function useSocialState() {
  const { session, gate } = useAuth();
  const { demo } = useSession();
  const actor = demo || gate !== "open" ? undefined : session?.user.id;
  const token = actor ? session?.access_token : undefined;
  const [snapshot, setSnapshot] = useState<{
    actor: string;
    data?: SocialHome;
    error?: boolean;
  }>();
  const running = useRef<{ token: string; promise: Promise<boolean> }>(
    undefined,
  );
  const active = useRef(actor);
  active.current = actor;
  const refresh = useCallback(
    async (force = false) => {
      if (!actor || !token) return true;
      if (!force && running.current?.token === token)
        return running.current.promise;
      const work = rpc<SocialHome>(token, "funrun_social_home")
        .then((data) => {
          if (active.current === actor) setSnapshot({ actor, data });
          return true;
        })
        .catch(() => {
          if (active.current === actor)
            setSnapshot((old) => ({
              actor,
              data: old?.actor === actor ? old.data : undefined,
              error: true,
            }));
          return false;
        })
        .finally(() => {
          if (running.current?.promise === work) running.current = undefined;
        });
      running.current = { token, promise: work };
      return work;
    },
    [actor, token],
  );
  useEffect(() => {
    if (!actor) return;
    void refresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => sub.remove();
  }, [actor, refresh]);
  return {
    enabled: !!actor,
    social: snapshot?.actor === actor ? snapshot?.data : undefined,
    error: snapshot?.actor === actor && snapshot?.error,
    refresh,
    search: async (username: string) => {
      if (!token) throw Error("Sign in to find friends.");
      const value = await rpc<{
        rateLimited?: boolean;
        profile: Athlete | null;
      }>(token, "funrun_find_athlete", { p_username: username });
      if (value.rateLimited) throw Error("Try searching again in a minute.");
      return value.profile;
    },
    friend: async (id: string, action: FriendAction) => {
      if (!token) throw Error("Sign in to manage friends.");
      const value = await rpc<{ rateLimited?: boolean }>(
        token,
        "funrun_friend",
        { p_target: id, p_action: action },
      );
      if (value.rateLimited)
        throw Error("You reached the friend request limit for today.");
      clearAvatarCache();
      await refresh(true);
    },
    edit: async (p: Athlete) => {
      if (!token) throw Error("Sign in to edit your profile.");
      await rpc(token, "funrun_update_athlete", {
        p_name: p.name,
        p_username: p.username,
        p_bio: p.bio,
        p_visible: p.discoverable,
        p_requests: p.requests,
      });
      await refresh(true);
    },
    share: async ({ a, m }: Fact, on: boolean) => {
      if (!token || (a.owner !== actor && a.gameplay?.actor !== actor))
        throw Error("This activity is unavailable for sharing.");
      await rpc(token, "funrun_share_activity", {
        p_id: a.id,
        p_title: a.name ?? "Outdoor " + a.mode.toLowerCase(),
        p_mode: a.mode,
        p_distance_m: m.distance,
        p_moving_s: m.moving,
        p_share: on,
      });
      await refresh(true);
    },
  };
}
const Context = createContext<ReturnType<typeof useSocialState> | null>(null);
export function SocialProvider({ children }: React.PropsWithChildren) {
  return (
    <Context.Provider value={useSocialState()}>{children}</Context.Provider>
  );
}
export function useSocial() {
  const ctx = useContext(Context);
  if (!ctx) throw Error("SocialProvider is missing");
  return ctx;
}
