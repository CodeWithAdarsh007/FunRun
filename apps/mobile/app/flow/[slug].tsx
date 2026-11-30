import React from "react";
import { Redirect, router, usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Page, Label } from "../../src/ui";

import { useColors } from "../../src/appearance";
import { Guide } from "../../src/Guide";
import { useSession } from "../../src/session";
import { useGame } from "../../src/demo/context";

export default function Flow() {
  const colors = useColors();
  const screen = usePathname().split("/").pop() ?? "";
  const { demo } = useSession();
  const [s] = useGame();
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/(tabs)");
  if (screen === "settings") return <Redirect href="/settings" />;
  if (screen === "notifications") return <Redirect href="/notifications" />;
  if (screen === "achievements") return <Redirect href="/achievements" />;
  if (screen === "activity-history" && !demo)
    return <Redirect href="/local-history" />;
  if (["login", "registration", "profile-setup"].includes(screen))
    return (
      <Redirect
        href={{
          pathname: "/account",
          params: { register: String(screen === "registration") },
        }}
      />
    );
  if (screen === "onboarding")
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
        <Guide done={back} />
      </SafeAreaView>
    );
  const content =
    screen === "privacy-safety"
      ? {
          title: "Privacy and safety",
          text: "Use public paths and obey local signs. Keep your phone away while moving. Your location stays private during free recording. Territory participation sends eligible GPS evidence for validation and displays captured boundaries to other athletes. Friend summaries contain activity statistics and no raw route. Exact routes are shared only when you include them in a story image.",
        }
      : screen === "battle-details"
        ? {
            title: "How territory works",
            text: "Opt in to claim unowned ground along measured routes. Owners set an attack target based on their validated activity. Attack and defense each count only measured distance inside the territory from a single activity. A successful attack opens a 24-hour defense window.",
          }
        : {
            title:
              screen === "activity-history"
                ? "Practice history"
                : "Page unavailable",
            text:
              screen === "activity-history"
                ? "Simulated activities stay in practice."
                : "Open Home to keep exploring FunRun.",
          };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page title={content.title}>
        <Label>{content.text}</Label>
        {demo &&
          screen === "activity-history" &&
          s.history.map((item, i) => (
            <Label key={i}>
              {item.kind} · {item.meters / 1000} km
            </Label>
          ))}
        <Button label="Back" secondary onPress={back} />
      </Page>
    </SafeAreaView>
  );
}
