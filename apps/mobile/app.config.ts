import type { ExpoConfig } from "expo/config";
import brand from "../../packages/shared/brand.json";

const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  scheme: brand.scheme,
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  plugins: ["expo-router", "expo-font"],
  ios: { supportsTablet: false, bundleIdentifier: "com.funrun.mobile" },
  android: { package: "com.funrun.mobile" },
  web: { bundler: "metro", output: "single" },
};
export default config;
