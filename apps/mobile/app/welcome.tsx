import React, { useState } from "react";
import { View } from "react-native";
import { Redirect, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { brand } from "@funrun/shared";
import { useAuth } from "../src/auth";
import { useSession } from "../src/session";
import { Button, Label } from "../src/ui";
import { colors as c } from "../src/theme";

export default function Welcome() {
  const { gate, enterGuest } = useAuth();
  const { complete } = useSession();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (gate === "account") return <Redirect href="/account" />;
  if (gate === "open") return <Redirect href="/(tabs)" />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.ink }}>
      <View style={{ flex: 1, justifyContent: "space-between", padding: 28 }}>
        <Label style={{ color: c.lime, letterSpacing: 3 }}>
          OUTDOOR RUNNING & WALKING
        </Label>
        <View
          style={{ borderLeftWidth: 4, borderColor: c.lime, paddingLeft: 20 }}
        >
          <Label
            accessibilityRole="header"
            style={{
              fontFamily: "SpaceGrotesk_700Bold",
              fontSize: 56,
              lineHeight: 66,
            }}
          >
            {brand.name}
          </Label>
          <Label style={{ fontSize: 18, lineHeight: 27, color: c.secondary }}>
            Record any route. Save your runs and walks on this device.
          </Label>
        </View>
        <View>
          {!!error && <Label accessibilityLiveRegion="polite">{error}</Label>}
          <Button
            label="Create account"
            disabled={gate === "loading" || busy}
            onPress={() =>
              router.push({
                pathname: "/account",
                params: { register: "true" },
              })
            }
          />
          <Button
            secondary
            label="Sign in"
            disabled={gate === "loading" || busy}
            onPress={() => router.push("/account")}
          />
          <Button
            secondary
            label="Continue as guest"
            loading={busy}
            disabled={gate === "loading"}
            onPress={() => {
              setBusy(true);
              void enterGuest()
                .then(() => {
                  complete();
                  router.replace("/(tabs)");
                })
                .catch(() =>
                  setError("Guest preference could not be saved. Try again."),
                )
                .finally(() => setBusy(false));
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
