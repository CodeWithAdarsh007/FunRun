import React, { useState } from "react";
import { Platform, View } from "react-native";
import { useAuth } from "../auth";
import { Button, Label } from "../ui";
import { Avatar } from "./ui";
import { saveAvatar, useAvatar } from "./avatar";
import { pickAvatar } from "./pick-avatar";

export function AvatarEditor({ name }: { name: string }) {
  const { session } = useAuth();
  const { record, refresh } = useAvatar(session?.user.id);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Awaited<
    ReturnType<typeof pickAvatar>
  > | null>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not update photo.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function choose(camera: boolean) {
    const photo = await pickAvatar(camera);
    if (photo) setValue(photo);
  }
  return (
    <View style={{ gap: 4 }}>
      <Avatar
        name={name}
        size={72}
        photo={value === null ? undefined : (value?.uri ?? record?.uri)}
      />
      {record?.supported && session && (
        <>
          <Button
            label="Change photo"
            secondary
            disabled={busy}
            onPress={() => setOpen(!open)}
          />
          {open && (
            <>
              <Button
                label="Choose from gallery"
                secondary
                disabled={busy}
                onPress={() => void run(() => choose(false))}
              />
              {Platform.OS !== "web" && (
                <Button
                  label="Take photo"
                  secondary
                  disabled={busy}
                  onPress={() => void run(() => choose(true))}
                />
              )}
              {record.path && (
                <Button
                  label="Remove photo"
                  secondary
                  disabled={busy}
                  onPress={() => setValue(null)}
                />
              )}
              {value !== undefined && (
                <>
                  <Button
                    label={value ? "Save photo" : "Confirm removal"}
                    loading={busy}
                    onPress={() =>
                      void run(async () => {
                        try {
                          await saveAvatar(
                            session.user.id,
                            session.access_token,
                            record.path,
                            value?.bytes ?? null,
                          );
                        } catch (error) {
                          refresh();
                          throw error;
                        }
                        setValue(undefined);
                        setOpen(false);
                        setMessage(value ? "Photo saved." : "Photo removed.");
                      })
                    }
                  />
                  <Button
                    label="Cancel photo change"
                    secondary
                    disabled={busy}
                    onPress={() => {
                      setValue(undefined);
                      setOpen(false);
                    }}
                  />
                </>
              )}
            </>
          )}
        </>
      )}
      {record && !record.supported && (
        <Label>Profile photos are currently unavailable.</Label>
      )}
      {!!message && <Label accessibilityLiveRegion="polite">{message}</Label>}
    </View>
  );
}
