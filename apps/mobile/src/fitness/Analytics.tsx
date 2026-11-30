import React, { useState } from "react";
import { View } from "react-native";
import { Label, useUiStyles } from "../ui";

import { useColors } from "../appearance";
import { clock } from "../running/model";
import { Bars, Metric, Section, Tabs } from "./ui";
import {
  distanceLabel,
  fitness,
  paceLabel,
  periods,
  records,
  type Fact,
  type Period,
  type Units,
} from "./model";

export function Analytics({
  facts,
  units,
  largest,
}: {
  facts: Fact[];
  units: Units;
  largest?: number;
}) {
  const colors = useColors();
  const styles = useUiStyles();
  const [period, setPeriod] = useState<Period>("Week");
  const view = fitness(facts, period);
  const rec = records(view.selected);
  return (
    <>
      <Tabs values={periods} value={period} onChange={setPeriod} />
      <Label style={styles.muted}>{view.dateLabel}</Label>
      {view.count ? (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Metric
              label="Distance"
              value={distanceLabel(view.distance, units)}
            />
            <Metric label="Moving time" value={clock(view.moving)} />
            <Metric label="Average pace" value={paceLabel(view.pace, units)} />
            <Metric label="Activities" value={String(view.count)} />
          </View>
          <Bars values={view.series} units={units} />
          <Label>
            {view.runs} runs · {view.walks} walks · {clock(view.elapsed)}{" "}
            elapsed
          </Label>
          <Label>
            {view.activeDays} active days
            {view.gain !== null
              ? " · " + Math.round(view.gain) + " m elevation gain"
              : ""}
          </Label>
        </>
      ) : (
        <Label>No saved activities in this period.</Label>
      )}
      {(!!facts.length || !!largest) && (
        <Section title="Personal records">
          {rec.longest > 0 && (
            <Label>
              Longest activity · {distanceLabel(rec.longest, units)}
            </Label>
          )}
          {rec.run > 0 && (
            <Label>Longest run · {distanceLabel(rec.run, units)}</Label>
          )}
          {rec.walk > 0 && (
            <Label>Longest walk · {distanceLabel(rec.walk, units)}</Label>
          )}
          {rec.fastest !== null && (
            <Label>
              Fastest average run pace · {paceLabel(rec.fastest, units)}
            </Label>
          )}
          {rec.split !== null && (
            <Label>Fastest 1 km split · {clock(rec.split)}</Label>
          )}
          {view.mostActiveWeek > 0 && (
            <Label>
              Most distance in one week ·{" "}
              {distanceLabel(view.mostActiveWeek, units)}
            </Label>
          )}
          {!!largest && (
            <Label>
              Largest verified territory capture · {Math.round(largest)} m²
            </Label>
          )}
        </Section>
      )}
      {!!facts.length && (
        <Section title="Activity consistency">
          <Label>
            Current streak {view.currentStreak} days · Longest{" "}
            {view.longestStreak} days
          </Label>
          <Label style={styles.muted}>
            Last 35 days · lime marks a day with an activity
          </Label>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
            {view.calendar.map((day) => (
              <View
                key={day.date}
                accessible
                accessibilityLabel={
                  day.date + (day.active ? " active" : " no activity")
                }
                style={{
                  width: "12%",
                  height: 15,
                  borderRadius: 3,
                  backgroundColor: day.active ? colors.lime : colors.line,
                }}
              />
            ))}
          </View>
        </Section>
      )}
    </>
  );
}
