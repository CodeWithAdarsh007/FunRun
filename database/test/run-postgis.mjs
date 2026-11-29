import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const runtime = createRequire(
  resolve(process.argv[2] ?? "artifacts/task-005-b", "package.json"),
);
const load = (name) => import(pathToFileURL(runtime.resolve(name)).href);
const { PGlite } = await load("@electric-sql/pglite");
const { postgis } = await load("@electric-sql/pglite-postgis");
const pg = new PGlite({ extensions: { postgis } });
try {
  await pg.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable
    as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  `);
  for (const file of [
    "database/migrations/202611270004_profiles.sql",
    "database/migrations/202611290005_territory_geometry.sql",
    "database/migrations/202611290006_territory_gameplay.sql",
    "database/migrations/202611290008_athletes_and_friends.sql",
    "database/test/territory.sql",
    "database/test/social.sql",
  ]) {
    await pg.exec(readFileSync(file, "utf8"));
    process.stdout.write(`PASS ${file}\n`);
  }
} finally {
  await pg.close();
}
