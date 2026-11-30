import React, { useEffect, useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Button, Label, useUiStyles } from "../ui";

import { useColors } from "../appearance";

const drawings = {
  Trail: "M20 76 L62 53 L96 69 L144 24 L193 35",
  Area: "M29 72 L65 25 L135 20 L177 57 L127 87 L29 72 Z",
  Mixed: "M15 78 L47 55 L72 20 L143 21 L163 64 L102 84 L47 55 L212 62",
};

export function ConquestPractice() {
  const colors = useColors();
  const styles = useUiStyles();
  const [kind, setKind] = useState<keyof typeof drawings>("Trail");
  const [captured, setCaptured] = useState(false);
  const [target, setTarget] = useState(1);
  const [seconds, setSeconds] = useState(24 * 60 * 60);
  const [stage, setStage] = useState<
    "owned" | "contested" | "defended" | "transferred"
  >("owned");
  const color =
    stage === "contested"
      ? colors.violet
      : stage === "transferred"
        ? colors.coral
        : colors.lime;
  useEffect(() => {
    if (stage !== "contested") return;
    const deadline = Date.now() + 24 * 60 * 60 * 1000;
    const timer = setInterval(() => {
      setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);
  const countdown = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
  return (
    <View style={{ gap: 6 }}>
      <Label style={styles.subheading}>Simulated conquest</Label>
      <View style={[styles.row, { flexWrap: "wrap" }]}>
        {(["Trail", "Area", "Mixed"] as const).map((value) => (
          <Button
            key={value}
            label={value}
            secondary={kind !== value}
            onPress={() => {
              setKind(value);
              setCaptured(false);
              setStage("owned");
            }}
          />
        ))}
      </View>
      <Svg
        width="100%"
        height={90}
        viewBox="0 0 225 100"
        accessibilityLabel={kind + " schematic"}
      >
        {captured && kind === "Mixed" && (
          <Path
            d="M47 55 L72 20 L143 21 L163 64 L102 84 Z"
            fill={color}
            fillOpacity={0.24}
          />
        )}
        <Path
          d={drawings[kind]}
          stroke={captured ? color : colors.secondary}
          strokeWidth={captured ? 6 : 2}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill={captured && kind === "Area" ? color : "none"}
          fillOpacity={0.24}
        />
      </Svg>
      {!captured ? (
        <Button label="Simulate capture" onPress={() => setCaptured(true)} />
      ) : (
        <>
          <Label>
            {stage === "transferred"
              ? "Transferred to simulated rival"
              : stage === "defended"
                ? "Simulated owner retains territory"
                : stage === "contested"
                  ? "Contested · simulated defense countdown " + countdown
                  : kind + " captured"}
          </Label>
          {stage === "owned" && (
            <>
              <Button
                label={`Simulated attack target · ${target}×`}
                secondary
                onPress={() => setTarget(target === 3 ? 1 : target + 1)}
              />
              <Button
                label="Simulate successful attack"
                onPress={() => {
                  setSeconds(24 * 60 * 60);
                  setStage("contested");
                }}
              />
            </>
          )}
          {stage === "contested" && (
            <>
              <Label>
                One simulated defense activity must match the attack distance.
              </Label>
              <Button
                label="Simulate successful defense"
                onPress={() => setStage("defended")}
              />
              <Button
                label="Simulate deadline expiry"
                secondary
                onPress={() => setStage("transferred")}
              />
            </>
          )}
          {(stage === "defended" || stage === "transferred") && (
            <Button
              label="Reset simulated territory"
              secondary
              onPress={() => {
                setCaptured(false);
                setStage("owned");
              }}
            />
          )}
        </>
      )}
    </View>
  );
}
