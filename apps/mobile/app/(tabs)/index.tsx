import React, { useRef, useState, useEffect, useCallback } from "react";
import { BackHandler, Platform, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useReducedMotion } from "react-native-reanimated";
import { Button, Label } from "../../src/ui";
import { colors as c } from "../../src/theme";
import { demoAllowed, useSession } from "../../src/session";
import { DemoMap } from "../../src/maps/DemoMap";
import { demoTerritories, closedTerritory } from "../../src/demo/fixtures";

import { useGame } from "../../src/demo/context";
import { Guide } from "../../src/Guide";
import RunningMap from "../../src/maps/RunningMap";
import { locate, authorizedPosition } from "../../src/running/gps";
import type { Sample } from "../../src/running/model";
import type { TerritoryBounds } from "@funrun/shared";
import {
  ChallengeActions,
  ChallengeEditor,
  TerritoryDetails,
  useViewportTerritories,
} from "../../src/conquest/ui";
export default function Explore() {
  const { demo, setDemo, first } = useSession();
  const [position, setPosition] = useState<Sample>();
  const [locationError, setLocationError] = useState("");
  useFocusEffect(
    useCallback(() => {
      if (demo) return;
      let live = true;
      void authorizedPosition()
        .then((value) => {
          if (live && value) setPosition(value);
        })
        .catch(() => {});
      return () => {
        live = false;
      };
    }, [demo]),
  );
  const [selected, setSelected] = useState<string>();
  const [bounds, setBounds] = useState<TerritoryBounds>();
  const liveTerritories = useViewportTerritories(bounds);
  const selectedTerritory = liveTerritories.items.find(
    (t) => t.id === selected,
  );
  const sheet = useRef<BottomSheet>(null);
  const [s] = useGame();
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();
  const territory = [...demoTerritories, closedTerritory].find(
    (t) => t.id === selected,
  );
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!selected) return false;
      sheet.current?.close();
      setSelected(undefined);
      return true;
    });
    return () => listener.remove();
  }, [selected]);
  if (first) return <Guide done={() => {}} />;
  if (!demo)
    return (
      <View style={{ flex: 1, backgroundColor: c.ink }}>
        <View style={{ flex: 1 }}>
          <RunningMap
            position={position}
            territories={liveTerritories.items}
            onTerritory={setSelected}
            onViewport={setBounds}
          />
        </View>
        <View style={{ paddingHorizontal: 16 }}>
          {!!locationError && <Label>{locationError}</Label>}
          {liveTerritories.error && <Label>Territories unavailable.</Label>}
          {liveTerritories.needsZoom && (
            <Label>Zoom in to see nearby territories.</Label>
          )}
          {!demo && (
            <Button
              secondary
              label="Show my location"
              onPress={() => {
                setLocationError("");
                void locate()
                  .then(setPosition)
                  .catch((e) => setLocationError(e.message));
              }}
            />
          )}
          {demoAllowed() && (
            <Button
              secondary
              label="Explore the development demo"
              onPress={() => setDemo(true)}
            />
          )}
        </View>
        {selectedTerritory && (
          <BottomSheet
            ref={sheet}
            key={selectedTerritory.id}
            snapPoints={["50%", "82%"]}
            enableDynamicSizing={false}
            enablePanDownToClose
            onClose={() => setSelected(undefined)}
            backgroundStyle={{ backgroundColor: c.navy }}
            handleIndicatorStyle={{ backgroundColor: c.secondary }}
          >
            <BottomSheetScrollView
              contentContainerStyle={{ padding: 16, gap: 8 }}
            >
              <TerritoryDetails territory={selectedTerritory} />
              <ChallengeActions territory={selectedTerritory} />
              <ChallengeEditor
                key={selectedTerritory.name + selectedTerritory.targetM}
                territory={selectedTerritory}
              />
              <Button
                label="Close territory details"
                secondary
                onPress={() => setSelected(undefined)}
              />
            </BottomSheetScrollView>
          </BottomSheet>
        )}
      </View>
    );
  return (
    <View style={{ flex: 1 }}>
      <DemoMap
        selected={selected}
        onSelect={(id) => {
          setSelected(id);
          sheet.current?.snapToIndex(0);
        }}
      />
      <BottomSheet
        ref={sheet}
        index={-1}
        snapPoints={["29%", "75%"]}
        onChange={(i) => setExpanded(i === 1)}
        enableDynamicSizing={false}
        enablePanDownToClose
        animateOnMount={!reduce}
        onClose={() => setSelected(undefined)}
        backgroundStyle={{ backgroundColor: c.navy }}
        handleIndicatorStyle={{ backgroundColor: c.secondary }}
      >
        {territory && (
          <BottomSheetScrollView
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 4,
              paddingBottom: 16,
              gap: 2,
            }}
          >
            <Label style={{ color: c.secondary, fontSize: 12 }}>
              {territory === closedTerritory
                ? "Unavailable"
                : s.owned.includes(territory.id)
                  ? "Your territory"
                  : territory.status === "neutral"
                    ? "Unclaimed"
                    : "Rival territory"}{" "}
              · Demo
            </Label>
            <Label
              style={{
                fontSize: 24,
                lineHeight: 28,
                fontFamily: "SpaceGrotesk_700Bold",
              }}
            >
              {territory.name}{" "}
              {territory.challengeDistanceM
                ? territory.challengeDistanceM / 1000 + " km"
                : ""}
            </Label>
            <Button
              disabled={territory.id === closedTerritory.id}
              label={
                territory.id === closedTerritory.id
                  ? "Access closed"
                  : "Preview challenge setup"
              }
              onPress={() => {
                sheet.current?.close();
                router.push({
                  pathname: "/(tabs)/go",
                  params: { territory: territory.id },
                });
              }}
            />
            <Button
              secondary
              label={expanded ? "Collapse details" : "Expand details"}
              onPress={() => {
                setExpanded(!expanded);
                sheet.current?.snapToIndex(expanded ? 0 : 1);
              }}
            />
            {expanded && (
              <Label>
                Owner:{" "}
                {s.owned.includes(territory.id)
                  ? "Practice runner"
                  : territory.status === "rival"
                    ? "Mira"
                    : "Unclaimed"}
                . Distance and route coverage are required. Shield and cooldown
                durations await pilot rules. Stay on public paths.
              </Label>
            )}
            <Button
              secondary
              label="Close details"
              onPress={() => sheet.current?.close()}
            />
          </BottomSheetScrollView>
        )}
      </BottomSheet>
    </View>
  );
}
