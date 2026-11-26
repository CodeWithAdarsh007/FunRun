import React from "react";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Page, Label } from "../../src/ui";
import { screens } from "../../src/routes";
import { colors } from "../../src/theme";
export default function Flow() {
  const { screen } = useLocalSearchParams<{ screen: string }>();
  const item = screens[screen as keyof typeof screens];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page
        eyebrow={
          item
            ? `${item.phase} / ${item.phase === "P01" ? "FOUNDATION" : "PLANNED SCREEN"}`
            : "NOT FOUND"
        }
        title={item?.title ?? "Screen unavailable"}
      >
        <Label>
          {item?.detail ?? "This route is not part of the screen inventory."}
        </Label>
        <Button
          label="Back"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)")
          }
        />
      </Page>
    </SafeAreaView>
  );
}
