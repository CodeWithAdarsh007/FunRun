import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import Storage from "@react-native-async-storage/async-storage";
import { wasDeletedOnDevice } from "../deletion";
import { useAuth } from "../auth";
import { useConquest } from "../conquest/context";
import { useSocial } from "../social/context";
import { useFitness } from "../fitness/use-fitness";
import { useAchievements } from "../fitness/achievements";

export const notificationOptions = {
  requests: "Incoming friend requests",
  accepted: "Accepted friend requests",
  attacks: "Territory attacks",
  reminders: "Defense deadline reminders",
  results: "Territory results",
  achievements: "Achievements",
} as const;
export type NoticeType = keyof typeof notificationOptions;
type Notice = {
  id: string;
  type: NoticeType;
  title: string;
  detail: string;
  time: number;
  link: "arena" | "crew" | "achievements";
};
export function useInbox() {
  const { session } = useAuth();
  const owner = session?.user.id ?? "guest";
  const key = "funrun.inbox.v1." + owner;
  const [data, set] = useState<{
    key: string;
    read: string[];
    disabled: NoticeType[];
  }>();
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void Storage.getItem(key)
        .then((value) => {
          if (!live) return;
          const record = value
            ? (JSON.parse(value) as { read: string[]; disabled: NoticeType[] })
            : { read: [], disabled: [] };
          set({ key, ...record });
        })
        .catch(() => {
          if (live) set({ key, read: [], disabled: [] });
        });
      return () => {
        live = false;
      };
    }, [key]),
  );
  const read = data?.key === key ? data.read : [];
  const disabled = data?.key === key ? data.disabled : [];
  const save = (nextRead: string[], nextDisabled: NoticeType[]) => {
    if (wasDeletedOnDevice(owner)) return;
    set({ key, read: nextRead, disabled: nextDisabled });
    void Storage.setItem(
      key,
      JSON.stringify({ read: nextRead, disabled: nextDisabled }),
    ).catch(() => {});
  };
  const { home } = useConquest();
  const { social } = useSocial();
  const { facts } = useFitness();
  const badges = useAchievements(facts);
  const notices: Notice[] = [];
  for (const event of home?.events ?? []) {
    const titles = {
      claimed: "Territory captured",
      challenge_set: "Attack challenge updated",
      contested: event.incoming
        ? "Territory under attack"
        : "Attack successful · defense started",
      defended: event.incoming
        ? "Territory defended by owner"
        : "Defense successful",
      transferred: event.incoming
        ? "Territory transferred"
        : "Territory conquered",
    };
    notices.push({
      id: "event:" + event.id,
      type: event.kind === "contested" ? "attacks" : "results",
      title: titles[event.kind],
      detail: event.name,
      time: Date.parse(event.at),
      link: "arena",
    });
  }
  for (const challenge of home?.challenges ?? []) {
    const deadline = challenge.deadline ? Date.parse(challenge.deadline) : 0;
    const left = deadline - Date.now();
    if (
      challenge.mine &&
      challenge.state === "contested" &&
      left > 0 &&
      left <= 3600000
    )
      notices.push({
        id: "deadline:" + challenge.id + ":" + deadline,
        type: "reminders",
        title: "Defense window closes within an hour",
        detail: challenge.name,
        time: deadline - 3600000,
        link: "arena",
      });
  }
  for (const friend of social?.friends ?? []) {
    if (friend.state === "incoming")
      notices.push({
        id: "request:" + friend.id + ":" + friend.requestedAt,
        type: "requests",
        title: "Friend request",
        detail: friend.name,
        time: Date.parse(friend.requestedAt),
        link: "crew",
      });
    if (friend.acceptedAt && friend.requestedByMe)
      notices.push({
        id: "accepted:" + friend.id + ":" + friend.acceptedAt,
        type: "accepted",
        title: "Friend request accepted",
        detail: friend.name,
        time: Date.parse(friend.acceptedAt),
        link: "crew",
      });
  }
  for (const badge of badges)
    if (badge.date !== undefined)
      notices.push({
        id: "badge:" + badge.id,
        type: "achievements",
        title: "Achievement unlocked",
        detail: badge.name,
        time: badge.date,
        link: "achievements",
      });
  return {
    notices: notices
      .filter((n) => !disabled.includes(n.type))
      .sort((a, b) => b.time - a.time),
    read,
    disabled,
    mark: (id: string) => save([...new Set([...read, id])], disabled),
    toggle: (type: NoticeType, on: boolean) =>
      save(
        read,
        on
          ? disabled.filter((d) => d !== type)
          : [...new Set([...disabled, type])],
      ),
  };
}
