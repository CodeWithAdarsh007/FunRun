import React, { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { usePreventRemove } from "@react-navigation/native";
import { Share, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../src/auth";
import { useColors } from "../src/appearance";
import { Button, Label, Page } from "../src/ui";
import { Field } from "../src/fitness/ui";
import { activityOwner } from "../src/fitness/model";
import { useFitness } from "../src/fitness/use-fitness";
import { clearAvatarCache } from "../src/fitness/avatar";
import { draft } from "../src/running/storage";
import {
  clearDeletion,
  pendingDeletion,
  removeAccountCaches,
  requestDeletion,
  saveDeletion,
  type DeletionMarker,
} from "../src/deletion";

export default function DeleteAccount() {
  const colors = useColors();
  const { session, forgetDeletedAccount } = useAuth();
  const { supported } = useLocalSearchParams<{ supported?: string }>();
  const { facts } = useFitness();
  const [marker, setMarker] = useState<DeletionMarker>();
  const [stage, setStage] = useState<
    "loading" | "warning" | "confirm" | "recover" | "settings" | "welcome"
  >("loading");
  const [confirmation, setConfirmation] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const pending = useRef<DeletionMarker | undefined>(undefined);
  const { access_token: token, user } = session ?? {};
  const canReauthenticate =
    !!token && !!user && (!marker || marker.actor === user.id);

  usePreventRemove(!!marker || busy, () => {});
  useEffect(() => {
    if (stage === "settings") router.dismissTo("/settings");
    else if (stage === "welcome") router.replace("/welcome");
  }, [stage]);

  const run = async (action: () => Promise<void>, clear = true) => {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    if (clear) setMessage("");
    try {
      await action();
    } catch {
      setMessage("Could not complete this step. Try again.");
    } finally {
      active.current = false;
      setBusy(false);
    }
  };

  const remember = (value: DeletionMarker | undefined) => {
    pending.current = value;
    setMarker(value);
  };

  const complete = async (value: DeletionMarker) => {
    const checkpoint = { ...value, confirmed: true } as const;
    await saveDeletion(checkpoint);
    remember(checkpoint);
    const cleanup = removeAccountCaches(value.actor);
    try {
      await cleanup;
      clearAvatarCache();
      const signedOut = await forgetDeletedAccount(value.actor);
      await clearDeletion();
      remember(undefined);
      setStage(signedOut ? "welcome" : "settings");
    } catch {
      setStage("recover");
      setMessage(
        "Your account was deleted. Retry to finish clearing its data from this device.",
      );
    }
  };

  const handle = async (
    value: DeletionMarker,
    operation: "resume" | "cancel",
    state?: string,
  ) => {
    if (value.confirmed) {
      await complete(value);
      return;
    }
    let result =
      state ??
      (await requestDeletion(operation, { receipt: value.receipt })).state;
    if (result === "unknown" && operation !== "cancel")
      result = (await requestDeletion("cancel", { receipt: value.receipt }))
        .state;
    if (result === "complete") {
      await complete(value);
      return;
    }
    if (result === "unstarted" || result === "invalid_credentials") {
      setStage("confirm");
      if (result === "invalid_credentials")
        setMessage("Your password could not be verified. Try again.");
      return;
    }
    if (
      result === "unknown" ||
      result === "cancelled" ||
      result === "invalid_intent"
    ) {
      await clearDeletion();
      remember(undefined);
      setStage(
        result === "cancelled" || operation === "cancel"
          ? "settings"
          : "warning",
      );
      if (result !== "cancelled")
        setMessage(
          "The confirmation expired. Start again to delete your account.",
        );
      return;
    }
    setStage("recover");
    setMessage(
      result === "pending"
        ? "Your account is being deleted. Retry to finish."
        : "Could not confirm deletion. Reconnect and retry.",
    );
  };

  useEffect(() => {
    let live = true;
    void pendingDeletion()
      .then((value) => {
        if (!live) return;
        setStage(value ? "recover" : "warning");
        if (value) {
          remember(value);
          // Wait for Auth restoration before deciding which local session to clear.
          setMessage("Resume to check the status of your deletion.");
        }
      })
      .catch(() => {
        if (live) setStage("warning");
      });
    return () => {
      live = false;
    };
  }, []);

  const submit = () =>
    void run(async () => {
      if (!token || !user || confirmation !== "DELETE" || !password) return;
      const localDraft = await draft();
      if (localDraft && activityOwner(localDraft) === user.id) {
        setMessage(
          "Finish or discard your active recording before deleting your account.",
        );
        return;
      }
      let value = pending.current;
      if (!value) {
        const result = await requestDeletion("prepare", { token });
        if (
          result.state !== "prepared" ||
          !result.receipt ||
          !/^[0-9a-f]{64}$/.test(result.receipt)
        ) {
          setMessage("Account deletion is currently unavailable.");
          return;
        }
        value = { actor: user.id, receipt: result.receipt };
        await saveDeletion(value);
        remember(value);
      }
      const result = requestDeletion("start", {
        token,
        receipt: value.receipt,
        confirmation,
        password,
      });
      setPassword("");
      await handle(value, "resume", (await result).state);
    });

  const cancel = () =>
    marker
      ? void run(() => handle(marker, "cancel"))
      : router.dismissTo("/settings");
  const exportStats = async () => {
    const csv = [
      "Date,Type,Distance (m),Moving time (s),Elapsed time (s)",
      ...facts.map(({ a, m }) =>
        [
          new Date(a.started).toISOString(),
          a.mode,
          m.distance,
          m.moving,
          m.elapsed,
        ].join(","),
      ),
    ].join("\n");
    await Share.share({ message: csv, title: "FunRun activity statistics" });
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.ink }}>
      <Page title="Delete your account?" compact>
        {!!message && <Label accessibilityLiveRegion="polite">{message}</Label>}
        {stage === "loading" && <Label>Checking deletion status…</Label>}
        {stage === "warning" && (
          <>
            <Label style={{ color: colors.coral }}>
              Deletion is permanent.
            </Label>
            <Label>
              Your account and profile photo, friendships and requests, shared
              activities, achievements and notifications will be removed.
            </Label>
            <Label>
              Your private activity history and pending territory submissions on
              this device will also be erased after deletion is confirmed.
            </Label>
            <Label>
              Your territories will become unclaimed. Active challenges
              involving your account will end without awarding territory.
            </Label>
            <Button
              label="Export activity statistics"
              secondary
              disabled={!facts.length || !session || busy}
              onPress={() => void run(exportStats)}
            />
            {supported === "yes" && canReauthenticate && (
              <Button
                label="Continue"
                secondary
                onPress={() => setStage("confirm")}
              />
            )}
            {(supported !== "yes" || !canReauthenticate) && (
              <Label>Account deletion is currently unavailable.</Label>
            )}
            <Button label="Cancel" secondary onPress={cancel} />
          </>
        )}
        {stage === "confirm" && (
          <View style={{ gap: 8 }}>
            <Label>
              Verify your identity and type DELETE to permanently delete your
              account.
            </Label>
            {canReauthenticate && (
              <>
                <Field
                  accessibilityLabel="Current password"
                  placeholder="Current password"
                  secureTextEntry
                  autoComplete="current-password"
                  editable={!busy}
                  value={password}
                  onChangeText={setPassword}
                />
                <Field
                  accessibilityLabel="Type DELETE"
                  placeholder="Type DELETE"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  editable={!busy}
                  value={confirmation}
                  onChangeText={setConfirmation}
                />
                <Button
                  label="Permanently delete account"
                  destructive
                  loading={busy}
                  disabled={confirmation !== "DELETE" || !password}
                  onPress={submit}
                />
              </>
            )}
            {!canReauthenticate && (
              <Label>
                Your sign-in expired. Cancel and sign in again to verify your
                account.
              </Label>
            )}
            <Button label="Cancel" secondary disabled={busy} onPress={cancel} />
          </View>
        )}
        {stage === "recover" && marker && (
          <Button
            label="Resume deletion"
            loading={busy}
            onPress={() => void run(() => handle(marker, "resume"))}
          />
        )}
      </Page>
    </SafeAreaView>
  );
}
