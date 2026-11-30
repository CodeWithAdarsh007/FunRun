import React, { useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";
import { Button, Label, Page } from "../../src/ui";
import {
  useSocial,
  type Athlete,
  type FriendAction,
} from "../../src/social/context";
import { Avatar, CompactAction, Field, Section } from "../../src/fitness/ui";
import { usePreferences } from "../../src/fitness/preferences";
import { distanceLabel, paceLabel } from "../../src/fitness/model";
import { clock } from "../../src/running/model";

export default function Crew() {
  const { enabled, social, error, search, friend, refresh } = useSocial();
  const {
    prefs: { units },
  } = usePreferences();
  const [username, setUsername] = useState("");
  const [result, setResult] = useState<Athlete | null>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not complete this action.",
      );
    } finally {
      setBusy(false);
    }
  };
  const perform = (id: string, action: FriendAction) =>
    void run(async () => {
      await friend(id, action);
      if (action === "block") setResult(undefined);
    });
  const existing = social?.friends.find((f) => f.id === result?.id);
  return (
    <Page title="Crew" compact>
      {!enabled ? (
        <>
          <Label>Find friends and share selected activities with them.</Label>
          <Button
            label="Sign in"
            secondary
            onPress={() => router.push("/account")}
          />
        </>
      ) : (
        <>
          {error && (
            <>
              <Label>Could not refresh friends.</Label>
              <Button
                label="Try again"
                secondary
                onPress={() => void refresh(true)}
              />
            </>
          )}
          <Section title="Find friends">
            <Field
              value={username}
              onChangeText={(v) => {
                setUsername(v);
                setResult(undefined);
              }}
              placeholder="Exact username"
              accessibilityLabel="Exact username"
              autoCapitalize="none"
            />
            <Button
              label="Search"
              secondary
              loading={busy}
              disabled={!username.trim()}
              onPress={() =>
                void run(async () => {
                  setResult(await search(username));
                })
              }
            />
            {result === null && (
              <Label>No discoverable athlete found with that username.</Label>
            )}
            {result && (
              <View style={{ gap: 6 }}>
                <Avatar athlete={result.id} name={result.name} />
                <Label>
                  {result.name} · @{result.username}
                </Label>
                {!!result.bio && <Label>{result.bio}</Label>}
                {existing ? (
                  <Label>
                    {existing.state === "accepted"
                      ? "Friends"
                      : existing.state === "incoming"
                        ? "Incoming request"
                        : "Request sent"}
                  </Label>
                ) : (
                  result.requests && (
                    <Button
                      label="Send friend request"
                      disabled={busy}
                      onPress={() => perform(result.id, "send")}
                    />
                  )
                )}
                <CompactAction
                  label="Block athlete"
                  secondary
                  disabled={busy}
                  onPress={() => perform(result.id, "block")}
                />
              </View>
            )}
            {!!message && (
              <Label accessibilityLiveRegion="polite">{message}</Label>
            )}
          </Section>
          {social && (
            <>
              <Section title="Friend requests">
                {!social.friends.some((f) => f.state !== "accepted") && (
                  <Label>No pending friend requests.</Label>
                )}
                {social.friends
                  .filter((f) => f.state !== "accepted")
                  .map((f) => (
                    <View key={f.id} style={{ gap: 4 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Avatar athlete={f.id} name={f.name} />
                        <Label>
                          {f.name} ·{" "}
                          {f.state === "incoming" ? "Incoming" : "Sent"}
                        </Label>
                      </View>
                      {f.state === "incoming" ? (
                        <>
                          <CompactAction
                            label="Accept request"
                            disabled={busy}
                            onPress={() => perform(f.id, "accept")}
                          />
                          <CompactAction
                            label="Decline request"
                            secondary
                            disabled={busy}
                            onPress={() => perform(f.id, "decline")}
                          />
                        </>
                      ) : (
                        <CompactAction
                          label="Cancel request"
                          secondary
                          disabled={busy}
                          onPress={() => perform(f.id, "cancel")}
                        />
                      )}
                      <CompactAction
                        label="Block athlete"
                        secondary
                        disabled={busy}
                        onPress={() => perform(f.id, "block")}
                      />
                    </View>
                  ))}
              </Section>
              <Section title="Friends">
                {!social.friends.some((f) => f.state === "accepted") && (
                  <Label>Accepted friends will appear here.</Label>
                )}
                {social.friends
                  .filter((f) => f.state === "accepted")
                  .map((f) => (
                    <View key={f.id} style={{ gap: 4 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Avatar athlete={f.id} name={f.name} />
                        <Label>
                          {f.name}
                          {f.username ? " · @" + f.username : ""}
                        </Label>
                      </View>
                      {!!f.bio && <Label>{f.bio}</Label>}
                      <CompactAction
                        label="Remove friend"
                        secondary
                        disabled={busy}
                        onPress={() => perform(f.id, "remove")}
                      />
                      <CompactAction
                        label="Block athlete"
                        secondary
                        disabled={busy}
                        onPress={() => perform(f.id, "block")}
                      />
                    </View>
                  ))}
              </Section>
              <Section title="Shared activities">
                {!social.feed.length && (
                  <Label>
                    Activities your friends choose to share will appear here.
                  </Label>
                )}
                {social.feed.map((f) => (
                  <View
                    key={f.actor + ":" + f.id}
                    style={{ flexDirection: "row", gap: 8 }}
                  >
                    <Avatar athlete={f.actor} name={f.name} />
                    <View style={{ flex: 1 }}>
                      <Label>
                        {f.title} · {f.name}
                      </Label>
                      <Label>
                        {f.mode} · {distanceLabel(f.distance, units)} ·{" "}
                        {clock(f.moving)} ·{" "}
                        {paceLabel(
                          f.distance > 0 && f.moving > 0
                            ? (f.moving * 1000) / f.distance
                            : null,
                          units,
                        )}
                      </Label>
                      <Label>
                        Shared {new Date(f.at).toLocaleDateString()}
                      </Label>
                    </View>
                  </View>
                ))}
              </Section>
            </>
          )}
        </>
      )}
    </Page>
  );
}
