import React, { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import Svg, { Path, Polygon, Text as SvgText } from "react-native-svg";
import { demoTerritories } from "../demo/fixtures";
import { colors as c } from "../theme";
import { Button, Label } from "../ui";

export function DemoMap({
  selected,
  onSelect,
}: {
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "neutral">("all");
  const territories = demoTerritories.filter(
    (t) => filter === "all" || t.status === "neutral",
  );
  return (
    <View style={{ flex: 1, backgroundColor: "#142735" }}>
      <View style={{ padding: 20, gap: 8 }}>
        <Label style={{ fontSize: 12, letterSpacing: 2 }}>
          ILLUSTRATIVE NEIGHBORHOOD
        </Label>
        <Button
          secondary
          label={
            filter === "all"
              ? "Filter: all territories"
              : "Filter: unclaimed only"
          }
          onPress={() => setFilter(filter === "all" ? "neutral" : "all")}
        />
      </View>
      <Svg
        width="100%"
        height="100%"
        style={{ flex: 1 }}
        viewBox="0 0 360 430"
        accessibilityLabel="Fictional territory illustration, not a geographic map"
      >
        <Path
          d="M-10 250Q150 190 370 245M150 -10Q120 150 210 440M0 45L360 5M0 405L360 355"
          fill="none"
          stroke="#344958"
          strokeWidth={18}
        />
        <Path
          d="M-10 250Q150 190 370 245M150 -10Q120 150 210 440M0 45L360 5M0 405L360 355"
          fill="none"
          stroke="#60717C"
          strokeWidth={1}
        />
        {territories.map((t) => {
          const color =
            t.status === "owned"
              ? c.lime
              : t.status === "rival"
                ? c.coral
                : c.slate;
          return (
            <React.Fragment key={t.id}>
              <Polygon
                points={t.points}
                fill={color}
                fillOpacity={selected === t.id ? 0.3 : 0.13}
                stroke={color}
                strokeWidth={selected === t.id ? 3 : 1.5}
                {...(Platform.OS === "web"
                  ? { onClick: () => onSelect(t.id) }
                  : { onPress: () => onSelect(t.id) })}
              />
              <SvgText
                x={t.center[0]}
                y={t.center[1]}
                fill={c.ice}
                fontSize={12}
                fontFamily="sans-serif"
                textAnchor="middle"
                {...(Platform.OS === "web"
                  ? { onClick: () => onSelect(t.id) }
                  : { onPress: () => onSelect(t.id) })}
              >
                {t.name}
              </SvgText>
              <SvgText
                x={t.center[0]}
                y={t.center[1] + 20}
                fill={color}
                fontSize={10}
                fontFamily="sans-serif"
                textAnchor="middle"
              >
                {t.status === "neutral"
                  ? "UNCLAIMED"
                  : t.status === "owned"
                    ? "YOURS · DEMO"
                    : "RIVAL · DEMO"}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <View style={{ flexDirection: "row", gap: 8, marginVertical: 12 }}>
          {territories.map((t) => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={`${t.name} · ${t.status}`}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: 48,
                padding: 8,
                borderBottomWidth: 2,
                borderColor: selected === t.id ? c.lime : c.slate,
                opacity: pressed ? 0.6 : 1,
              })}
              onPress={() => onSelect(t.id)}
            >
              <Label style={{ fontSize: 12 }}>{t.name}</Label>
            </Pressable>
          ))}
        </View>
        <Label style={{ color: c.secondary, fontSize: 11 }}>
          Original illustration · no real-world boundaries or live locations
        </Label>
      </View>
    </View>
  );
}
