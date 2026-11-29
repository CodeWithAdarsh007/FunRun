import React from "react";
import { Image, View } from "react-native";
import { brand } from "@funrun/shared";

export const shieldArt = require("../../../assets/branding/funrun-shield.png");
export const wordmarkArt = require("../../../assets/branding/funrun-wordmark.png");
const lockupArt = require("../../../assets/branding/funrun-lockup.png");

export function BrandLogo({
  width,
  stacked = false,
}: {
  width: number;
  stacked?: boolean;
}) {
  if (stacked) {
    return (
      <Image
        source={lockupArt}
        accessibilityLabel={brand.name}
        resizeMode="contain"
        style={{ width, maxWidth: "100%", height: width * (699 / 917) }}
      />
    );
  }
  const shieldWidth = width * 0.25;
  const wordmarkWidth = width - shieldWidth - 6;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={brand.name}
      style={{ width, flexDirection: "row", alignItems: "center", gap: 6 }}
    >
      <Image
        source={shieldArt}
        resizeMode="contain"
        style={{ width: shieldWidth, height: shieldWidth * (523 / 494) }}
      />
      <Image
        source={wordmarkArt}
        resizeMode="contain"
        style={{ width: wordmarkWidth, height: wordmarkWidth * (155 / 917) }}
      />
    </View>
  );
}
