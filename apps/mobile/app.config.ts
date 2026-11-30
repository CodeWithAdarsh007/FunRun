import type { ExpoConfig } from "expo/config";
import {
  AndroidConfig,
  withStringsXml,
  type ConfigPlugin,
} from "expo/config-plugins";
import brand from "../../packages/shared/brand.json";

const withMapboxPublicToken: ConfigPlugin = (config) =>
  withStringsXml(config, (config) => {
    const token = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
    const name = "mapbox_access_token";
    config.modResults = AndroidConfig.Strings.removeStringItem(
      name,
      config.modResults,
    );
    if (token && /^pk\.[\w.-]+$/.test(token)) {
      config.modResults = AndroidConfig.Strings.setStringItem(
        [{ $: { name, translatable: "false" }, _: token }],
        config.modResults,
      );
    }
    return config;
  });

const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  scheme: brand.scheme,
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "../../assets/branding/funrun-icon.png",
  plugins: [
    "expo-router",
    "expo-font",
    "@rnmapbox/maps",
    "expo-sqlite",
    "expo-sharing",
    "expo-notifications",
    [
      "expo-image-picker",
      {
        photosPermission: "Allow FunRun to choose a profile photo.",
        cameraPermission: "Allow FunRun to take a profile photo.",
        microphonePermission: false,
      },
    ],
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
  android: {
    package: "com.funrun.mobile",
    allowBackup: false,
    adaptiveIcon: {
      foregroundImage: "../../assets/branding/funrun-adaptive-foreground.png",
      backgroundColor: "#07111F",
    },
  },
  web: {
    bundler: "metro",
    output: "single",
    favicon: "../../assets/branding/funrun-favicon.png",
  },
};
export default withMapboxPublicToken(config);
