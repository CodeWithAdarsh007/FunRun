import React from "react";
import { router } from "expo-router";
import { Page, Button } from "../src/ui";
export default function NotFound() {
  return (
    <Page eyebrow="404" title="That path is not here.">
      <Button
        label="Back to Explore"
        onPress={() => router.replace("/(tabs)")}
      />
    </Page>
  );
}
