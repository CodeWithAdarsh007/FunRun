import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Label, Page } from "../src/ui";
import { router } from "expo-router";

import { useColors } from "../src/appearance";
import { useFitness } from "../src/fitness/use-fitness";
import { Badge, useAchievements } from "../src/fitness/achievements";
import { useSocial } from "../src/social/context";
import { useCommunity } from "../src/community/use-community";
import { challengePeriod } from "../src/community/CommunityChallenges";
import { isPersonal } from "../src/community/model";
import { Section } from "../src/fitness/ui";

export default function Achievements() {
  const colors = useColors();
  const { facts, loaded, error } = useFitness();
  const badges = useAchievements(facts);
  const community = useCommunity(facts, loaded && !error);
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
        {!!community.completed.length && (
          <Section title="Community challenge badges">
            {community.completed.map((record) => (
              <Badge
                key={record.key}
                badge={{
                  id: record.key,
                  name: record.name,
                  detail: `${challengePeriod(record)} · ${isPersonal(record.metric) ? "Personal · this device" : "Verified territory"}`,
                  date: record.completed,
                  progress: 1,
                  competitive: !isPersonal(record.metric),
                }}
              />
            ))}
          </Section>
        )}
        <Button
          label="Back to You"
          secondary
          onPress={() => router.dismissTo("/(tabs)/you")}
        />
      </Page>
    </SafeAreaView>
  );
}
