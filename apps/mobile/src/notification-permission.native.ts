import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
export async function requestNotificationPermission() {
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("activity-reminders", {
      name: "Activity reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return "granted";
  if (!current.canAskAgain) return "declined";
  return (await Notifications.requestPermissionsAsync()).granted
    ? "granted"
    : "declined";
}
