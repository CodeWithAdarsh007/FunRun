import Animated, { LinearTransition } from "react-native-reanimated";
import React, { useState } from "react";
import { View } from "react-native";
import { Button, Label, Page, State, styles } from "../../src/ui";
import { demoRankings } from "../../src/demo/fixtures";
import { useSession } from "../../src/session";
import { colors as c } from "../../src/theme";

import { useGame } from "../../src/demo/context";
export default function Crew() {
  const [s] = useGame();
  const ranking = demoRankings.map((r) =>
    r.name === "Practice runner"
      ? { ...r, score: s.xp, territories: s.owned.length }
      : r,
  );
  const { demo } = useSession();
  const [scope, setScope] = useState<"City" | "Local">("City");
  return (
    <Page eyebrow="CREW" title="Crew rankings">
      <Label style={styles.muted}>
        Rankings will count server-verified progress only.
      </Label>
      {demo ? (
        <>
          <View style={{ flexDirection: "row", gap: 12 }}>
            {(["City", "Local"] as const).map((value) => (
              <Button
                key={value}
                label={value}
                secondary={scope !== value}
                onPress={() => setScope(value)}
              />
            ))}
          </View>
          <Label style={{ color: c.lime }}>
            Fictional {scope.toLowerCase()} ranking
          </Label>
          <View style={styles.row}>
            <Label>Runner</Label>
            <Label>Example XP</Label>
          </View>
          {(scope === "City" ? ranking : ranking.slice(1))
            .sort((a, b) => b.score - a.score)
            .map((runner, index) => (
              <Animated.View
                layout={LinearTransition.duration(350)}
                key={runner.name}
                style={[
                  styles.row,
                  index === 0 && { borderTopWidth: 3, borderTopColor: c.lime },
                ]}
              >
                <Label style={{ color: c.secondary, width: 24 }}>
                  {String(index + 1).padStart(2, "0")}
                </Label>
                <View style={{ flex: 1 }}>
                  <Label>
                    {runner.name}
                    {runner.name === "Practice runner" && s.xp > 610
                      ? " · ↑" + (3 - (index + 1))
                      : ""}
                  </Label>
                  <Label style={{ color: c.secondary, fontSize: 12 }}>
                    {runner.territories} example territories
                  </Label>
                </View>
                <Label style={{ fontVariant: ["tabular-nums"] }}>
                  {runner.score}
                </Label>
              </Animated.View>
            ))}
        </>
      ) : (
        <State
          kind="empty"
          detail="No verified rankings yet. City leaderboards follow the authenticated claim loop."
        />
      )}
      <Label style={{ marginTop: 24, color: c.secondary }}>
        Clans, seasons and social features are future scope.
      </Label>
    </Page>
  );
}
