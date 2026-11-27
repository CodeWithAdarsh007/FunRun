import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  BackHandler,
  Platform,
  Switch,
  TextInput,
  View,
  Share,
  Linking,
} from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Label, Page, styles } from "../src/ui";
import { colors as c } from "../src/theme";
import RunningMap from "../src/maps/RunningMap";
import { shareCard } from "../src/running/activity-share";
import { RouteInk } from "../src/running/RouteInk";
import { change, draft, history } from "../src/running/storage";
import { collect, enable, locate, stop, running } from "../src/running/gps";
import {
  clock,
  save,
  finish,
  pause,
  resume,
  started,
  statistics,
  type Activity,
  type Mode,
  type Goal,
  type Sample,
} from "../src/running/model";

export default function RecordActivity() {
  const { saved } = useLocalSearchParams<{ saved?: string }>();
  const [a, set] = useState<Activity | null>(null),
    [mode, setMode] = useState<Mode>("Run"),
    [background, setBackground] = useState(false);
  const [unit, setUnit] = useState<Goal["unit"] | null>(null),
    [target, setTarget] = useState(""),
    [name, setName] = useState("");
  const [position, setPosition] = useState<Sample>(),
    [ready, setReady] = useState("Location required"),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false),
    [showMap, map] = useState(false),
    [loaded, setLoaded] = useState(false);
  const lock = useRef(false);
  const card = useRef<View>(null);
  const [withRoute, route] = useState(false);
  useEffect(() => {
    let live = true;
    (async () => {
      if (saved) {
        const item = (await history()).find((v) => v.id === saved);
        if (live) {
          set(item ?? null);
          if (!item) setError("Activity was not found.");
        }
        return;
      }
      const item = await draft();
      if (!live) return;
      // A relaunched foreground session has no live watcher. Do not count its interruption.
      if (item?.status === "recording" && !(await running(item.background))) {
        set(
          await change((d) =>
            d?.id === item.id
              ? pause(
                  d,
                  d.segments.at(-1)?.points.at(-1)?.timestamp ??
                    d.segments.at(-1)!.start,
                )
              : d,
          ),
        );
      } else set(item);
    })()
      .catch(() => {
        if (live) setError("Could not open local activities.");
      })
      .finally(() => {
        if (live) setLoaded(true);
      });
    return () => {
      live = false;
    };
  }, [saved]);
  useEffect(() => {
    if (a?.status !== "recording") return;
    let live = true;
    const timer = setInterval(() => {
      void draft()
        .then((value) => {
          if (live && value?.id === a.id) set(value);
        })
        .catch(() => {
          if (live) setError("Could not read the recording buffer.");
        });
    }, 1000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [a?.id, a?.status]);
  const perform = async (action: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Activity action failed. Try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const exit = () => router.dismissTo("/(tabs)/go");
  const begin = async () => {
    const value = Number(target);
    if (unit && (!Number.isFinite(value) || value <= 0))
      throw Error("Enter a positive goal or choose No goal.");
    await enable(background);
    const session = await change(
      (existing) =>
        existing ??
        started(
          mode,
          Date.now(),
          background,
          unit ? { unit, value } : undefined,
        ),
    );
    if (!session) return;
    set(session);
    try {
      await collect(session.id, session.background, () =>
        setError("GPS or local storage interrupted. Try pausing and resuming."),
      );
    } catch {
      set(
        await change((d) => (d?.id === session.id ? pause(d, Date.now()) : d)),
      );
      throw Error("GPS could not start. Check permissions and resume.");
    }
  };
  const transition = (action: (d: Activity) => Activity | null) =>
    change((d) => (d && a?.id === d.id ? action(d) : d));
  const discard = () =>
    Alert.alert(
      "Discard this activity?",
      "This removes the current recording.",
      [
        { text: "Keep", style: "cancel" },
        {
          text: "Discard",
          style: "destructive",
          onPress: () =>
            void perform(async () => {
              await stop();
              await transition(() => null);
              set(null);
              exit();
            }),
        },
      ],
    );
  const result = a ? statistics(a) : null;
  useEffect(() => {
    if (
      Platform.OS !== "android" ||
      (a?.status !== "recording" && a?.status !== "paused")
    )
      return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true,
    );
    return () => subscription.remove();
  }, [a?.status]);
  const active = a?.status === "recording" || a?.status === "paused";
  const summary = a?.status === "finishing" || a?.status === "saved";
  const age = Date.now() - (a?.segments.at(-1)?.points.at(-1)?.timestamp ?? 0);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.ink }}>
      <Stack.Screen options={{ gestureEnabled: !active }} />
      <Page
        eyebrow={
          a?.mode === "Walk" || (!a && mode === "Walk")
            ? "OUTDOOR WALK"
            : "OUTDOOR RUN"
        }
        title={
          !loaded
            ? "Loading activity"
            : active
              ? a?.status === "paused"
                ? "Paused"
                : "Recording"
              : summary
                ? a?.name || "Activity summary"
                : "Free activity"
        }
      >
        {!!error && (
          <Label accessibilityLiveRegion="polite" style={{ color: c.coral }}>
            {error}
          </Label>
        )}
        {loaded && !a && !saved && (
          <>
            <View style={{ height: 220 }}>
              <RunningMap position={position} />
            </View>
            <View style={{ flexDirection: "row", gap: 12 }}>
              {(["Run", "Walk"] as const).map((v) => (
                <Button
                  key={v}
                  label={v}
                  secondary={mode !== v}
                  onPress={() => setMode(v)}
                />
              ))}
            </View>
            <Label>{ready}. Location records your route on this device.</Label>
            <Button
              secondary
              label="Check GPS"
              loading={busy}
              disabled={Platform.OS === "web"}
              onPress={() =>
                void perform(async () => {
                  const fix = await locate();
                  setPosition(fix);
                  setReady(
                    fix.accuracy !== null && fix.accuracy <= 40
                      ? "GPS ready"
                      : "Weak GPS · move outdoors",
                  );
                })
              }
            />
            {!!error && Platform.OS !== "web" && (
              <Button
                secondary
                label="Open system settings"
                onPress={() =>
                  void Linking.openSettings().catch(() =>
                    setError("Open location permissions in system settings."),
                  )
                }
              />
            )}
            <View style={styles.row}>
              <Label>Screen-off recording</Label>
              <Switch
                accessibilityLabel="Screen-off recording"
                value={background}
                onValueChange={setBackground}
              />
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {([null, "km", "min"] as const).map((v) => (
                <Button
                  key={v ?? "none"}
                  secondary={v !== unit}
                  label={
                    v === "km"
                      ? "Distance"
                      : v === "min"
                        ? "Duration"
                        : "No goal"
                  }
                  onPress={() => setUnit(v)}
                />
              ))}
            </View>
            {unit && (
              <TextInput
                accessibilityLabel="Goal value"
                placeholder={unit}
                placeholderTextColor={c.secondary}
                keyboardType="decimal-pad"
                value={target}
                onChangeText={setTarget}
                style={{
                  color: c.ice,
                  padding: 12,
                  borderBottomWidth: 1,
                  borderColor: c.line,
                }}
              />
            )}
            <Button
              loading={busy}
              disabled={Platform.OS === "web"}
              label={mode === "Run" ? "Start Run" : "Start Walk"}
              onPress={() => void perform(begin)}
            />
            {Platform.OS === "web" && (
              <Label>Use a native development build to record.</Label>
            )}
          </>
        )}
        {a && result && (
          <>
            {active && (
              <Label>
                {a.status === "paused"
                  ? "GPS paused"
                  : age > 15000
                    ? "Acquiring GPS or weak signal"
                    : "GPS recording"}
              </Label>
            )}
            <Label style={styles.metric}>
              {(result.distance / 1000).toFixed(2)} km
            </Label>
            <Label>
              {clock(result.moving)} moving · {clock(result.pace)} /km average
            </Label>
            <Label>
              {clock(result.elapsed)} elapsed
              {result.gain !== null
                ? " · " + Math.round(result.gain) + " m gain"
                : ""}
            </Label>
            {active && a.goal && (
              <Label>
                Goal:{" "}
                {a.goal.unit === "km"
                  ? (result.distance / 1000).toFixed(2)
                  : Math.floor(result.moving / 60)}{" "}
                / {a.goal.value} {a.goal.unit}
              </Label>
            )}
            {active && (
              <Button
                secondary
                label={showMap ? "Show statistics" : "Show map"}
                onPress={() => map(!showMap)}
              />
            )}
            {(summary || showMap) && (
              <View style={{ height: 220 }}>
                <RunningMap lines={result.lines} historical={summary} />
              </View>
            )}
            {summary && (
              <>
                <RouteInk lines={result.lines} />
                <Label>{new Date(a.started).toLocaleString()}</Label>
                {result.splits.map((split, i) => (
                  <Label key={i}>
                    Km {i + 1} · {clock(split)}
                  </Label>
                ))}
                {!result.splits.length && (
                  <Label>No full-kilometer splits</Label>
                )}
              </>
            )}
            {active && (
              <>
                <Button
                  loading={busy}
                  label={a.status === "paused" ? "Resume" : "Pause"}
                  onPress={() =>
                    void perform(async () => {
                      if (a.status === "recording") {
                        set(await transition((d) => pause(d, Date.now())));
                        await stop();
                      } else {
                        await enable(a.background);
                        await stop();
                        set(await transition((d) => resume(d, Date.now())));
                        try {
                          await collect(a.id, a.background, () =>
                            setError("GPS interrupted."),
                          );
                        } catch {
                          set(await transition((d) => pause(d, Date.now())));
                          throw Error("Could not resume GPS.");
                        }
                      }
                    })
                  }
                />
                <Button
                  secondary
                  disabled={busy}
                  label="Finish"
                  onPress={() =>
                    void perform(async () => {
                      set(await transition((d) => finish(d, Date.now())));
                      await stop();
                    })
                  }
                />
              </>
            )}
            {a.status === "finishing" && (
              <>
                <TextInput
                  accessibilityLabel="Activity name"
                  placeholder="Activity name (optional)"
                  placeholderTextColor={c.secondary}
                  value={name}
                  onChangeText={setName}
                  maxLength={80}
                  style={{
                    color: c.ice,
                    padding: 12,
                    borderBottomWidth: 1,
                    borderColor: c.line,
                  }}
                />
                <Button
                  loading={busy}
                  label="Save activity"
                  onPress={() =>
                    void perform(async () => {
                      await stop();
                      set(await transition((d) => save(d, name)));
                    })
                  }
                />
              </>
            )}
            {a.status === "saved" && (
              <>
                <View
                  ref={card}
                  collapsable={false}
                  style={{
                    backgroundColor: c.navy,
                    aspectRatio: 9 / 16,
                    padding: 22,
                    justifyContent: "center",
                    gap: 12,
                  }}
                >
                  <Label
                    style={{ color: c.lime, fontSize: 27, lineHeight: 34 }}
                  >
                    FunRun
                  </Label>
                  <Label
                    style={{
                      fontSize: 42,
                      lineHeight: 54,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {(result.distance / 1000).toFixed(2)} km
                  </Label>
                  <Label>
                    {clock(result.moving)} moving · {clock(result.pace)} /km
                  </Label>
                  {withRoute && <RouteInk lines={result.lines} />}
                </View>
                <View style={styles.row}>
                  <Label>Include exact route in card</Label>
                  <Switch
                    accessibilityLabel="Include exact route in card"
                    value={withRoute}
                    onValueChange={route}
                  />
                </View>
                <Button
                  secondary
                  disabled={busy || Platform.OS === "web"}
                  label="Share story image"
                  onPress={() =>
                    void perform(async () => {
                      if (card.current) await shareCard(card.current);
                    })
                  }
                />
                <Button
                  label="Share statistics"
                  onPress={() =>
                    void perform(async () => {
                      await Share.share({
                        message: `FunRun · ${a.mode}\n${(result.distance / 1000).toFixed(2)} km · ${clock(result.moving)} moving · ${clock(result.pace)} /km`,
                      });
                    })
                  }
                />
              </>
            )}
            {a.status !== "saved" && (
              <Button
                secondary
                disabled={busy}
                label="Discard activity"
                onPress={discard}
              />
            )}
          </>
        )}
        {!active && <Button secondary label="Back to GO" onPress={exit} />}
      </Page>
    </SafeAreaView>
  );
}
