import React, { useState } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Icon, Label, type IconName } from "./ui";
import { motion } from "./theme";
import { useColors } from "./appearance";
import { useSession } from "./session";

const destinations: { name: string; label: string; icon: IconName }[] = [
  { name: "index", label: "Home", icon: "home" },
  { name: "explore", label: "Explore", icon: "explore" },
  { name: "arena", label: "Arena", icon: "arena" },
  { name: "go", label: "Go", icon: "go" },
  { name: "crew", label: "Crew", icon: "crew" },
  { name: "you", label: "You", icon: "you" },
];
export function Dock({ state, navigation }: BottomTabBarProps) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { pulse, reduced } = useSession();
  const [width, setWidth] = useState(0);
  const active = state.routes[state.index]?.name ?? "index";
  const index = destinations.findIndex((item) => item.name === active);
  const indicator = useAnimatedStyle(() => ({
    opacity: width && index >= 0 ? 1 : 0,
    transform: [
      {
        translateX: withSpring((width / 6) * (index + 0.5) - 7, {
          ...motion.spring,
          reduceMotion: reduced ? ReduceMotion.Always : ReduceMotion.System,
        }),
      },
    ],
  }));
  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 6),
        paddingTop: 3,
        paddingHorizontal: 8,
        backgroundColor: c.ink,
      }}
    >
      <View
        style={[s.dock, { backgroundColor: c.navy }]}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {destinations.map((item) => {
          const selected = active === item.name;
          const go = item.name === "go";
          return (
            <Pressable
              key={item.name}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => {
                const route = state.routes.find((r) => r.name === item.name);
                if (!route) return;
                if (
                  !navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  }).defaultPrevented
                ) {
                  pulse();
                  navigation.navigate(item.name);
                }
              }}
              style={({ pressed }) => [s.item, pressed && { opacity: 0.65 }]}
            >
              {go ? (
                <View style={s.go}>
                  <Label style={s.goText}>GO</Label>
                </View>
              ) : (
                <Icon
                  name={item.icon}
                  color={selected ? c.lime : c.secondary}
                />
              )}
            </Pressable>
          );
        })}
        <Animated.View
          pointerEvents="none"
          style={[s.indicator, { backgroundColor: c.lime }, indicator]}
        />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  dock: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 22,
    paddingBottom: 4,
  },
  item: {
    flex: 1,
    minHeight: 47,
    alignItems: "center",
    justifyContent: "center",
  },
  go: {
    width: 42,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#C7FF4A",
    borderRadius: 16,
  },
  goText: {
    color: "#07111F",
    fontFamily: "SpaceGrotesk_700Bold",
    fontStyle: "italic",
    fontSize: 16,
  },
  indicator: {
    position: "absolute",
    bottom: 3,
    left: 0,
    width: 14,
    height: 2,
    borderRadius: 2,
  },
});
