import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Label, Page } from "../src/ui";
import { router } from "expo-router";

import { useColors } from "../src/appearance";
import { useFitness } from "../src/fitness/use-fitness";
import { Badge, useAchievements } from "../src/fitness/achievements";
import { useSocial } from "../src/social/context";

export default function Achievements() {
  const colors = useColors();
  const { facts } = useFitness();
  const badges = useAchievements(facts);
  const { social, enabled } = useSocial();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page title="Achievements" compact>
        {!social && (
          <Label>
            {enabled
              ? "Verified territory achievements are unavailable right now."
              : "Sign in to see verified territory achievements."}
          </Label>
        )}
        {badges
          .filter((b) => !b.competitive || !!social)
          .map((b) => (
            <Badge key={b.id} badge={b} />
          ))}
        <Button
          label="Back to You"
          secondary
          onPress={() => router.dismissTo("/(tabs)/you")}
        />
      </Page>
    </SafeAreaView>
  );
}
