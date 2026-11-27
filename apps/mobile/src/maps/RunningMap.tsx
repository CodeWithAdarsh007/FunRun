import React from "react";
import { View } from "react-native";
import { Label } from "../ui";
import type { MapProps } from "./running-map-types";
export default function RunningMap(_props: MapProps) {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: "#EAEDE5",
      }}
    >
      <Label style={{ color: "#07111F" }}>Map preview unavailable on web</Label>
      <Label style={{ color: "#354942" }}>
        Open the Android or iOS development build for geographical maps and GPS.
      </Label>
    </View>
  );
}
