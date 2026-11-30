import React, { useEffect, useRef, useState } from "react";
import { Platform, Pressable, RefreshControl, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Icon, Label, Page } from "../src/ui";

import { useColors } from "../src/appearance";
import { useInbox } from "../src/social/inbox";
import { useSocial } from "../src/social/context";
import { useConquest } from "../src/conquest/context";
import { useSession } from "../src/session";

export default function Notifications() {
  const colors = useColors();
  const inbox = useInbox();
  const { refresh } = useSocial();
  const game = useConquest();
  const { reduced } = useSession();
  const systemReduced = useReducedMotion();
  const busy = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failure, setFailure] = useState(false);
  const rotation = useSharedValue(0);
  const spin = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
  useEffect(() => {
    if (!refreshing || reduced || systemReduced) return;
    rotation.value = withRepeat(
      withTiming(360, { duration: 850, easing: Easing.linear }),
      -1,
    );
    return () => {
      cancelAnimation(rotation);
      rotation.value = 0;
    };
  }, [refreshing, reduced, systemReduced, rotation]);

  const reload = async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    setFailure(false);
    try {
      const outcomes = await Promise.allSettled([refresh(), game.refresh()]);
      setFailure(
        outcomes.some(
          (result) => result.status === "rejected" || !result.value,
        ),
      );
    } finally {
      busy.current = false;
      setRefreshing(false);
    }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page
        title="Notifications"
        compact
        refreshControl={
          Platform.OS === "web" ? undefined : (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void reload()}
              colors={[colors.lime]}
              tintColor={colors.lime}
              progressBackgroundColor={colors.navy}
            />
          )
        }
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh notifications"
            aria-busy={refreshing}
            accessibilityState={{ busy: refreshing, disabled: refreshing }}
            disabled={refreshing}
            style={{
              width: 48,
              height: 48,
              marginBottom: 24,
              alignItems: "center",
              justifyContent: "center",
            }}
            onPress={() => void reload()}
          >
            <Animated.View style={spin}>
              <Icon
                name="refresh"
                color={refreshing ? colors.lime : undefined}
              />
            </Animated.View>
          </Pressable>
        }
      >
        {failure && (
          <Label accessibilityLiveRegion="polite">
            Could not refresh notifications. Try again.
          </Label>
        )}
        {!inbox.notices.length && <Label>No notifications yet.</Label>}
        {inbox.notices.map((n) => (
          <View
            key={n.id}
            style={{
              borderBottomWidth: 1,
              borderColor: colors.line,
              paddingVertical: 8,
            }}
          >
            <Pressable
              accessibilityRole="button"
              style={{ minHeight: 48 }}
              onPress={() => {
                inbox.mark(n.id);
                if (n.link === "achievements") router.push("/achievements");
                else
                  router.dismissTo(
                    n.link === "arena"
                      ? {
                          pathname: "/(tabs)/arena",
                          params: { section: "Territories" },
                        }
                      : "/(tabs)/crew",
                  );
              }}
            >
              <Label
                style={{
                  color: inbox.read.includes(n.id) ? colors.ice : colors.lime,
                }}
              >
                {n.title}
              </Label>
              <Label>
                {n.detail} · {new Date(n.time).toLocaleString()}
              </Label>
            </Pressable>
            {!inbox.read.includes(n.id) && (
              <Pressable
                accessibilityRole="button"
                style={{ minHeight: 36 }}
                onPress={() => inbox.mark(n.id)}
              >
                <Label>Mark as read</Label>
              </Pressable>
            )}
          </View>
        ))}
        <Button
          label="Back to Home"
          secondary
          onPress={() => router.dismissTo("/(tabs)")}
        />
      </Page>
    </SafeAreaView>
  );
}
