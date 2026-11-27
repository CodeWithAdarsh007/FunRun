import { change, draft, history } from "../running/storage.native";
import { finish, started } from "../running/model";

jest.mock("expo-sqlite", () => {
  const rows = new Map<string, { status: string; data: string }>();
  const db = {
    execAsync: async () => {},
    getFirstAsync: async () =>
      [...rows.values()].find((row) => row.status !== "saved") ?? null,
    getAllAsync: async () =>
      [...rows.values()].filter((row) => row.status === "saved"),
    runAsync: async (
      sql: string,
      id: string,
      status?: string,
      data?: string,
    ) => {
      if (sql.startsWith("DELETE")) rows.delete(id);
      else if (status && data) rows.set(id, { status, data });
    },
    withExclusiveTransactionAsync: async (fn: (tx: unknown) => Promise<void>) =>
      fn(db),
  };
  return { openDatabaseAsync: async () => db };
});

test("draft recovery, short-run save and cancellation leave real history independent", async () => {
  const a = started("Run", 1000, false);
  await change(() => a);
  expect(await draft()).toEqual(a);
  await change((d) =>
    d ? { ...finish(d, 2000), status: "saved", name: "Short run" } : null,
  );
  expect(await draft()).toBeNull();
  expect(await history()).toEqual([
    expect.objectContaining({ id: a.id, name: "Short run", sync: "local" }),
  ]);
  await change(() => started("Walk", 3000, false));
  await change(() => null);
  expect(await draft()).toBeNull();
  expect(await history()).toHaveLength(1);
});
