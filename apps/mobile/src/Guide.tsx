import React, { useState } from "react";
import { View } from "react-native";
import Svg, { Path, Polygon } from "react-native-svg";
import { Button, Heading, Label } from "./ui";
import { useSession, demoAllowed } from "./session";
import { colors as c } from "./theme";
const pages = [
  [
    "Discover your city",
    "Explore a district and tap a boundary to see who holds it.",
  ],
  [
    "Run to claim",
    "Choose a neutral territory. Cover the required distance and route to qualify.",
  ],
  [
    "Hold your ground",
    "A successful attack opens a defense window. A successful defense protects your territory.",
  ],
  [
    "Move safely",
    "Stay on public paths. Practice uses a simulated route and never asks for location.",
  ],
];
export function Guide({ done }: { done: () => void }) {
  const [page, set] = useState(0);
  const { setDemo, complete } = useSession();
  const finish = (demo: boolean) => {
    complete();
    if (demo) setDemo(true);
    done();
  };
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        padding: 24,
        backgroundColor: c.ink,
        gap: 14,
      }}
    >
      <Label>Field guide {page + 1} / 4</Label>
      <Svg height={150} viewBox="0 0 300 150">
        <Polygon
          points="12,45 100,14 201,29 282,66 212,130 55,112"
          fill={c.navy}
          stroke={c.lime}
        />
        <Path
          d={
            [
              "M28 78L85 51 135 69",
              "M28 78L85 51 135 69 178 45",
              "M28 78L85 51 135 69 178 45 234 69",
              "M28 78L85 51 135 69 178 45 234 69 200 98",
            ][page]
          }
          stroke={c.lime}
          strokeWidth={5}
          fill="none"
        />
      </Svg>
      <Heading>{pages[page][0]}</Heading>
      <Label>{pages[page][1]}</Label>
      <Button
        label={
          page === 3 && demoAllowed()
            ? "Enter practice"
            : page === 3
              ? "Explore"
              : "Continue"
        }
        onPress={() => (page === 3 ? finish(demoAllowed()) : set(page + 1))}
      />
      <Button secondary label="Skip guide" onPress={() => finish(false)} />
    </View>
  );
}
