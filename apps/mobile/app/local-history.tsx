import React, { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { history } from "../src/running/storage";
import { clock, statistics, type Activity } from "../src/running/model";
import { Button, Label, Page } from "../src/ui";
import { colors } from "../src/theme";

export default function LocalHistory() {
  const [items, set] = useState<Activity[] | null>(null),
    [error, fail] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let live = true;
      void history()
        .then((rows) => {
          if (live) {
            set(rows);
            fail(false);
          }
        })
        .catch(() => {
          if (live) fail(true);
        });
      return () => {
        live = false;
      };
    }, []),
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page eyebrow="ON THIS DEVICE" title="Activity history">
        {error ? (
          <Label>Could not load activities. Reopen history to retry.</Label>
        ) : items === null ? (
          <Label>Loading activities…</Label>
        ) : !items.length ? (
          <Label>Your saved runs and walks will appear here.</Label>
        ) : (
          items.map((a) => {
            const s = statistics(a);
            return (
              <React.Fragment key={a.id}>
                <Button
                  secondary
                  label={a.name ?? "Outdoor " + a.mode.toLowerCase()}
                  onPress={() =>
                    router.push({
                      pathname: "/record",
                      params: { saved: a.id },
                    })
                  }
                />
                <Label>
                  {new Date(a.started).toLocaleDateString()} ·{" "}
                  {(s.distance / 1000).toFixed(2)} km · {clock(s.elapsed)} ·{" "}
                  {clock(s.pace)} /km
                </Label>
              </React.Fragment>
            );
          })
        )}
        <Button
          secondary
          label="Back to You"
          onPress={() => router.navigate("/(tabs)/you")}
        />
      </Page>
    </SafeAreaView>
  );
}
