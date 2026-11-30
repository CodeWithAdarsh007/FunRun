import React, { useRef, useState } from "react";
import { Modal, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { router } from "expo-router";
import { useColors } from "../appearance";
import { useSession } from "../session";
import { Button, Icon, Label, State, useUiStyles, type IconName } from "../ui";
import { useFitness } from "../fitness/use-fitness";
import { usePreferences } from "../fitness/preferences";
import { distanceLabel, type Units } from "../fitness/model";
import { CompactAction, Section } from "../fitness/ui";
import { isPersonal, type CommunityRecord } from "./model";
import { useCommunity } from "./use-community";

const icons: Record<string, IconName> = {
  "weekly-10k": "go",
  weekend: "sun",
  "monthly-50k": "calendar",
  century: "trophy",
  consistency: "target",
  "ground-hunter": "explore",
  guardian: "arena",
};
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export const challengePeriod = (record: CommunityRecord) =>
  `${shortDate(record.startsAt)} – ${shortDate(record.endsAt)}`;
const endsAt = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
function amount(record: CommunityRecord, value: number, units: Units) {
  if (record.metric === "distance") return distanceLabel(value, units);
  if (record.metric === "days")
    return `${value} ${value === 1 ? "day" : "days"}`;
  if (record.metric === "defended")
    return `${value} ${value === 1 ? "defense" : "defenses"}`;
  return `${value} ${value === 1 ? "territory" : "territories"}`;
}

export function CommunityChallenges() {
  const fitness = useFitness();
  const community = useCommunity(
    fitness.facts,
    fitness.loaded && !fitness.error,
  );
  const {
    prefs: { units },
  } = usePreferences();
  const { reduced } = useSession();
  const reducedBySystem = useReducedMotion();
  const colors = useColors();
  const styles = useUiStyles();
  const [joining, setJoining] = useState<string>();
  const pending = useRef(false);
  const [failure, setFailure] = useState("");
  const [dismissed, setDismissed] = useState<Record<string, true>>({});
  const award =
    community.achievement &&
    !dismissed[`${community.actor}:${community.achievement.key}`]
      ? community.achievement
      : undefined;
  const join = async (item: CommunityRecord) => {
    if (pending.current) return;
    pending.current = true;
    setJoining(item.key);
    setFailure("");
    try {
      await community.join(item);
    } catch (e) {
      setFailure(
        e instanceof Error ? e.message : "Could not join this challenge.",
      );
    } finally {
      pending.current = false;
      setJoining(undefined);
    }
  };
  const dismiss = () => {
    if (!award) return;
    setDismissed((old) => ({
      ...old,
      [`${community.actor}:${award.key}`]: true,
    }));
    void community.dismiss(award.key).catch(() => {});
  };

  if (!community.records)
    return (
      <State
        kind={community.error ? "offline" : "loading"}
        detail={
          community.error
            ? "Community challenges could not be loaded."
            : "Loading community challenges…"
        }
        retry={community.error ? () => void community.refresh() : undefined}
      />
    );
  const discover = community.records.current.filter((r) => !r.joinedAt);
  const featured = discover.find((r) => r.joinable) ?? discover[0];
  const currentKey = new Set(community.records.current.map((r) => r.key));
  const active = community.records.joined.filter(
    (r) => !r.completed && currentKey.has(r.key),
  );

  const show = (record: CommunityRecord, feature = false) => {
    const local = isPersonal(record.metric);
    const result = record.completed !== undefined;
    const waitsForActivity =
      !!record.joinedAt &&
      local &&
      !result &&
      (!fitness.loaded || !!fitness.error);
    const progress = waitsForActivity ? undefined : record.progress;
    const fraction = Math.min(1, (progress ?? 0) / record.target);
    return (
      <View
        key={record.key}
        style={{
          gap: 6,
          backgroundColor: feature ? colors.navy : colors.ink,
          padding: feature ? 14 : 8,
          borderLeftWidth: feature ? 3 : 0,
          borderBottomWidth: feature ? 0 : 1,
          borderColor: feature ? colors.lime : colors.line,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name={icons[record.code] ?? "target"} color={colors.lime} />
          <Label style={[styles.subheading, { fontSize: 18, flex: 1 }]}>
            {record.name}
          </Label>
          {!!record.joinedAt && (
            <Label
              style={{
                color: result ? colors.lime : colors.secondary,
                fontSize: 12,
              }}
            >
              {result ? "Completed" : "Joined"}
            </Label>
          )}
        </View>
        <Label style={styles.muted}>{record.description}</Label>
        <Label style={{ color: colors.secondary, fontSize: 12 }}>
          {challengePeriod(record)} · ends {endsAt(record.endsAt)} local time
        </Label>
        <View
          style={{
            height: 5,
            borderRadius: 3,
            backgroundColor: colors.line,
            overflow: "hidden",
          }}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${record.name} progress`}
          accessibilityValue={{
            min: 0,
            max: 100,
            now: Math.round(fraction * 100),
          }}
        >
          <View
            style={{
              width: `${fraction * 100}%`,
              height: "100%",
              backgroundColor: colors.lime,
            }}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "space-between",
          }}
        >
          <Label>
            {progress === undefined
              ? "Activity progress unavailable"
              : amount(record, progress, units)}{" "}
            / {amount(record, record.target, units)}
          </Label>
          <Label style={{ color: colors.secondary, fontSize: 12 }}>
            {local ? "Personal · this device" : "Verified territory"}
          </Label>
        </View>
        {result && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Icon name="trophy" color={colors.lime} />
            <Label>Completion badge earned</Label>
          </View>
        )}
        {!record.joinedAt && community.actor && record.joinable && (
          <View style={{ alignSelf: "flex-start" }}>
            <CompactAction
              label={joining === record.key ? "Joining…" : "Join challenge"}
              disabled={!!joining || !community.online}
              onPress={() => void join(record)}
            />
          </View>
        )}
        {!record.joinedAt && !record.joinable && (
          <Label style={{ color: colors.secondary }}>Upcoming</Label>
        )}
      </View>
    );
  };

  return (
    <>
      <Label style={styles.muted}>
        Only activities finished after joining count. Challenge periods follow
        UTC.
      </Label>
      {!community.actor && (
        <Button
          label="Sign in to join challenges"
          secondary
          onPress={() => router.push("/account")}
        />
      )}
      {!community.online && (
        <View>
          <Label>
            {community.error
              ? "Offline · showing saved challenges."
              : "Showing last synced challenges."}
          </Label>
          <CompactAction
            label="Refresh challenges"
            onPress={() => void community.refresh()}
          />
        </View>
      )}
      {!!failure && <Label accessibilityLiveRegion="polite">{failure}</Label>}
      {featured && <Section title="Featured">{show(featured, true)}</Section>}
      {community.actor && (
        <Section title="My Challenges">
          {active.length ? (
            active.map((r) => show(r))
          ) : (
            <Label>No active challenges joined.</Label>
          )}
        </Section>
      )}
      <Section title="Discover">
        {discover.filter((r) => r.key !== featured?.key).map((r) => show(r))}
        {discover.length <= 1 && (
          <Label>No additional challenges this period.</Label>
        )}
      </Section>
      {community.actor && (
        <Section title="Completed">
          {community.completed.length ? (
            community.completed.map((r) => show(r))
          ) : (
            <Label>Your completed challenges will appear here.</Label>
          )}
        </Section>
      )}
      {!!award && (
        <Modal
          transparent
          animationType={reduced || reducedBySystem ? "none" : "fade"}
          onRequestClose={dismiss}
        >
          <View
            style={{
              flex: 1,
              padding: 24,
              justifyContent: "center",
              backgroundColor: "rgba(0,0,0,0.65)",
            }}
          >
            <View
              accessibilityViewIsModal
              style={{
                backgroundColor: colors.navy,
                borderColor: colors.line,
                borderWidth: 1,
                borderRadius: 12,
                padding: 22,
                gap: 12,
              }}
            >
              <Icon name="trophy" color={colors.lime} />
              <Label accessibilityRole="header" style={styles.subheading}>
                Congratulations
              </Label>
              <Label>
                {award.name} complete · {amount(award, award.target, units)}
              </Label>
              <Label style={styles.muted}>
                Your badge is available in Achievements.
              </Label>
              <Button label="Done" onPress={dismiss} />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}
