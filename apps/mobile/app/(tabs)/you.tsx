import React from "react";
import { Switch, View } from "react-native";
import { useAuth } from "../../src/auth";
import { router } from "expo-router";
import { Button, Label, Page, styles } from "../../src/ui";
import { demoAllowed, useSession } from "../../src/session";
import { colors as c } from "../../src/theme";

import { useGame } from "../../src/demo/context";
import { demoTerritories } from "../../src/demo/fixtures";
import { useConquest } from "../../src/conquest/context";
import { formatArea } from "../../src/conquest/geometry";
export default function You() {
  const { session } = useAuth();
  const [s] = useGame();
  const { demo, setDemo, haptics, setHaptics } = useSession();
  const { home } = useConquest();
  return (
    <Page eyebrow="YOU" title={demo ? "Practice runner" : "Your profile"}>
      {demo && (
        <View
          style={{
            borderLeftWidth: 4,
            borderColor: c.violet,
            paddingLeft: 16,
            gap: 8,
          }}
        >
          <View
            accessible
            accessibilityLabel="Practice runner initials"
            style={{
              alignSelf: "flex-start",
              backgroundColor: c.ice,
              padding: 10,
              borderRadius: 32,
            }}
          >
            <Label style={{ color: c.ink, fontFamily: "SpaceGrotesk_700Bold" }}>
              PR
            </Label>
          </View>
          <Label>Level {Math.floor(s.xp / 500) + 1}</Label>
          <Label style={styles.metric}>{s.xp} XP</Label>
          <Label>{s.xp % 500} / 500 XP to next level</Label>
          {s.history.length > 0 && <Label>Achievement · First finish</Label>}
          <Label>
            {s.owned.length} territories · {s.history.length} completed
            activities
          </Label>
          <Label>
            {s.owned
              .map((id) => demoTerritories.find((t) => t.id === id)?.name)
              .join(" / ")}
          </Label>
          {s.history.slice(0, 3).map((h, i) => (
            <Label key={i}>
              {h.kind} · {h.meters / 1000} km
            </Label>
          ))}
        </View>
      )}
      <Label style={styles.muted}>
        {demo
          ? "Local practice profile"
          : session
            ? "Signed in. Your activities are saved on this device."
            : "Sign in to set up your FunRun profile."}
      </Label>
      {home && (
        <>
          <Label>
            {home.stats.count} territories · {formatArea(home.stats.areaM2)}{" "}
            owned
          </Label>
          <Label>
            {home.stats.attacks} successful attacks · {home.stats.defenses}{" "}
            successful defenses
          </Label>
        </>
      )}
      <View style={styles.row}>
        <Label style={{ flex: 1 }}>Haptic feedback</Label>
        <Switch
          accessibilityLabel="Haptic feedback"
          value={haptics}
          onValueChange={setHaptics}
          trackColor={{ true: c.lime, false: c.line }}
        />
      </View>
      <Label style={styles.muted}>
        Motion and practice preferences are available in Settings.
      </Label>
      {demoAllowed() && (
        <View style={styles.row}>
          <Label style={{ flex: 1 }}>Development demo</Label>
          <Switch
            accessibilityLabel="Development demo"
            value={demo}
            onValueChange={setDemo}
            trackColor={{ true: c.lime, false: c.line }}
          />
        </View>
      )}
      {!demo && (
        <Button
          secondary
          label={session ? "Manage profile" : "Account access"}
          onPress={() => router.push("/account")}
        />
      )}
      <Button
        secondary
        label="Activity history"
        onPress={() =>
          router.push(demo ? "/flow/activity-history" : "/local-history")
        }
      />
      <Button
        secondary
        label="Privacy and safety"
        onPress={() => router.push("/flow/privacy-safety")}
      />
      <Button
        secondary
        label="Settings"
        onPress={() => router.push("/flow/settings")}
      />
      <Label style={{ marginTop: 28, fontSize: 12, color: c.secondary }}>
        FunRun / Foundation 0.1.0{"\n"}Embarko Student Challenge 2026
      </Label>
    </Page>
  );
}
