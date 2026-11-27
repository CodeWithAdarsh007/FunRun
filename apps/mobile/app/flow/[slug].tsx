import React from "react";
import { router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Page, Label } from "../../src/ui";
import { screens } from "../../src/routes";
import { colors } from "../../src/theme";
import { Guide } from "../../src/Guide";
import { useSession } from "../../src/session";
import { useGame } from "../../src/demo/context";
export default function Flow() {
  const screen = usePathname().split("/").pop() ?? "";
  const prefs = useSession();
  const [s, d] = useGame();
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/(tabs)");
  if (screen === "onboarding")
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
        <Guide done={back} />
      </SafeAreaView>
    );
  if (screen === "settings" || screen === "activity-history")
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
        <Page
          eyebrow="YOU"
          title={screen === "settings" ? "Settings" : "Activity history"}
        >
          {screen === "settings" ? (
            <>
              <Button
                secondary
                label={"Haptics: " + (prefs.haptics ? "on" : "off")}
                onPress={() => prefs.setHaptics(!prefs.haptics)}
              />
              <Button
                secondary
                label={
                  "Reduced motion: " + (prefs.reduced ? "always" : "system")
                }
                onPress={() => prefs.setReduced(!prefs.reduced)}
              />
              <Button
                secondary
                label="Replay field guide"
                onPress={() => router.push("/flow/onboarding")}
              />
              {prefs.demo && (
                <Button
                  secondary
                  label="Reset practice progress"
                  onPress={() => d({ type: "reset" })}
                />
              )}
              <Button
                secondary
                label="Privacy and safety"
                onPress={() => router.push("/flow/privacy-safety")}
              />
              <Label>
                FunRun · Embarko Student Challenge 2026. Account management,
                export, deletion and push subscriptions require a connected
                account service.
              </Label>
            </>
          ) : s.history.length ? (
            s.history.map((h, i) => (
              <Label key={i}>
                {h.kind} · {h.meters / 1000} km · practice
              </Label>
            ))
          ) : (
            <Label>No completed activities.</Label>
          )}
          <Button label="Back" onPress={back} />
        </Page>
      </SafeAreaView>
    );
  if (screen === "login" || screen === "registration")
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
        <Page
          eyebrow="ACCOUNT"
          title={screen === "login" ? "Sign in" : "Create an account"}
        >
          <Label>
            Account access opens with the authentication service. You can
            explore without entering credentials.
          </Label>
          <Button
            disabled
            label={
              screen === "login"
                ? "Sign-in unavailable"
                : "Registration unavailable"
            }
            onPress={() => {}}
          />
          <Button
            secondary
            label={screen === "login" ? "View registration" : "View sign-in"}
            onPress={() =>
              router.replace(
                screen === "login" ? "/flow/registration" : "/flow/login",
              )
            }
          />
          <Button
            label="Return to Explore"
            onPress={() => router.replace("/(tabs)")}
          />
        </Page>
      </SafeAreaView>
    );
  const item = screens[screen as keyof typeof screens];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page
        eyebrow={
          item
            ? `${item.phase} / ${item.phase === "P01" ? "FOUNDATION" : "PLANNED SCREEN"}`
            : "NOT FOUND"
        }
        title={item?.title ?? "Screen unavailable"}
      >
        <Label>
          {item?.detail ?? "This route is not part of the screen inventory."}
        </Label>
        <Button
          label="Back"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)")
          }
        />
      </Page>
    </SafeAreaView>
  );
}
