import { spawn } from "node:child_process";
import assert from "node:assert/strict";

// Run only against a disposable PostgreSQL/PostGIS database with migrations
// and the Supabase auth schemas installed. Uses standard libpq environment.
const actors = [
  "a0000000-0000-0000-0000-000000000005",
  "b0000000-0000-0000-0000-000000000006",
  "c0000000-0000-0000-0000-000000000007",
];
const run = (sql, canFail = false) =>
  new Promise((resolve, reject) => {
    const psql = spawn("psql", ["-X", "-Atq", "-v", "ON_ERROR_STOP=1"], {
      stdio: ["pipe", "pipe", "ignore"],
    });
    let stdout = "";
    psql.stdout.setEncoding("utf8").on("data", (data) => {
      stdout += data;
    });
    psql.on("error", reject);
    psql.on("exit", (code) => {
      if (code !== 0 && !canFail) reject(Error("psql statement failed"));
      else resolve({ code, value: stdout.trim().split("\n").at(-1) });
    });
    psql.stdin.end(sql);
  });
const authenticated = (actor, query) => `
  begin;
  set local role authenticated;
  select set_config('request.jwt.claim.sub','${actor}',true);
  ${query};
  commit;
`;
const route = `(select jsonb_build_array(jsonb_build_object('start',s,'end',s+10000,'fixes',
    jsonb_build_array(jsonb_build_array(s,19,73,4,false),
      jsonb_build_array(s+4000,19,73.0001,4,false),
      jsonb_build_array(s+8000,19,73.0002,4,false))))
  from (select (extract(epoch from clock_timestamp())*1000)::bigint-60000 s) start)`;
const claim = (actor) =>
  authenticated(
    actor,
    `select public.funrun_submit('1700000090001','claim',null,${route})`,
  );
const values = actors.map((id) => `('${id}')`).join(",");
await run(`
  begin;
  insert into auth.users(id) values ${values};
  insert into public.profiles(id,display_name) select id,'Concurrency fixture' from auth.users
  where id in (${actors.map((id) => `'${id}'`).join(",")});
  commit;
`);
try {
  const claims = (
    await Promise.all(actors.slice(0, 2).map((id) => run(claim(id))))
  ).map((item) => JSON.parse(item.value));
  assert.deepEqual(claims.map((item) => item.status).sort(), [
    "claimed",
    "no_area",
  ]);
  const winner = claims.findIndex((item) => item.status === "claimed");
  const territory = claims[winner].territory.id;
  const rivals = actors.filter((_, index) => index !== winner);
  const attempts = await Promise.all(
    rivals.map((actor) =>
      run(
        authenticated(
          actor,
          `select public.funrun_begin_challenge('${territory}','attack')`,
        ),
        true,
      ),
    ),
  );
  assert.equal(attempts.filter((item) => item.code === 0).length, 1);
  const active = await run(
    `select count(*) from funrun_game.challenges where territory='${territory}' and state='attempt';`,
  );
  assert.equal(active.value, "1");
  process.stdout.write("PASS concurrent claims and concurrent attacks\n");
} finally {
  await run(
    `delete from auth.users where id in (${actors.map((id) => `'${id}'`).join(",")});`,
  );
}
