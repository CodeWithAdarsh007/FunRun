import React, { useEffect, useState } from "react";
import { BackHandler, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Animated, {
  FadeInDown,
  useReducedMotion,
} from "react-native-reanimated";
import Svg, { Path, Polygon } from "react-native-svg";
import { useSession } from "../src/session";
import { useGame } from "../src/demo/context";
import { distanceFor, type Scenario } from "../src/demo/game";
import { demoTerritories } from "../src/demo/fixtures";
import { Button, Label, Page, useUiStyles } from "../src/ui";

import { useColors } from "../src/appearance";
import { FinishMark } from "../src/demo/FinishMark";
export default function Activity() {
  const c = useColors();
  const styles = useUiStyles();
  const { demo, pulse, reduced } = useSession();
  const [s, dispatch] = useGame();
  const [confirm, setConfirm] = useState(false);
  const system = useReducedMotion();
  const reduce = system || reduced;
  const t = demoTerritories.find((t) => t.id === s.id)!;
  useEffect(() => {
    if (
      !demo ||
      !["countdown", "active", "submitting", "validating"].includes(s.stage)
    )
      return;
    const timer = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(timer);
  }, [demo, s.stage, dispatch]);
  useEffect(() => () => dispatch({ type: "cancel" }), [dispatch]);
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setConfirm(true);
      return true;
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (demo && (s.stage === "accepted" || s.stage === "countdown")) pulse();
  }, [demo, s.stage, s.countdown]);
  const exit = () => {
    dispatch({ type: "cancel" });
    router.replace("/(tabs)");
  };
  const act = (type: "pause" | "resume" | "finish" | "submit") =>
    dispatch({ type });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (s.stage !== "accepted") return;
    if (reduce) {
      setCount(150);
      return;
    }
    let n = 0;
    const timer = setInterval(() => {
      n += 10;
      setCount(n);
      if (n >= 150) clearInterval(timer);
    }, 45);
    return () => clearInterval(timer);
  }, [s.stage, reduce]);
  const target = distanceFor(s.kind),
    km = s.ticks / 2;
  const title = {
    idle: "Choose a challenge",
    countdown: "Get ready",
    active: "On the move",
    paused: "Paused",
    summary: "Activity summary",
    submitting: "Submitting",
    validating: "Checking activity",
    accepted:
      s.kind === "Claim"
        ? "Territory captured"
        : s.kind === "Defense"
          ? "Territory defended"
          : "Attack opened",
    pending: "Pending review",
    rejected: "Activity ineligible",
    error: "Upload interrupted",
  }[s.stage];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.ink }}>
      <Page
        eyebrow="SIMULATED ACTIVITY"
        title={demo ? title : "Demo unavailable"}
      >
        {demo && s.stage !== "idle" && (
          <>
            <Label>
              {t.name} / {s.kind} / {s.mode}
            </Label>
            <Animated.View
              key={s.stage === "countdown" ? s.countdown : s.stage}
              entering={
                reduce
                  ? undefined
                  : FadeInDown.duration(s.stage === "accepted" ? 800 : 280)
              }
            >
              {s.stage === "countdown" ? (
                <Label style={styles.metric}>{s.countdown}</Label>
              ) : (
                <>
                  {s.stage === "accepted" ? (
                    <FinishMark
                      id={s.id}
                      defense={s.kind === "Defense"}
                      reduce={reduce}
                    />
                  ) : (
                    <Svg width="100%" height={125} viewBox="0 0 300 120">
                      <Polygon
                        points="25,32 168,12 255,35 270,82 105,110 30,86"
                        fill={c.line}
                      />
                      <Path
                        d="M45 70L68 43 115 55 160 32 215 48 225 71 161 80 110 90 45 70"
                        stroke={c.lime}
                        fill="none"
                        strokeWidth={4}
                        strokeDasharray="540 540"
                        strokeDashoffset={
                          540 * (1 - Math.min(1, (km * 1000) / target))
                        }
                      />
                    </Svg>
                  )}
                  <Label style={styles.metric}>
                    {s.stage === "accepted"
                      ? "+" + count + " XP"
                      : km.toFixed(2) + " km"}
                  </Label>
                </>
              )}
            </Animated.View>
            <Label>
              {Math.floor((s.ticks * 150) / 60)}:
              {String((s.ticks * 150) % 60).padStart(2, "0")} moving ·{" "}
              {s.ticks ? "5:00" : "—"} / km · {target / 1000} km target
            </Label>
            {["active", "paused", "countdown"].includes(s.stage) && (
              <>
                <Label>
                  Accelerated demo · 500 m per second. Simulated route and GPS.
                </Label>
                {s.stage !== "countdown" && (
                  <>
                    <Button
                      label={s.stage === "active" ? "Pause" : "Resume"}
                      onPress={() =>
                        act(s.stage === "active" ? "pause" : "resume")
                      }
                    />
                    <Button
                      secondary
                      label="Finish"
                      onPress={() => setConfirm(true)}
                    />
                  </>
                )}
                <Button
                  secondary
                  label="Cancel activity"
                  onPress={() => setConfirm(true)}
                />
                {confirm && (
                  <>
                    <Label>End this simulated activity?</Label>
                    {s.stage !== "countdown" && (
                      <Button
                        label="Save summary"
                        onPress={() => {
                          act("finish");
                          setConfirm(false);
                        }}
                      />
                    )}
                    <Button
                      secondary
                      label="Discard and leave"
                      onPress={exit}
                    />
                    <Button
                      secondary
                      label="Keep session"
                      onPress={() => setConfirm(false)}
                    />
                  </>
                )}
              </>
            )}
            {["summary", "error"].includes(s.stage) && (
              <>
                <Label>
                  Demo validation checks target distance and the selected
                  coverage scenario.
                </Label>
                {(
                  [
                    "Standard",
                    "Review",
                    "Coverage gap",
                    "Upload error",
                  ] as Scenario[]
                ).map((v) => (
                  <Button
                    key={v}
                    secondary={s.scenario !== v}
                    label={v}
                    onPress={() => dispatch({ type: "scenario", value: v })}
                  />
                ))}
                <Button
                  label={
                    s.stage === "error"
                      ? "Retry submission"
                      : "Submit demo activity"
                  }
                  onPress={() => act("submit")}
                />
              </>
            )}
            {s.stage === "pending" && (
              <Label>
                Simulated review queued. Ownership and XP are unchanged.
              </Label>
            )}
            {s.stage === "rejected" && (
              <Label>
                {km * 1000 < target
                  ? "Distance target was not reached."
                  : "The simulated route missed required coverage."}
              </Label>
            )}
          </>
        )}
        {(!demo ||
          ![
            "active",
            "countdown",
            "paused",
            "validating",
            "submitting",
          ].includes(s.stage)) && (
          <Button secondary label="Return to map" onPress={exit} />
        )}
      </Page>
    </SafeAreaView>
  );
}
