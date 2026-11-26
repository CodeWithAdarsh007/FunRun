import React from "react";
import { Tabs } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dock } from "../../src/Dock";
import { colors } from "../../src/theme";
import { Label } from "../../src/ui";
import { useSession } from "../../src/session";

export default function TabLayout() {
  const { demo } = useSession();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: colors.ink }}
    >
      {demo && (
        <Label
          style={{
            backgroundColor: colors.lime,
            color: colors.ink,
            textAlign: "center",
            fontSize: 11,
          }}
        >
          Development demo · illustrative data · no GPS recording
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
