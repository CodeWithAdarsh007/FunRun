import React from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Label, Page } from "../src/ui";

import { useColors } from "../src/appearance";
import { useInbox } from "../src/social/inbox";
import { useSocial } from "../src/social/context";

export default function Notifications() {
  const colors = useColors();
  const inbox = useInbox();
  const { refresh } = useSocial();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page title="Notifications" compact>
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
                    n.link === "arena" ? "/(tabs)/arena" : "/(tabs)/crew",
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
          label="Refresh inbox"
          secondary
          onPress={() => void refresh(true)}
        />
        <Button
          label="Back to Home"
          secondary
          onPress={() => router.dismissTo("/(tabs)")}
        />
      </Page>
    </SafeAreaView>
  );
}
