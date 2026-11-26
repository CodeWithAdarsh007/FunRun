import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { Button, State } from "../ui";
import { SessionProvider, useSession } from "../session";
import { Text, Pressable } from "react-native";

test("button invokes action and disabled/loading states block it", () => {
  const press = jest.fn();
  const view = render(<Button label="Start" onPress={press} />);
  fireEvent.press(view.getByRole("button", { name: "Start" }));
  expect(press).toHaveBeenCalledTimes(1);
  view.rerender(<Button label="Start" onPress={press} disabled />);
  fireEvent.press(view.getByRole("button", { name: "Start" }));
  view.rerender(<Button label="Start" onPress={press} loading />);
  fireEvent.press(view.getByRole("button", { name: "Start" }));
  expect(press).toHaveBeenCalledTimes(1);
});
test("offline state provides an actionable retry", () => {
  const retry = jest.fn();
  const view = render(
    <State kind="offline" detail="Reconnect to submit." retry={retry} />,
  );
  expect(view.getByText("You are offline")).toBeTruthy();
  fireEvent.press(view.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledTimes(1);
});
function DemoToggle() {
  const { demo, setDemo } = useSession();
  return (
    <Pressable onPress={() => setDemo(true)}>
      <Text>{demo ? "demo" : "production"}</Text>
    </Pressable>
  );
}
test("demo cannot activate without explicit development flag", () => {
  const previous = process.env.EXPO_PUBLIC_DEMO_ENABLED;
  process.env.EXPO_PUBLIC_DEMO_ENABLED = "false";
  const view = render(
    <SessionProvider>
      <DemoToggle />
    </SessionProvider>,
  );
  fireEvent.press(view.getByText("production"));
  expect(view.queryByText("demo")).toBeNull();
  if (previous === undefined) delete process.env.EXPO_PUBLIC_DEMO_ENABLED;
  else process.env.EXPO_PUBLIC_DEMO_ENABLED = previous;
});
