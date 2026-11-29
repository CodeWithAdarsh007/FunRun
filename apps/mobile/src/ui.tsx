import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextProps,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ReduceMotion,
} from "react-native-reanimated";
import Svg, { Path, Circle } from "react-native-svg";
import { colors as c, tokens, motion } from "./theme";

export function Label({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}
export function Heading({ children }: React.PropsWithChildren) {
  return (
    <Label accessibilityRole="header" style={styles.heading}>
      {children}
    </Label>
  );
}
export function Page({
  children,
  eyebrow,
  title,
  header,
  compact,
}: React.PropsWithChildren<{
  eyebrow: string;
  title: string;
  header?: React.ReactNode;
  compact?: boolean;
}>) {
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.content, compact && { gap: 8 }]}
    >
      {header}
      <Label style={styles.eyebrow}>{eyebrow}</Label>
      <Heading>{title}</Heading>
      {children}
    </ScrollView>
  );
}
export function Button({
  label,
  onPress,
  disabled = false,
  loading = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  secondary?: boolean;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View style={animated}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.97, {
            duration: motion.press,
            reduceMotion: ReduceMotion.System,
          });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, {
            duration: motion.press,
            reduceMotion: ReduceMotion.System,
          });
        }}
        style={[
          styles.button,
          secondary && styles.secondaryButton,
          (disabled || loading) && { opacity: 0.5 },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={c.ink} />
        ) : (
          <Label
            style={{
              color: secondary ? c.ice : c.ink,
              fontFamily: tokens.font.strong,
              textAlign: "center",
            }}
          >
            {label}
          </Label>
        )}
      </Pressable>
    </Animated.View>
  );
}
export type IconName = "explore" | "arena" | "go" | "crew" | "you" | "arrow";
const paths: Record<IconName, string> = {
  explore: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
  arena: "M12 2l8 4v6c0 5-8 10-8 10S4 17 4 12V6zM8 12l3 3 5-6",
  go: "M9 4l10 8-10 8z",
  crew: "M2 21v-3c0-4 10-4 10 0v3M14 15c4-2 8 0 8 3v3M17 3a4 4 0 0 1 0 8",
  you: "M4 21v-3c0-6 16-6 16 0v3",
  arrow: "M4 12h16M14 6l6 6-6 6",
};
export function Icon({
  name,
  color = c.ice,
}: {
  name: IconName;
  color?: string;
}) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={paths[name]} />
      {(name === "you" || name === "crew") && (
        <Circle cx={name === "you" ? 12 : 7} cy={7} r={4} />
      )}
    </Svg>
  );
}
export type StateKind =
  | "loading"
  | "empty"
  | "error"
  | "offline"
  | "permission-denied"
  | "pending-review"
  | "unavailable";
const states: Record<StateKind, string> = {
  loading: "Loading",
  empty: "Nothing here yet",
  error: "Something went wrong",
  offline: "You are offline",
  "permission-denied": "Location permission needed",
  "pending-review": "Awaiting review",
  unavailable: "Not available yet",
};
export function State({
  kind,
  detail,
  retry,
}: {
  kind: StateKind;
  detail: string;
  retry?: () => void;
}) {
  return (
    <View style={styles.state} accessibilityLiveRegion="polite">
      {kind === "loading" && <ActivityIndicator color={c.lime} />}
      <Label style={styles.subheading}>{states[kind]}</Label>
      <Label style={styles.muted}>{detail}</Label>
      {retry && <Button label="Try again" onPress={retry} secondary />}
    </View>
  );
}
export const styles = StyleSheet.create({
  text: {
    color: c.ice,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: tokens.font.body,
  },
  heading: {
    fontFamily: tokens.font.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    marginBottom: 24,
  },
  subheading: { fontFamily: tokens.font.display, fontSize: 22, lineHeight: 28 },
  eyebrow: {
    color: c.secondary,
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 12,
  },
  page: { flex: 1, backgroundColor: c.ink },
  content: { padding: 24, paddingBottom: 36, gap: 12 },
  muted: { color: c.secondary },
  button: {
    minHeight: 52,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: c.lime,
    borderRadius: tokens.radius.button,
    justifyContent: "center",
    marginVertical: 6,
  },
  secondaryButton: {
    backgroundColor: c.navy,
    borderColor: c.line,
    borderWidth: 1,
  },
  state: { paddingVertical: 28, gap: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderColor: c.line,
  },
  metric: {
    fontFamily: tokens.font.display,
    fontSize: 62,
    lineHeight: 72,
    fontVariant: ["tabular-nums"],
  },
});
