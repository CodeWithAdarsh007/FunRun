import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSession } from "./session";
import {
  shieldPath,
  staticRunnerPath,
  wordmarkLimePath,
  wordmarkWhitePath,
} from "./splash-art";
import { colors } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const shieldWidth = 148;

export function Splash() {
  const systemReduced = useReducedMotion();
  const { reduced } = useSession();
  const staticPose = systemReduced || reduced;
  const progress = useSharedValue(0);

  useEffect(() => {
    if (staticPose) return;
    progress.value = withRepeat(
      withTiming(1, { duration: 2300, easing: Easing.linear }),
      -1,
    );
    return () => cancelAnimation(progress);
  }, [progress, staticPose]);

  const runner = useAnimatedStyle(() => {
    const t = progress.value;
    return {
      opacity: Math.min(1, t * 20, (1 - t) * 13),
      transform: [
        { translateX: (0.08 + 0.69 * t) * shieldWidth },
        { translateY: (0.63 + 0.27 * (1 - t) ** 2) * shieldWidth },
      ],
    };
  });
  const limbs = useAnimatedProps(() => {
    const cycle = progress.value * Math.PI * 2 * 6;
    const swing = Math.sin(cycle);
    const lead = Math.max(0, Math.cos(cycle));
    const trail = Math.max(0, -Math.cos(cycle));
    return {
      d: `M 13 9 L ${9 - 3 * swing} 12 L ${5 - 4 * swing} ${11 + 2 * swing}
        M 13 9 L ${17 + 3 * swing} 13 L ${21 + 3 * swing} ${10 + 2 * swing}
        M 11 16 L ${11 + 5 * swing} 21 L ${11 + 8 * swing} ${27 - 4 * lead}
        M 11 16 L ${11 - 5 * swing} 21 L ${11 - 8 * swing} ${27 - 4 * trail}`,
    };
  });

  return (
    <View
      accessibilityLabel="FunRun starting"
      style={[
        StyleSheet.absoluteFillObject,
        {
          backgroundColor: colors.ink,
          alignItems: "center",
          justifyContent: "center",
          zIndex: 100,
        },
      ]}
    >
      <View style={{ width: shieldWidth, aspectRatio: 494 / 523 }}>
        <Svg width="100%" height="100%" viewBox="0 0 494 523">
          <Path d={shieldPath} fill={colors.lime} fillRule="evenodd" />
          {staticPose && (
            <Path d={staticRunnerPath} fill="white" fillRule="evenodd" />
          )}
        </Svg>
        {!staticPose && (
          <Animated.View
            style={[{ position: "absolute", left: -11, top: -25 }, runner]}
          >
            <Svg width={24} height={27} viewBox="0 0 25 28">
              <Circle cx={15.8} cy={4.4} r={3.3} fill="white" />
              <Path
                d="M 14 9 L 11 16"
                stroke="white"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <AnimatedPath
                animatedProps={limbs}
                stroke="white"
                fill="none"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        )}
      </View>
      <Svg
        width={260}
        height={44}
        style={{ marginTop: 5 }}
        viewBox="0 0 917 155"
      >
        <Path d={wordmarkWhitePath} fill="white" fillRule="evenodd" />
        <Path d={wordmarkLimePath} fill={colors.lime} fillRule="evenodd" />
      </Svg>
    </View>
  );
}
