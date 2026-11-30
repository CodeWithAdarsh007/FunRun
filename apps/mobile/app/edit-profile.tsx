import React, { useEffect, useState } from "react";
import { Switch, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Button, Label, Page } from "../src/ui";

import { useColors } from "../src/appearance";
import { Field } from "../src/fitness/ui";
import { AvatarEditor } from "../src/fitness/AvatarEditor";
import { useSocial, type Athlete } from "../src/social/context";

export default function EditProfile() {
  const colors = useColors();
  const { social, edit, enabled, error } = useSocial();
  const [form, setForm] = useState<Athlete>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (social?.profile) setForm(social.profile);
  }, [social?.profile]);
  const change = (p: Partial<Athlete>) =>
    setForm((old) => (old ? { ...old, ...p } : old));
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page title="Edit profile" compact>
        {form && enabled ? (
          <>
            <AvatarEditor key={form.id} name={form.name} />
            <Label>Display name</Label>
            <Field
              accessibilityLabel="Display name"
              value={form.name}
              maxLength={40}
              onChangeText={(name) => change({ name })}
            />
            <Label>Username</Label>
            <Field
              accessibilityLabel="Username"
              value={form.username ?? ""}
              autoCapitalize="none"
              maxLength={24}
              onChangeText={(username) => change({ username })}
            />
            <Label>Bio</Label>
            <Field
              accessibilityLabel="Bio"
              value={form.bio}
              maxLength={160}
              multiline
              onChangeText={(bio) => change({ bio })}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Label>Discoverable by exact username</Label>
              <Switch
                accessibilityLabel="Discoverable profile"
                value={form.discoverable}
                onValueChange={(discoverable) => change({ discoverable })}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Label>Accept friend requests</Label>
              <Switch
                accessibilityLabel="Accept friend requests"
                value={form.requests}
                onValueChange={(requests) => change({ requests })}
              />
            </View>
            <Button
              label="Save profile"
              loading={busy}
              onPress={() => {
                setBusy(true);
                setMessage("");
                void edit(form)
                  .then(() => setMessage("Profile saved."))
                  .catch((e) =>
                    setMessage(
                      e instanceof Error
                        ? e.message
                        : "Could not save your profile.",
                    ),
                  )
                  .finally(() => setBusy(false));
              }}
            />
            {!!message && (
              <Label accessibilityLiveRegion="polite">{message}</Label>
            )}
          </>
        ) : (
          <Label>
            {!enabled
              ? "Sign in to edit your profile."
              : error
                ? "Profile editing is unavailable right now."
                : "Loading your profile…"}
          </Label>
        )}
        <Button
          label="Back"
          secondary
          onPress={() =>
            router.canGoBack() ? router.back() : router.navigate("/(tabs)/you")
          }
        />
      </Page>
    </SafeAreaView>
  );
}
