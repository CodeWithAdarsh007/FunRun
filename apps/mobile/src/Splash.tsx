import Svg, { Path } from "react-native-svg";
import React, { useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  useReducedMotion,
  ReduceMotion,
} from "react-native-reanimated";
import { brand } from "@funrun/shared";
import { colors, motion, tokens } from "./theme";

export function Splash() {
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0);
  const textStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: reduced ? 0 : motion.splash,
      reduceMotion: ReduceMotion.System,
    });
    const timeout = setTimeout(
      () => setVisible(false),
      reduced ? 0 : motion.splash + 100,
    );
    return () => clearTimeout(timeout);
  }, [opacity, reduced]);
  if (!visible) return null;
  return (
    <Animated.View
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
      <Animated.View style={textStyle}>
        <Svg width={90} height={34} viewBox="0 0 90 34">
          <Path
            d="M2 26l22-14 16 7 30-15 17 4"
            stroke={colors.lime}
            strokeWidth={3}
            fill="none"
          />
        </Svg>
      </Animated.View>
      <Animated.Text
        style={[
          { fontFamily: tokens.font.display, fontSize: 48, color: colors.lime },
          textStyle,
        ]}
      >
        {brand.name}
      </Animated.Text>
    </Animated.View>
  );
}
