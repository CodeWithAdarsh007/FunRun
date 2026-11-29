import React from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { BrandLogo } from "../../src/BrandLogo";
import { Label, Page } from "../../src/ui";
import { colors } from "../../src/theme";
import { useConquest } from "../../src/conquest/context";
import { formatArea } from "../../src/conquest/geometry";
import { useProfile } from "../../src/fitness/use-profile";
import { useFitness } from "../../src/fitness/use-fitness";
import { usePreferences } from "../../src/fitness/preferences";
import {
  ActivityRow,
  Avatar,
  Bars,
  IconAction,
  Metric,
  Section,
} from "../../src/fitness/ui";
import {
  distanceLabel,
  fitness,
  records,
  totals,
} from "../../src/fitness/model";
import { useSocial } from "../../src/social/context";
import { clock } from "../../src/running/model";

export default function Home() {
  const { facts, loaded, error } = useFitness();
  const {
    prefs: { units },
  } = usePreferences();
  const profile = useProfile();
  const { home } = useConquest();
  const { social } = useSocial();
  const name = social?.profile.name ?? profile?.name;
  const week = fitness(facts, "Week");
  const recordsView = records(facts);
  const weekRuns = totals(week.selected.filter(({ a }) => a.mode === "Run"));
  const claims =
    home?.events.filter((e) => e.kind === "claimed").slice(0, 2) ?? [];
  const change =
    week.previousWeek && week.distance > 0
      ? Math.round(
          (100 * (week.distance - week.previousWeek)) / week.previousWeek,
        )
      : undefined;
  return (
    <Page
      title="Home"
      header={
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <BrandLogo width={130} />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <IconAction
              label="Notifications"
              icon="bell"
              onPress={() => router.push("/notifications")}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Your profile"
              onPress={() => router.navigate("/(tabs)/you")}
            >
              <Avatar name={name} />
            </Pressable>
          </View>
        </View>
      }
    >
      <Label>{name ? "Hi, " + name : "Ready when you are."}</Label>
      <Section title="This week">
        <Label style={{ fontSize: 12, color: colors.secondary }}>
          {week.dateLabel}
        </Label>
        {error ? (
          <Label>Could not load activity history.</Label>
        ) : !loaded ? (
          <Label>Loading activities…</Label>
        ) : (
          <>
            {week.count ? (
              <>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  <Metric
                    label="Distance"
                    value={distanceLabel(week.distance, units)}
                  />
                  <Metric label="Moving time" value={clock(week.moving)} />
                  <Metric label="Activities" value={String(week.count)} />
                </View>
                <Bars values={week.series} units={units} />
                {!!week.previousWeek && (
                  <Label>
                    Previous week · {distanceLabel(week.previousWeek, units)}
                  </Label>
                )}
              </>
            ) : (
              <Label>
                Your next saved run or walk will start this week’s progress.
              </Label>
            )}
          </>
        )}
      </Section>
      {!!week.count && (
        <Section title="Insights">
          <Label>
            Active on {week.activeDays} {week.activeDays === 1 ? "day" : "days"}{" "}
            this week.
          </Label>
          {!!change && (
            <Label>
              {Math.abs(change)}% {change > 0 ? "more" : "less"} distance than
              last week.
            </Label>
          )}
          {weekRuns.count > 0 && recordsView.run > 0 && (
            <Label>
              Longest recorded run · {distanceLabel(recordsView.run, units)}
            </Label>
          )}
        </Section>
      )}
      {home && (
        <Section title="Your ground">
          <Label>
            {home.stats.count} territories · {formatArea(home.stats.areaM2)}{" "}
            owned
          </Label>
          {claims.map((entry) => (
            <Label key={entry.id}>Captured · {entry.name}</Label>
          ))}
          {home.challenges.some((t) => t.mine && t.state === "contested") && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate("/(tabs)/arena")}
            >
              <Label style={{ color: colors.violet }}>
                Your territory is under attack · Open Arena
              </Label>
            </Pressable>
          )}
        </Section>
      )}
      {!!social?.feed.length && (
        <Section title="Friends">
          {social.feed.slice(0, 2).map((item) => (
            <Label key={item.actor + ":" + item.id}>
              {item.name} · {item.title} · {distanceLabel(item.distance, units)}
            </Label>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate("/(tabs)/crew")}
          >
            <Label style={{ color: colors.lime }}>Open Crew</Label>
          </Pressable>
        </Section>
      )}
      <Section title="Recent activities">
        {!facts.length && loaded && !error && (
          <Label>No saved activities yet.</Label>
        )}
        {facts.slice(0, 3).map((item) => (
          <ActivityRow key={item.a.id} item={item} units={units} />
        ))}
        {!!facts.length && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/local-history")}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Label style={{ color: colors.lime }}>View all activities</Label>
          </Pressable>
        )}
      </Section>
    </Page>
  );
}
