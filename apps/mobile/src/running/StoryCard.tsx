import React, { forwardRef } from "react";
import { View } from "react-native";
import { BrandLogo } from "../BrandLogo";
import { colors, tokens } from "../theme";
import { Label } from "../ui";
import { clock, statistics, type Mode } from "./model";
import { RouteInk } from "./RouteInk";

export const StoryCard = forwardRef<
  View,
  {
    mode: Mode;
    result: ReturnType<typeof statistics>;
    withRoute: boolean;
  }
>(function StoryCard({ mode, result, withRoute }, ref) {
  const stats = [
    ["Moving time", clock(result.moving)],
    ["Average pace", result.pace === null ? "--" : clock(result.pace) + " /km"],
    ...(result.gain === null
      ? []
      : [["Elevation gain", Math.round(result.gain) + " m"]]),
  ];
  return (
    <View
      ref={ref}
      collapsable={false}
      style={{
        backgroundColor: colors.ink,
        aspectRatio: 9 / 16,
        padding: "7%",
        overflow: "hidden",
      }}
    >
      <BrandLogo width={112} />
      <Label style={{ color: colors.secondary, marginTop: 18, fontSize: 12 }}>
        {mode.toUpperCase()}
      </Label>
      <Label
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{
          fontFamily: tokens.font.display,
          fontSize: 56,
          lineHeight: 66,
          fontVariant: ["tabular-nums"],
        }}
      >
        {(result.distance / 1000).toFixed(2)}{" "}
        <Label style={{ color: colors.secondary, fontSize: 22 }}>km</Label>
      </Label>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
          marginTop: 8,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        {stats.map(([label, value]) => (
          <View key={label}>
            <Label style={{ fontFamily: tokens.font.strong, fontSize: 16 }}>
              {value}
            </Label>
            <Label style={{ color: colors.secondary, fontSize: 11 }}>
              {label}
            </Label>
          </View>
        ))}
      </View>
      {withRoute && (
        <View style={{ flex: 1, marginTop: 12, justifyContent: "center" }}>
          <RouteInk lines={result.lines} height="100%" />
        </View>
      )}
    </View>
  );
});
