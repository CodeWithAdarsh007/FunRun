import React from "react";
import { useAuth } from "../../src/auth";
import { Redirect, Tabs } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dock } from "../../src/Dock";
import { colors } from "../../src/theme";
import { Label } from "../../src/ui";
import { useSession } from "../../src/session";

export default function TabLayout() {
  const { demo } = useSession();
  const { gate } = useAuth();
  if (gate === "loading")
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colors.ink,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Label>Restoring FunRun…</Label>
      </SafeAreaView>
    );
  if (gate === "welcome") return <Redirect href="/welcome" />;
  if (gate === "account") return <Redirect href="/account" />;
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: colors.ink }}
    >
      {demo && (
        <Label
          style={{
            backgroundColor: colors.navy,
            color: colors.secondary,
            textAlign: "center",
            fontSize: 11,
          }}
        >
          Practice mode · simulated
        </Label>
      )}
      <Tabs
        tabBar={(props) => <Dock {...props} />}
        screenOptions={{
          headerShown: false,
          animation: "none",
          sceneStyle: { backgroundColor: colors.ink },
        }}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="arena" />
        <Tabs.Screen name="go" />
        <Tabs.Screen name="crew" />
        <Tabs.Screen name="you" />
      </Tabs>
    </SafeAreaView>
  );
}
