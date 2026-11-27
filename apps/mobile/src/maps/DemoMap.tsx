import React, { useState } from "react";
import { View, Pressable, TextInput, Platform } from "react-native";
import Svg, { Path, Polygon, Text as T, Rect, G } from "react-native-svg";
import { demoTerritories, closedTerritory } from "../demo/fixtures";
import { useGame } from "../demo/context";
import { Label } from "../ui";
import brand from "../../../../packages/shared/brand.json";
import { cartography } from "../theme";
const { ink, canvas: paper } = cartography;
const roads = [
  "M-10 53Q80 61 140 41T380 26",
  "M-12 106L55 96 109 81 167 93 237 67 360 71",
  "M-10 170L80 151 156 161 212 145 362 150",
  "M-5 235Q90 211 146 221L250 201 374 196",
  "M-10 284L87 265 144 280 235 243 380 254",
  "M0 370L98 337 157 349 226 327 368 317",
  "M22 -10L44 78 61 141 74 220 94 298 106 440",
  "M82 -5L106 70 121 135 149 221 169 291 202 441",
  "M184 -5L173 62 195 121 210 162 231 238 265 323 287 440",
  "M285 -5L260 79 279 144 292 206 304 286 344 420",
];
export function DemoMap({
  selected,
  onSelect,
}: {
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const [s] = useGame();
  const [panel, setPanel] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [zoom, setZoom] = useState(false);
  const status = (id: string) =>
    id === closedTerritory.id
      ? "Unavailable"
      : id === s.attack
        ? "Under attack"
        : id === "demo-grove" && s.defense === "shielded"
          ? "Shielded"
          : s.owned.includes(id)
            ? id === "demo-grove" && s.defense === "incoming"
              ? "Under attack"
              : "Yours"
            : id === "demo-canal"
              ? "Unclaimed"
              : "Rival";
  const list = [...demoTerritories, closedTerritory].filter(
    (t) =>
      (filter === "All" || status(t.id) === filter) &&
      t.name.toLowerCase().includes(query.toLowerCase()),
  );
  const control = (name: string, fn: () => void, active = false) => (
    <Pressable
      key={name}
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={fn}
      style={{
        minHeight: 44,
        justifyContent: "center",
        paddingHorizontal: 12,
        backgroundColor: active ? ink : "#fafbf7",
        borderRadius: 4,
      }}
    >
      <Label style={{ color: active ? "white" : ink, fontSize: 13 }}>
        {name}
      </Label>
    </Pressable>
  );
  return (
    <View style={{ flex: 1, backgroundColor: paper }}>
      <Svg
        style={{ flex: 1 }}
        width="100%"
        height="100%"
        viewBox={zoom ? "24 55 270 320" : "0 -80 360 585"}
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect x="-100" y="-200" width="600" height="900" fill={paper} />
        <Path
          d="M-60 -160Q190 -15 236 -95T490 -11L490 15Q288 -27 205 -7T-65 -72Z M305 130Q238 263 326 358T382 590L460 590V110Z"
          fill={cartography.water}
        />
        <Path
          d="M-18 261L140 238 178 337 126 393 0 422Z M166 -36L288 -59 299 9 172 35Z"
          fill={cartography.park}
        />
        {Array.from({ length: 88 }, (_, i) => {
          const x = (i % 11) * 35 - 15,
            y = Math.floor(i / 11) * 72 - 95;
          return (
            <G key={i} transform={"rotate(-12 " + x + " " + y + ")"}>
              <Rect
                x={x}
                y={y}
                width={16 + (i % 9)}
                height={20 + (i % 13)}
                rx={2}
                fill={cartography.blocks}
              />
              <Rect
                x={x + 3}
                y={y + 35}
                width={12 + (i % 14)}
                height={12}
                fill="#dbded4"
              />
            </G>
          );
        })}
        {roads.map((d, i) => (
          <Path
            key={d}
            d={d}
            stroke="white"
            strokeWidth={i % 3 === 0 ? 8 : 4}
            fill="none"
          />
        ))}
        <Path
          d="M-20 446Q87 373 155 236T171 66Q170 -22 245 -120"
          stroke="#c5bc9e"
          strokeWidth={11}
          fill="none"
        />
        <Path
          d="M-20 446Q87 373 155 236T171 66Q170 -22 245 -120"
          stroke="#fff7d5"
          strokeWidth={8}
          fill="none"
        />
        {list.map((t) => {
          const st = status(t.id),
            color =
              st === "Unavailable"
                ? "#858986"
                : st === "Unclaimed"
                  ? "#50696a"
                  : st === "Rival"
                    ? "#7053b5"
                    : st === "Under attack"
                      ? "#bb4c36"
                      : "#64841c";
          const press = () => onSelect(t.id);
          return (
            <G
              key={t.id}
              onClick={Platform.OS === "web" ? press : undefined}
              onPress={Platform.OS === "web" ? undefined : press}
            >
              <Polygon
                points={t.points}
                fill={color}
                fillOpacity={0.14}
                stroke={color}
                strokeDasharray={
                  st === "Unavailable"
                    ? "2 5"
                    : st === "Unclaimed"
                      ? "6 3"
                      : undefined
                }
                strokeWidth={selected === t.id ? 4 : 2}
              />
              <T
                x={t.center[0]}
                y={t.center[1]}
                textAnchor="middle"
                fontFamily="sans-serif"
                fontWeight="bold"
                fontSize={15}
                fill={ink}
              >
                {t.name}
              </T>
              <T
                x={t.center[0]}
                y={t.center[1] + 16}
                textAnchor="middle"
                fontFamily="sans-serif"
                fontSize={10}
                fill={ink}
              >
                {st}
              </T>
            </G>
          );
        })}
        <Path
          d="M32 191L67 179 98 185 122 167 132 143"
          stroke="white"
          strokeWidth={6}
          fill="none"
        />
        <Path
          d="M32 191L67 179 98 185 122 167 132 143"
          stroke="#087a71"
          strokeWidth={3}
          fill="none"
        />
        <T x={24} y={37} fontSize={10} fill="#586762">
          Market Street
        </T>
        <T x={220} y={280} fontSize={11} fill="#456475">
          Millwater Canal
        </T>
        <T x={46} y={412} fontSize={11} fill="#516951">
          South Gardens
        </T>
      </Svg>
      <View
        style={{ position: "absolute", top: 16, left: 16, right: 16, gap: 8 }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Label
              style={{
                fontSize: 27,
                lineHeight: 32,
                color: ink,
                fontFamily: "SpaceGrotesk_700Bold",
              }}
            >
              {brand.name}
            </Label>
            <Label style={{ color: ink, fontSize: 12 }}>
              Millwater · illustrative district
            </Label>
          </View>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {control("Search", () =>
              setPanel(panel === "search" ? "" : "search"),
            )}
            {control("Filter", () =>
              setPanel(panel === "filter" ? "" : "filter"),
            )}
          </View>
        </View>
        {panel === "search" && (
          <View style={{ backgroundColor: "white", padding: 8 }}>
            <TextInput
              autoFocus
              accessibilityLabel="Search territories"
              placeholder="Territory name"
              value={query}
              onChangeText={setQuery}
              style={{ padding: 12 }}
            />
            {list.map((t) =>
              control(t.name, () => {
                onSelect(t.id);
                setPanel("");
              }),
            )}
            {!list.length && (
              <Label style={{ color: ink }}>No matching territories</Label>
            )}
          </View>
        )}
        {panel === "filter" && (
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {[
              "All",
              "Unclaimed",
              "Yours",
              "Rival",
              "Under attack",
              "Shielded",
              "Unavailable",
            ].map((v) =>
              control(
                v,
                () => {
                  setFilter(v);
                  setPanel("");
                },
                filter === v,
              ),
            )}
          </View>
        )}
      </View>
      <View style={{ position: "absolute", bottom: 12, right: 12 }}>
        {control(zoom ? "Recenter" : "Zoom in", () => {
          setZoom(!zoom);
          setQuery("");
          setFilter("All");
        })}
      </View>
    </View>
  );
}
