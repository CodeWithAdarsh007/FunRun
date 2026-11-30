import React, { useEffect, useState } from "react";
import { View } from "react-native";
import Storage from "@react-native-async-storage/async-storage";
import Svg, { Path, Circle } from "react-native-svg";
import { useAuth } from "../auth";
import { useSocial } from "../social/context";
import { Label } from "../ui";

import { useColors } from "../appearance";
import { activityMilestones, type Fact } from "./model";

export interface Achievement {
  id: string;
  name: string;
  detail: string;
  date?: number;
  progress: number;
  competitive?: boolean;
}
export function useAchievements(facts: Fact[]) {
  const { session, loading } = useAuth();
  const owner = session?.user.id ?? "guest";
  const { social } = useSocial();
  const key = "funrun.achievements.v1." + owner;
  const [archive, setArchive] = useState<{
    key: string;
    dates: Record<string, number>;
  }>();
  const local = activityMilestones(facts);
  useEffect(() => {
    if (loading) return;
    let live = true;
    void Storage.getItem(key)
      .then((raw) => {
        if (live)
          setArchive({
            key,
            dates: raw ? (JSON.parse(raw) as Record<string, number>) : {},
          });
      })
      .catch(() => {
        if (live) setArchive({ key, dates: {} });
      });
    return () => {
      live = false;
    };
  }, [key, loading]);
  const eligible = JSON.stringify(
    Object.fromEntries(
      local.flatMap(({ id, date }) => (date === undefined ? [] : [[id, date]])),
    ),
  );
  useEffect(() => {
    if (archive?.key !== key) return;
    const next = { ...archive.dates };
    let changed = false;
    for (const [id, date] of Object.entries(
      JSON.parse(eligible) as Record<string, number>,
    )) {
      if (next[id] === undefined || date < next[id]) {
        next[id] = date;
        changed = true;
      }
    }
    if (changed) {
      setArchive({ key, dates: next });
      void Storage.setItem(key, JSON.stringify(next)).catch(() => {});
    }
  }, [eligible, key, archive]);
  const c = social?.competitive;
  const parse = (value?: string | null) =>
    value ? Date.parse(value) : undefined;
  const competitive: Achievement[] = [
    {
      id: "ground",
      name: "Ground Breaker",
      detail: "Capture your first verified territory",
      date: parse(c?.first),
      progress: c?.first ? 1 : 0,
    },
    {
      id: "explorer",
      name: "Explorer",
      detail: "Capture five distinct territories",
      date: parse(c?.fifth),
      progress: Math.min(1, (c?.claims ?? 0) / 5),
    },
    {
      id: "guardian",
      name: "Guardian",
      detail: "Successfully defend a territory",
      date: parse(c?.guardian),
      progress: c?.guardian ? 1 : 0,
    },
    {
      id: "conqueror",
      name: "Conqueror",
      detail: "Take ownership after a rival defense window ends",
      date: parse(c?.conqueror),
      progress: c?.conqueror ? 1 : 0,
    },
  ].map((a) => ({ ...a, competitive: true }));
  return [
    ...local.map((a) => {
      const date =
        archive?.key === key ? (archive.dates[a.id] ?? a.date) : a.date;
      return { ...a, date, progress: date !== undefined ? 1 : a.progress };
    }),
    ...competitive,
  ] as Achievement[];
}
export function Badge({ badge }: { badge: Achievement }) {
  const colors = useColors();
  const unlocked = badge.date !== undefined;
  const tint = unlocked ? colors.lime : colors.secondary;
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
        paddingVertical: 8,
      }}
    >
      <Svg
        width={44}
        height={47}
        viewBox="0 0 44 47"
        accessibilityLabel={unlocked ? "Unlocked badge" : "Locked badge"}
      >
        <Path
          d="M22 3 40 9v13c0 9-9 17-18 22C13 39 4 31 4 22V9z"
          fill={colors.navy}
          stroke={tint}
          strokeWidth={1.5}
        />
        {badge.competitive ? (
          <Path
            d="m12 24 6 5 13-13m-11 6 4 2"
            fill="none"
            stroke={tint}
            strokeWidth={2.5}
          />
        ) : (
          <>
            <Circle cx={27} cy={15} r={2.5} fill={tint} />
            <Path
              d="m19 18 5 2 4 5 6-2m-10-3-4 7 6 4-2 7m-4-11-5 4-6-1"
              stroke={tint}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}
      </Svg>
      <View style={{ flex: 1 }}>
        <Label>{badge.name}</Label>
        <Label style={{ color: colors.secondary, fontSize: 12 }}>
          {badge.detail}
        </Label>
        <Label style={{ fontSize: 12 }}>
          {unlocked
            ? new Date(badge.date!).toLocaleDateString()
            : Math.floor(badge.progress * 100) + "% complete"}
        </Label>
      </View>
    </View>
  );
}
