import React from "react";
import { useAuth } from "../../src/auth";
import { Redirect, router, Tabs, usePathname } from "expo-router";
import { Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Dock } from "../../src/Dock";

import { useColors } from "../../src/appearance";
import { Label } from "../../src/ui";
import { useSession } from "../../src/session";
import { useConquest } from "../../src/conquest/context";

export default function TabLayout() {
  const colors = useColors();
  const { demo } = useSession();
  const { gate } = useAuth();
  const path = usePathname();
  const { home } = useConquest();
  const defense = home?.challenges.find(
    (item) => item.mine && item.state === "contested",
  );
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
      {defense && path !== "/arena" && (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/arena",
              params: { section: "Territories" },
            })
          }
          style={{
            backgroundColor: colors.navy,
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Label
            accessibilityLiveRegion="polite"
            style={{ color: colors.violet }}
          >
            Territory under attack · {defense.name}
          </Label>
        </Pressable>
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
        <Tabs.Screen name="explore" />
        <Tabs.Screen name="arena" />
        <Tabs.Screen name="go" />
        <Tabs.Screen name="crew" />
        <Tabs.Screen name="you" />
      </Tabs>
    </SafeAreaView>
  );
}
