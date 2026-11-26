import React from "react";
import { Switch, View } from "react-native";
import { router } from "expo-router";
import { Button, Label, Page, styles } from "../../src/ui";
import { demoAllowed, useSession } from "../../src/session";
import { colors as c } from "../../src/theme";

export default function You() {
  const { demo, setDemo, haptics, setHaptics } = useSession();
  return (
    <Page eyebrow="YOU" title={demo ? "Practice runner" : "Your profile"}>
      <Label style={styles.muted}>
        {demo
          ? "Local demo session. Nothing is saved to a production account."
          : "You are browsing without an account. Sign-in arrives with the authentication milestone."}
      </Label>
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
        Motion follows your system preference. Sound is off; this foundation
        plays no audio.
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
      <Button
        secondary
        label="Activity history"
        onPress={() => router.push("/flow/activity-history")}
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
