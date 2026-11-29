import "react-native-gesture-handler";
import React from "react";
import { Platform, View } from "react-native";
import "../src/running/gps";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { SpaceGrotesk_700Bold } from "@expo-google-fonts/space-grotesk/700Bold";
import { Manrope_500Medium } from "@expo-google-fonts/manrope/500Medium";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { AuthProvider } from "../src/auth";
import { SessionProvider } from "../src/session";
import { colors } from "../src/theme";
import { Splash } from "../src/Splash";

export default function Root() {
  const [loaded, error] = useFonts({
    SpaceGrotesk_700Bold,
    Manrope_500Medium,
    Manrope_700Bold,
  });
  if (!loaded && !error) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ink }}>
      <View
        style={[
          { flex: 1 },
          Platform.OS === "web" && {
            width: "100%",
            maxWidth: 480,
            alignSelf: "center",
          },
        ]}
      >
        <SafeAreaProvider>
          <AuthProvider>
            <SessionProvider>
              <StatusBar style="light" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.ink },
                  animation: "none",
                }}
              />
              <Splash />
            </SessionProvider>
          </AuthProvider>
        </SafeAreaProvider>
      </View>
    </GestureHandlerRootView>
  );
}
