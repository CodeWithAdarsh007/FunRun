import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button, Label, Page, State, styles } from "../../src/ui";
import { useSession } from "../../src/session";
import { demoTerritories } from "../../src/demo/fixtures";
import { colors as c } from "../../src/theme";

export default function Go() {
  const { demo, pulse } = useSession();
  const { territory: id } = useLocalSearchParams<{ territory?: string }>();
  const territory = demo ? demoTerritories.find((t) => t.id === id) : undefined;
  const [mode, setMode] = useState<"Run" | "Walk">("Run");
  return (
    <Page eyebrow="GO / CHALLENGE SETUP" title={territory?.name ?? "Run setup"}>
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
          {territory ? territory.challengeDistanceM / 1000 : 5}
          <Label style={{ fontSize: 24 }}> km</Label>
        </Label>
        <Label style={{ color: c.lime }}>
          {mode} · distance + geographical coverage
        </Label>
      </View>
      <Label>
        Stay on public paths. Stop somewhere safe before using your phone.
      </Label>
      <State
        kind="unavailable"
        detail="GPS recording is not implemented in Task 001. No location is collected and no activity can be submitted."
      />
      <Button label="Recording unavailable" disabled onPress={() => {}} />
      <Button
        secondary
        label="Location and safety details"
        onPress={() => router.push("/flow/privacy-safety")}
      />
    </Page>
  );
}
