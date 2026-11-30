import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Label, Page, State, useUiStyles } from "../../src/ui";
import { useSession } from "../../src/session";

import { useColors } from "../../src/appearance";

import { useGame } from "../../src/demo/context";
import { useConquest } from "../../src/conquest/context";
import {
  ChallengeActions,
  ChallengeEditor,
  TerritoryDetails,
} from "../../src/conquest/ui";
import { formatArea } from "../../src/conquest/geometry";
import { ConquestPractice } from "../../src/conquest/Practice";
import { Avatar, Tabs } from "../../src/fitness/ui";
import { CommunityChallenges } from "../../src/community/CommunityChallenges";

const sections = ["Challenges", "Territories", "Rankings"] as const;
export default function Arena() {
  const c = useColors();
  const styles = useUiStyles();
  const [s] = useGame();
  const { demo } = useSession();
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
  const [section, setSection] =
    useState<(typeof sections)[number]>("Challenges");
  const params = useLocalSearchParams<{ section?: string }>();
  useEffect(() => {
    if (params.section === "Territories") {
      setSection("Territories");
      router.setParams({ section: undefined });
    }
  }, [params.section]);
  const game = useConquest();
  const home = game.home;
  const defense = home?.challenges.find(
    (territory) => territory.mine && territory.state === "contested",
  );
  const eventNames = {
    claimed: "Territory captured",
    challenge_set: "Challenge updated",
    contested: "Defense window opened",
    defended: "Defense succeeded",
    transferred: "Ownership transferred",
  };
  return (
    <Page title="Arena" compact>
      {!demo ? (
        <>
          <Tabs values={sections} value={section} onChange={setSection} />
          {defense && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open active defenses"
              onPress={() => setSection("Territories")}
              style={{
                minHeight: 48,
                justifyContent: "center",
                padding: 10,
                borderLeftWidth: 3,
                borderColor: c.coral,
                backgroundColor: c.navy,
              }}
            >
              <Label
                style={{ color: c.coral }}
                accessibilityLiveRegion="polite"
              >
                Territory under attack · {defense.name}
              </Label>
              {defense.deadline && (
                <Label style={styles.muted}>
                  Defend by {new Date(defense.deadline).toLocaleString()}
                </Label>
              )}
            </Pressable>
          )}
          {section === "Challenges" && <CommunityChallenges />}
          {section !== "Challenges" && !game.actor && (
            <State
              kind="empty"
              detail="Sign in to capture territory and join challenges."
            />
          )}
          {section !== "Challenges" && game.actor && !home && (
            <Label>{game.error ?? "Loading territories and challenges…"}</Label>
          )}
          {section === "Territories" && home && (
            <>
              {!!game.error && (
                <Label>{game.error} Showing the last loaded results.</Label>
              )}
              <Label style={styles.subheading}>Active challenges</Label>
              {!home.challenges.length && (
                <Label>No active attacks or defenses.</Label>
              )}
              {home.challenges.map((territory) => (
                <View key={territory.id} style={{ gap: 4 }}>
                  <TerritoryDetails territory={territory} />
                  <ChallengeActions territory={territory} />
                </View>
              ))}
              <Label style={styles.subheading}>My territories</Label>
              <Label>
                {home.stats.count} owned · {formatArea(home.stats.areaM2)}
              </Label>
              {!home.territories.length && (
                <Label>Enable territory capture in GO to get started.</Label>
              )}
              {home.territories.map((territory) => (
                <View key={territory.id}>
                  <Label>
                    {territory.name} · {formatArea(territory.areaM2)}
                  </Label>
                  <ChallengeEditor
                    key={territory.name + territory.targetM}
                    territory={territory}
                  />
                </View>
              ))}
              {!!home.events.length && (
                <>
                  <Label style={styles.subheading}>
                    Recent conquest events
                  </Label>
                  {home.events.map((event) => (
                    <Label key={event.id}>
                      {eventNames[event.kind]} · {event.name}
                    </Label>
                  ))}
                </>
              )}
            </>
          )}
          {section === "Rankings" && home && (
            <>
              {!!game.error && (
                <Label>{game.error} Showing the last loaded results.</Label>
              )}
              <Label style={styles.subheading}>Territory leaderboard</Label>
              {!home.leaderboard.length && (
                <Label>No captured territory yet.</Label>
              )}
              {!!home.leaderboard.length &&
                !home.leaderboard.some((entry) => entry.mine) && (
                  <Label>You are unranked.</Label>
                )}
              {home.leaderboard.map((entry) => (
                <View
                  key={entry.rank}
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Avatar
                    name={entry.name}
                    athlete={entry.avatarAthlete ?? undefined}
                    size={32}
                  />
                  <Label style={[{ flex: 1 }, entry.mine && { color: c.lime }]}>
                    {entry.rank}. {entry.name}
                    {entry.mine ? " (you)" : ""} · {entry.count} ·{" "}
                    {formatArea(entry.areaM2)}
                  </Label>
                </View>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <ConquestPractice />
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Button
              label="Incoming"
              secondary={tab !== "incoming"}
              onPress={() => setTab("incoming")}
            />
            <Button
              label="Outgoing"
              secondary={tab !== "outgoing"}
              onPress={() => setTab("outgoing")}
            />
          </View>
          {tab === "incoming" ? (
            <View
              style={{
                borderLeftWidth: 3,
                borderColor: c.coral,
                paddingLeft: 20,
                marginVertical: 24,
                gap: 18,
              }}
            >
              <Label style={{ color: c.coral }}>
                {s.defense === "incoming"
                  ? "Incoming attack"
                  : s.defense === "expired"
                    ? "Lost on expiry"
                    : "Defense completed"}
              </Label>
              <Label style={styles.subheading}>The grove</Label>
              <Label>5 km + eligible route coverage</Label>
              <Label style={styles.muted}>
                Practice battle · 24-hour defense window. Inspect the battle to
                defend or simulate expiry.
              </Label>
              <Button
                label="Inspect example battle"
                onPress={() => router.push("/arena-detail")}
              />
            </View>
          ) : s.attack ? (
            <Label>Active attack · East yard · awaiting defense</Label>
          ) : (
            <State
              kind="empty"
              detail="No outgoing example battles. Explore a rival territory to preview its challenge."
            />
          )}
        </>
      )}
      <Button
        secondary
        label="Explore territories"
        onPress={() => router.navigate("/(tabs)/explore")}
      />
    </Page>
  );
}
