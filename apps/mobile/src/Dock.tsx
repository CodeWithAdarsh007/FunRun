import React, { useState } from "react";
import { Pressable, View, StyleSheet, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import Animated, {
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  withSpring,
  useReducedMotion,
} from "react-native-reanimated";
import { Icon, Label, type IconName } from "./ui";
import { colors as c, motion, tokens } from "./theme";
import { useSession } from "./session";

const destinations: { name: string; label: string; icon: IconName }[] = [
  { name: "index", label: "Explore", icon: "explore" },
  { name: "arena", label: "Arena", icon: "arena" },
  { name: "go", label: "Go", icon: "go" },
  { name: "crew", label: "Crew", icon: "crew" },
  { name: "you", label: "You", icon: "you" },
];
export function Dock({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const { pulse } = useSession();
  const reduce = useReducedMotion();
  const [positions, setPositions] = useState<
    Record<string, { x: number; width: number }>
  >({});
  const active = state.routes[state.index]?.name ?? "index";
  const pos = positions[active];
  const indicator = useAnimatedStyle(() => ({
    width: withSpring(pos?.width ?? 0, {
      ...motion.spring,
      reduceMotion: ReduceMotion.System,
    }),
    transform: [
      {
        translateX: withSpring(pos?.x ?? 0, {
          ...motion.spring,
          reduceMotion: ReduceMotion.System,
        }),
      },
    ],
  }));
  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 12),
        paddingTop: 10,
        paddingHorizontal: 12,
        backgroundColor: active === "index" ? "#EAEDE5" : c.ink,
      }}
    >
      <View style={s.dock}>
        <Animated.View pointerEvents="none" style={[s.indicator, indicator]} />
        {destinations.map((item) => {
          const selected = active === item.name;
          return (
            <Animated.View
              key={item.name}
              layout={
                reduce
                  ? undefined
                  : LinearTransition.springify().damping(22).stiffness(260)
              }
              onLayout={(event) => {
                const { x, width: measuredWidth } = event.nativeEvent.layout;
                setPositions((old) =>
                  old[item.name]?.x === x &&
                  old[item.name]?.width === measuredWidth
                    ? old
                    : { ...old, [item.name]: { x, width: measuredWidth } },
                );
              }}
              style={{ flex: selected ? 1.8 : 1, minWidth: 44 }}
            >
              <Pressable
                accessibilityRole="tab"
                accessibilityLabel={item.label}
                accessibilityState={{ selected }}
                onPress={() => {
                  const route = state.routes.find(
                    (route) => route.name === item.name,
                  );
                  if (!route) return;
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!event.defaultPrevented) {
                    pulse();
                    navigation.navigate(item.name);
                  }
                }}
                style={({ pressed }) => [
                  s.item,
                  item.name === "go" && s.go,
                  {
                    opacity: pressed ? 0.65 : 1,
                    transform: [{ scale: selected ? 1.03 : 1 }],
                  },
                ]}
              >
                {item.name === "go" ? (
                  <Label
                    style={{
                      fontFamily: "SpaceGrotesk_700Bold",
                      fontStyle: "italic",
                      fontSize: 19,
                      color: c.ink,
                    }}
                  >
                    GO
                  </Label>
                ) : (
                  <Icon
                    name={item.icon}
                    color={
                      item.name === "go"
                        ? c.ink
                        : selected
                          ? c.lime
                          : c.secondary
                    }
                  />
                )}
                {selected && item.name !== "go" && (
                  <Label
                    numberOfLines={1}
                    style={{
                      fontSize: width < 360 || fontScale > 1.3 ? 11 : 13,
                      color: item.name === "go" ? c.ink : c.ice,
                    }}
                  >
                    {item.label}
                  </Label>
                )}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  dock: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: c.navy,
    borderRadius: 32,
    paddingVertical: 5,
  },
  item: {
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 3,
  },
  go: {
    backgroundColor: c.lime,
    borderRadius: tokens.radius.capsule,
    marginHorizontal: 3,
  },
  indicator: {
    position: "absolute",
    top: 5,
    bottom: 5,
    borderRadius: 28,
    backgroundColor: c.line,
  },
});
