import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Label, Page } from "../../src/ui";
import { useSession } from "../../src/session";
import { useConquest } from "../../src/conquest/context";
import { formatArea } from "../../src/conquest/geometry";
import { TerritoryDetails, ChallengeActions } from "../../src/conquest/ui";
import { useFitness } from "../../src/fitness/use-fitness";
import { usePreferences } from "../../src/fitness/preferences";
import { useProfile } from "../../src/fitness/use-profile";
import {
  ActivityRow,
  Avatar,
  IconAction,
  Metric,
  Section,
  Tabs,
} from "../../src/fitness/ui";
import { Analytics } from "../../src/fitness/Analytics";
import { distanceLabel, totals } from "../../src/fitness/model";
import { clock } from "../../src/running/model";
import { useAchievements, Badge } from "../../src/fitness/achievements";
import { useSocial } from "../../src/social/context";

export default function You() {
  const { demo } = useSession();
  const profile = useProfile();
  const { owner, facts, loaded } = useFitness();
  const {
    prefs: { units },
  } = usePreferences();
  const { home } = useConquest();
  const { social } = useSocial();
  const achievements = useAchievements(facts);
  const earned = achievements
    .filter((a) => a.date)
    .sort((a, b) => (b.date ?? 0) - (a.date ?? 0));
  const [tab, setTab] = useState<"Activities" | "Stats" | "Territories">(
    "Activities",
  );
  const { section } = useLocalSearchParams<{ section?: string }>();
  useEffect(() => {
    if (section === "Stats") {
      setTab("Stats");
      router.setParams({ section: undefined });
    }
  }, [section]);
  const all = totals(facts);
  return (
    <Page
      title="You"
      action={
        <IconAction
          label="Settings"
          icon="settings"
          onPress={() => router.push("/settings")}
        />
      }
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Avatar
          athlete={owner ?? undefined}
          name={social?.profile.name ?? profile?.name}
          size={62}
        />
        <View style={{ flex: 1 }}>
          <Label style={{ fontSize: 22 }}>
            {demo
              ? "Practice athlete"
              : (social?.profile.name ??
                profile?.name ??
                (owner ? "Your athlete profile" : "Guest athlete"))}
          </Label>
          {social?.profile.username && (
            <Label>@{social.profile.username}</Label>
          )}
          {social?.profile.bio ? <Label>{social.profile.bio}</Label> : null}
          {profile?.created ? (
            <Label>
              Member since{" "}
              {new Date(profile.created).toLocaleDateString(undefined, {
                month: "long",
                year: "numeric",
              })}
            </Label>
          ) : null}
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {loaded && (
          <>
            <Metric value={String(all.count)} label="Activities" />
            <Metric
              value={distanceLabel(all.distance, units)}
              label="Distance"
            />
            <Metric value={clock(all.moving)} label="Moving time" />
          </>
        )}
      </View>
      {social && (
        <Button
          secondary
          label={`${social.friends.length} friends · Add friends`}
          onPress={() => router.navigate("/(tabs)/crew")}
        />
      )}
      {owner && !demo && (
        <Button
          secondary
          label="Edit profile"
          onPress={() => router.push("/edit-profile")}
        />
      )}
      {!owner && !demo && (
        <Button
          label="Sign in"
          secondary
          onPress={() => router.push("/account")}
        />
      )}
      <Tabs
        values={["Activities", "Stats", "Territories"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Activities" && (
        <>
          {facts.slice(0, 6).map((item) => (
            <ActivityRow key={item.a.id} item={item} units={units} />
          ))}
          {loaded && !facts.length && <Label>No saved activities yet.</Label>}
          <Button
            secondary
            label="View activity history"
            onPress={() => router.push("/local-history")}
          />
        </>
      )}
      {tab === "Stats" && (
        <Analytics
          facts={facts}
          units={units}
          largest={social?.competitive.largest ?? undefined}
        />
      )}
      {tab === "Territories" && (
        <>
          {home ? (
            <>
              <Label>
                {home.stats.count} territories · {formatArea(home.stats.areaM2)}{" "}
                owned
              </Label>
              <Label>
                {home.stats.attacks} successful attacks · {home.stats.defenses}{" "}
                successful defenses
              </Label>
              {home.territories.map((t) => (
                <Section key={t.id} title="Territory">
                  <TerritoryDetails territory={t} />
                  <ChallengeActions territory={t} />
                </Section>
              ))}
            </>
          ) : (
            <Label>
              {owner
                ? "Territory results are unavailable right now."
                : "Sign in to claim and defend territory."}
            </Label>
          )}
        </>
      )}
      <Section title="Achievements">
        {earned.slice(0, 2).map((badge) => (
          <Badge key={badge.id} badge={badge} />
        ))}
        {!earned.length && (
          <Label>Save an activity to start earning badges.</Label>
        )}
        <Button
          label="View achievements"
          secondary
          onPress={() => router.push("/achievements")}
        />
      </Section>
    </Page>
  );
}
