import { useEffect, useState } from "react";
import Storage from "@react-native-async-storage/async-storage";
import { useAuth, supabase } from "../auth";
import { wasDeletedOnDevice } from "../deletion";

export function useProfile() {
  const { session } = useAuth();
  const id = session?.user.id;
  const [record, set] = useState<{
    id: string;
    name: string;
    created: string;
  }>();
  useEffect(() => {
    if (!id) return;
    const key = "funrun.profile-name." + id;
    let live = true,
      remote = false;
    void Storage.getItem(key)
      .then((v) => {
        if (live && !remote && v) set({ id, name: v, created: "" });
      })
      .catch(() => {});
    void supabase
      ?.from("profiles")
      .select("display_name,created_at")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (live && data && !wasDeletedOnDevice(id)) {
          remote = true;
          set({ id, name: data.display_name, created: data.created_at });
          void Storage.setItem(key, data.display_name).catch(() => {});
        }
      });
    return () => {
      live = false;
    };
  }, [id]);
  return record?.id === id ? record : undefined;
}
