export async function requestNotificationPermission() {
  if (!("Notification" in globalThis) || !globalThis.isSecureContext)
    return "unavailable";
  return (await Notification.requestPermission()) === "granted"
    ? "granted"
    : "declined";
}
