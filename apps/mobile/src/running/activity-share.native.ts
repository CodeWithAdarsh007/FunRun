import { captureRef, releaseCapture } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { PixelRatio, Platform, type View } from "react-native";
export async function shareCard(view: View) {
  if (!(await Sharing.isAvailableAsync()))
    throw Error("Image sharing is unavailable on this device.");
  // ViewShot takes output pixels on Android and renders in screen points on iOS.
  const scale = Platform.OS === "ios" ? PixelRatio.get() : 1;
  const uri = await captureRef(view, {
    format: "png",
    quality: 1,
    width: 1080 / scale,
    height: 1920 / scale,
    result: "tmpfile",
  });
  try {
    await Sharing.shareAsync(uri, {
      mimeType: "image/png",
      UTI: "public.png",
      dialogTitle: "Share FunRun activity",
    });
  } finally {
    releaseCapture(uri);
  }
}
