import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Label, Page, State, useUiStyles } from "../../src/ui";
import { useSession } from "../../src/session";
import { demoTerritories } from "../../src/demo/fixtures";

import { useColors } from "../../src/appearance";

import { useGame } from "../../src/demo/context";
import { distanceFor } from "../../src/demo/game";
import RunningMap from "../../src/maps/RunningMap";
import { CaptureSetting, ChallengeSetup } from "../../src/conquest/ui";
export default function Go() {
  const c = useColors();
  const styles = useUiStyles();
  const { demo, pulse } = useSession();
  const { territory: id } = useLocalSearchParams<{ territory?: string }>();
  const territory = demo ? demoTerritories.find((t) => t.id === id) : undefined;
  const [s, dispatch] = useGame();
  const target = territory ?? demoTerritories[0];
  const kind =
    target.id === "demo-grove" && s.defense === "incoming"
      ? "Defense"
      : target.id === "demo-canal"
        ? "Claim"
        : "Attack";
  const blocked =
    (kind === "Claim" && s.owned.includes(target.id)) ||
    (kind === "Attack" &&
      (s.attack === target.id || s.owned.includes(target.id)));
  const [mode, setMode] = useState<"Run" | "Walk">("Run");
  if (!demo)
    return (
      <Page title="GO" compact>
        <View style={{ height: 240 }}>
          <RunningMap />
        </View>
        <Label>
          Record a run or walk anywhere outdoors. Your route and activity stay
          on this device unless you opt into territory gameplay.
        </Label>
        <CaptureSetting />
        <ChallengeSetup />
        <Button
          label="Set up a run or walk"
          onPress={() => router.push("/record")}
        />
      </Page>
    );
  return (
    <Page
      eyebrow="GO / CHALLENGE SETUP"
      title={demo ? target.name : "Run setup"}
    >
      <View style={{ flexDirection: "row", gap: 12 }}>
        {(["Run", "Walk"] as const).map((value) => (
          <Button
            key={value}
            label={value}
            secondary={mode !== value}
            onPress={() => {
              setMode(value);
              pulse();
            }}
          />
        ))}
      </View>
      <View style={{ paddingVertical: 24 }}>
        <Label style={styles.muted}>
          {territory ? "Example target distance" : "Default claim distance"}
        </Label>
        <Label style={styles.metric}>
          {distanceFor(kind) / 1000}
          <Label style={{ fontSize: 24 }}> km</Label>
        </Label>
        <Label style={{ color: c.lime }}>
          {mode} · distance + geographical coverage
        </Label>
      </View>
      <Label>
        Stay on public paths. Stop somewhere safe before using your phone.
      </Label>
      {demo ? (
        <>
          <Label>{kind} · Simulated GPS ready</Label>
          <Button
            disabled={blocked}
            label={blocked ? "Challenge resolved" : "Start practice"}
            onPress={() => {
              dispatch({ type: "start", kind, id: target.id, mode });
              router.push("/activity");
            }}
          />
        </>
      ) : (
        <>
          <State
            kind="unavailable"
            detail="Live GPS recording is unavailable. Enter practice from Explore to try a simulated activity."
          />
          <Button label="Recording unavailable" disabled onPress={() => {}} />
        </>
      )}
      <Button
        secondary
        label="Return to Explore"
        onPress={() => router.navigate("/(tabs)/explore")}
      />
      <Button
        secondary
        label="Location and safety details"
        onPress={() => router.push("/flow/privacy-safety")}
      />
    </Page>
  );
}
