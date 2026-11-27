import * as Location from "expo-location";
import { enable } from "../running/gps.native";
jest.mock("expo-location", () => ({
  Accuracy: { High: 4 },
  hasServicesEnabledAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  requestBackgroundPermissionsAsync: jest.fn(),
}));
jest.mock("expo-task-manager", () => ({ defineTask: jest.fn() }));
jest.mock("../running/storage", () => ({ change: jest.fn() }));
const services = jest.mocked(Location.hasServicesEnabledAsync);
const foreground = jest.mocked(Location.requestForegroundPermissionsAsync);
const background = jest.mocked(Location.requestBackgroundPermissionsAsync);
beforeEach(() => {
  jest.resetAllMocks();
  services.mockResolvedValue(true);
});
const permission = (granted: boolean, canAskAgain = true) =>
  ({
    granted,
    canAskAgain,
    status: granted
      ? Location.PermissionStatus?.GRANTED
      : Location.PermissionStatus?.DENIED,
    expires: "never",
  }) as Location.LocationPermissionResponse;
test("disabled services do not prompt for permissions", async () => {
  services.mockResolvedValue(false);
  await expect(enable()).rejects.toThrow("Turn on");
  expect(foreground).not.toHaveBeenCalled();
});
test("permanently denied foreground permission links the flow to settings", async () => {
  foreground.mockResolvedValue(permission(false, false));
  await expect(enable()).rejects.toThrow("system settings");
  expect(background).not.toHaveBeenCalled();
});
test("approximate location is insufficient for route recording", async () => {
  foreground.mockResolvedValue({
    ...permission(true),
    android: { accuracy: "coarse" },
  });
  await expect(enable()).rejects.toThrow("precise");
});
test("foreground use never requests background access", async () => {
  foreground.mockResolvedValue(permission(true));
  await expect(enable()).resolves.toBeUndefined();
  expect(background).not.toHaveBeenCalled();
});
test("declining opt-in screen-off permission leaves foreground available", async () => {
  foreground.mockResolvedValue(permission(true));
  background.mockResolvedValue(permission(false));
  await expect(enable(true)).rejects.toThrow("foreground recording");
  await expect(enable()).resolves.toBeUndefined();
});
