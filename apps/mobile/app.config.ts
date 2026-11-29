import type { ExpoConfig } from "expo/config";
import brand from "../../packages/shared/brand.json";

const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  scheme: brand.scheme,
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  plugins: [
    "expo-router",
    "expo-font",
    "@rnmapbox/maps",
    "expo-sqlite",
    "expo-sharing",
    "expo-notifications",
    [
      "expo-location",
      {
        isIosBackgroundLocationEnabled: true,
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true,
        locationWhenInUsePermission:
          "Allow FunRun to record your outdoor route.",
        locationAlwaysAndWhenInUsePermission:
          "Allow FunRun to continue recording an activity when your screen is locked.",
      },
    ],
  ],
  ios: { supportsTablet: false, bundleIdentifier: "com.funrun.mobile" },
  android: { package: "com.funrun.mobile", allowBackup: false },
  web: { bundler: "metro", output: "single" },
};
export default config;
