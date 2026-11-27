import React, { createContext, useContext, useReducer } from "react";
import { game, initial, type Action, type Game } from "./game";
const Context = createContext<[Game, React.Dispatch<Action>]>([
  initial,
  () => {},
]);
export function GameProvider({
  children,
  enabled,
}: React.PropsWithChildren<{ enabled: boolean }>) {
  const state = useReducer(game, initial);
  const dispatch = state[1];
  React.useEffect(() => {
    if (!enabled) dispatch({ type: "reset" });
  }, [enabled, dispatch]);
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
export const useGame = () => useContext(Context);
