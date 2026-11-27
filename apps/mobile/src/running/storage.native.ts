import * as SQLite from "expo-sqlite";
import type { Activity } from "./model";
let connection: Promise<SQLite.SQLiteDatabase> | undefined;
function db() {
  return (connection ??= (async () => {
    const d = await SQLite.openDatabaseAsync("funrun-private.db");
    await d.execAsync(
      "PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS activities (id TEXT PRIMARY KEY, status TEXT NOT NULL, data TEXT NOT NULL); CREATE UNIQUE INDEX IF NOT EXISTS one_activity_draft ON activities ((1)) WHERE status != 'saved';",
    );
    return d;
  })().catch((e) => {
    connection = undefined;
    throw e;
  }));
}
export async function draft() {
  const row = await (
    await db()
  ).getFirstAsync<{ data: string }>(
    "SELECT data FROM activities WHERE status != 'saved' LIMIT 1",
  );
  return row ? (JSON.parse(row.data) as Activity) : null;
}
export async function history() {
  return (
    await (
      await db()
    ).getAllAsync<{ data: string }>(
      "SELECT data FROM activities WHERE status = 'saved' ORDER BY id DESC",
    )
  ).map((row) => JSON.parse(row.data) as Activity);
}
let queue: Promise<unknown> = Promise.resolve();
export function change(update: (a: Activity | null) => Activity | null) {
  const write = queue.then(() => writeDraft(update));
  queue = write.catch(() => undefined);
  return write;
}
async function writeDraft(update: (a: Activity | null) => Activity | null) {
  const d = await db();
  let result: Activity | null = null;
  await d.withExclusiveTransactionAsync(async (tx) => {
    await tx.execAsync("PRAGMA busy_timeout=5000");
    const row = await tx.getFirstAsync<{ data: string }>(
      "SELECT data FROM activities WHERE status != 'saved' LIMIT 1",
    );
    const existing = row ? (JSON.parse(row.data) as Activity) : null;
    result = update(existing);
    if (result === existing) return;
    if (result)
      await tx.runAsync(
        "INSERT INTO activities VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET status=excluded.status, data=excluded.data",
        result.id,
        result.status,
        JSON.stringify(result),
      );
    if (existing && (!result || result.id !== existing.id))
      await tx.runAsync("DELETE FROM activities WHERE id=?", existing.id);
  });
  return result as Activity | null;
}
