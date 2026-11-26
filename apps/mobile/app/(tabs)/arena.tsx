import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Button, Label, Page, State, styles } from "../../src/ui";
import { useSession } from "../../src/session";
import { colors as c } from "../../src/theme";

export default function Arena() {
  const { demo } = useSession();
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
  return (
    <Page eyebrow="ARENA" title="Your challenges">
      <Label style={styles.muted}>
        Challenges live here. Every result needs verified activity.
      </Label>
      {!demo ? (
        <State
          kind="empty"
          detail="Battles will appear after authentication and the server battle engine are connected."
        />
      ) : (
        <>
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
                Example defense challenge
              </Label>
              <Label style={styles.subheading}>The grove</Label>
              <Label>5 km + eligible route coverage</Label>
              <Label style={styles.muted}>
                A real attack starts a 24-hour server-timed defense window. This
                fixture has no live deadline.
              </Label>
              <Button
                label="Inspect example battle"
                onPress={() => router.push("/flow/battle-details")}
              />
            </View>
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
        onPress={() => router.navigate("/(tabs)")}
      />
    </Page>
  );
}
