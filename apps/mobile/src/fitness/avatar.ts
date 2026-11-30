import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useAuth, supabase } from "../auth";
import { useSession } from "../session";

const bucket = "funrun-avatars";
const urls = new Map<string, { record: AvatarRecord; expires: number }>();
const requests = new Map<string, Promise<AvatarRecord>>();
type AvatarRecord = { supported: boolean; path: string | null; uri?: string };
let revision = 0;
const listeners = new Set<(value: number) => void>();
function invalidate() {
  revision++;
  urls.clear();
  listeners.forEach((cb) => cb(revision));
}

async function resolveAvatar(key: string, id: string, token: string) {
  const cached = urls.get(key);
  if (cached && cached.expires > Date.now()) return cached.record;
  const running = requests.get(key);
  if (running) return running;
  const generation = revision;
  const request = (async (): Promise<AvatarRecord> => {
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 8000);
    const { data, error } = await supabase!
      .rpc("funrun_avatar_path", { p_athlete: id })
      .setHeader("Authorization", "Bearer " + token)
      .abortSignal(abort.signal)
      .then((value) => {
        clearTimeout(timeout);
        return value;
      });
    if (error) return { supported: false, path: null };
    const path = typeof data === "string" ? data : null;
    const uri = path
      ? (await supabase!.storage.from(bucket).createSignedUrl(path, 300)).data
          ?.signedUrl
      : undefined;
    const record = { supported: true, path, uri };
    if (generation === revision) {
      if (urls.size >= 100) urls.delete(urls.keys().next().value!);
      urls.set(key, {
        record,
        expires: Date.now() + (path && !uri ? 15000 : 240000),
      });
    }
    return record;
  })().finally(() => requests.delete(key));
  requests.set(key, request);
  return request;
}

export function useAvatar(athlete?: string) {
  const { session } = useAuth();
  const { demo } = useSession();
  const token = session?.access_token;
  const key =
    athlete && session && !demo && supabase
      ? session.user.id + ":" + athlete
      : "";
  const [entry, set] = useState<{ key: string; record: AvatarRecord }>();
  const [version, change] = useState(revision);
  useEffect(() => {
    listeners.add(change);
    return () => {
      listeners.delete(change);
    };
  }, []);
  useEffect(() => {
    if (!key || !athlete || !token) return;
    let live = true;
    const refresh = () =>
      void resolveAvatar(key, athlete, token)
        .then((record) => {
          if (live) set({ key, record });
        })
        .catch(() => {});
    refresh();
    const timer = setInterval(refresh, 240000);
    const visibility = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      live = false;
      clearInterval(timer);
      visibility.remove();
    };
  }, [key, athlete, token, version]);
  const refresh = useCallback(() => {
    if (key) urls.delete(key);
    change((v) => v + 1);
  }, [key]);
  const fresh = async () => {
    if (!key || !athlete || !token) return;
    urls.delete(key);
    return resolveAvatar(key, athlete, token).then((value) => {
      set({ key, record: value });
      return value.uri;
    });
  };
  return {
    record: entry?.key === key ? entry.record : undefined,
    refresh,
    fresh,
    scope: key,
  };
}

export const clearAvatarCache = invalidate;

export async function saveAvatar(
  actor: string,
  token: string,
  prior: string | null,
  jpeg: ArrayBuffer | null,
) {
  if (!supabase) throw Error("Profile photos are unavailable.");
  const files = supabase.storage.from(bucket);
  const path = jpeg
    ? actor +
      "/" +
      Date.now() +
      "-" +
      Math.floor(Math.random() * 0x100000000).toString(16) +
      ".jpg"
    : null;
  if (path && jpeg) {
    const { error } = await files.upload(path, jpeg, {
      contentType: "image/jpeg",
      upsert: false,
    });
    if (error) throw Error("Could not upload the photo. Try again.");
  }
  // Storage denies deleting the currently registered avatar even if the RPC
  // committed just before its response was lost.
  let committed = false;
  try {
    const response = await supabase
      .rpc("funrun_set_avatar", { p_path: path, p_expected: prior })
      .setHeader("Authorization", "Bearer " + token);
    if (response.error)
      throw Error("Could not update the profile photo. Refresh and try again.");
    committed = true;
    invalidate();
  } finally {
    const obsolete = committed ? prior : path;
    if (obsolete) void files.remove([obsolete]).catch(() => {});
  }
}
