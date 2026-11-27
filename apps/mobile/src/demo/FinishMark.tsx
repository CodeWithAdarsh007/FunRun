import React, { useEffect } from "react";
import Svg, { Polygon, Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  useReducedMotion,
} from "react-native-reanimated";
import { demoTerritories } from "./fixtures";
import { colors as c, motion } from "../theme";
const Outline = Animated.createAnimatedComponent(Polygon);
const Shield = Animated.createAnimatedComponent(Path);
export function FinishMark({
  id,
  defense,
  reduce,
}: {
  id: string;
  defense: boolean;
  reduce: boolean;
}) {
  const t = demoTerritories.find((t) => t.id === id)!;
  const system = useReducedMotion();
  const trace = useSharedValue(0),
    fill = useSharedValue(0);
  useEffect(() => {
    const instant = reduce || system;
    trace.value = withTiming(1, { duration: instant ? 0 : 460 });
    fill.value = withDelay(
      instant ? 0 : 330,
      withTiming(1, {
        duration: instant ? 0 : defense ? motion.shield : motion.capture - 330,
      }),
    );
  }, [id, reduce, system, trace, fill, defense]);
  const props = useAnimatedProps(() => ({
    strokeDashoffset: 560 * (1 - trace.value),
    fillOpacity: fill.value * 0.85,
  }));
  const shield = useAnimatedProps(() => ({ opacity: fill.value }));
  return (
    <Svg
      width="100%"
      height={156}
      viewBox={[t.center[0] - 100, t.center[1] - 95, 200, 190].join(" ")}
    >
      <Outline
        points={t.points}
        fill={c.lime}
        stroke={c.lime}
        strokeWidth={4}
        strokeDasharray="560 560"
        animatedProps={props}
      />
      {defense && (
        <Shield
          transform={"translate(" + t.center.join(" ") + ")"}
          d="M0 -23l20 7v16q0 16-20 26-20-10-20-26v-16z"
          fill={c.ink}
          animatedProps={shield}
        />
      )}
    </Svg>
  );
}
