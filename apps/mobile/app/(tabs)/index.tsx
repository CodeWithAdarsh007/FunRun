import React, { useRef, useState, useEffect } from "react";
import { BackHandler, Platform, View } from "react-native";
import { router } from "expo-router";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { useReducedMotion } from "react-native-reanimated";
import { brand } from "@funrun/shared";
import { Button, Heading, Label, Page, State } from "../../src/ui";
import { colors as c } from "../../src/theme";
import { demoAllowed, useSession } from "../../src/session";
import { DemoMap } from "../../src/maps/DemoMap";
import { demoTerritories } from "../../src/demo/fixtures";
import { nativeMapProvider } from "../../src/maps/provider";

export default function Explore() {
  const { demo, setDemo } = useSession();
  const [selected, setSelected] = useState<string>();
  const sheet = useRef<BottomSheet>(null);
  const reduce = useReducedMotion();
  const territory = demoTerritories.find((t) => t.id === selected);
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
  if (!demo)
    return (
      <Page eyebrow="EXPLORE" title={brand.name}>
        <Label style={{ fontSize: 20, lineHeight: 30 }}>
          Your next run starts with a place.
        </Label>
        <State
          kind="unavailable"
          detail={nativeMapProvider.unavailableReason!}
        />
        {demoAllowed() && (
          <Button
            label="Explore the development demo"
            onPress={() => setDemo(true)}
          />
        )}
        <Label>
          Only reviewed, safe geographical territories will be playable.
          Browsing never requires sharing your location.
        </Label>
        <Button
          secondary
          label="How challenges work"
          onPress={() => router.push("/flow/onboarding")}
        />
      </Page>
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
        snapPoints={["55%", "85%"]}
        enableDynamicSizing={false}
        enablePanDownToClose
        animateOnMount={!reduce}
        onClose={() => setSelected(undefined)}
        backgroundStyle={{ backgroundColor: c.navy }}
        handleIndicatorStyle={{ backgroundColor: c.secondary }}
      >
        {territory && (
          <BottomSheetScrollView
            contentContainerStyle={{ padding: 24, gap: 8 }}
          >
            <Label>DEMO TERRITORY · {territory.status.toUpperCase()}</Label>
            <Heading>{territory.name}</Heading>
            <Label>
              {territory.challengeDistanceM / 1000} km challenge · route
              coverage also required
            </Label>
            <Label>
              Illustrative boundary. No GPS validation, ownership change or XP
              is available in this demo.
            </Label>
            <Button
              label="Preview challenge setup"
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
              label="Close details"
              onPress={() => sheet.current?.close()}
            />
          </BottomSheetScrollView>
        )}
      </BottomSheet>
    </View>
  );
}
