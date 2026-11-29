const fs = require("node:fs");
const { parseEnv } = require("node:util");
const env = parseEnv(fs.readFileSync("apps/mobile/.env", "utf8"));
const u = env.EXPO_PUBLIC_SUPABASE_URL,
  k = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  m = env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
(async () => {
  if (
    !u?.startsWith("https://") ||
    !k?.startsWith("sb_publishable_") ||
    !m?.startsWith("pk.")
  ) {
    console.log("Unexpected environment configuration");
    process.exitCode = 1;
    return;
  }
  const headers = { apikey: k };
  const health = await fetch(new URL("/auth/v1/settings", u), { headers });
  console.log("Supabase Auth settings HTTP", health.status);
  const login = await fetch(new URL("/auth/v1/token?grant_type=password", u), {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "nonexistent-connectivity-check@example.invalid",
      password: "not-a-real-password",
    }),
  });
  console.log("Supabase invalid-credentials probe HTTP", login.status);
  const profile = await fetch(
    new URL("/rest/v1/profiles?select=id,display_name,created_at&limit=0", u),
    { headers },
  );
  console.log("Supabase anonymous profile probe HTTP", profile.status);
  const style = new URL("https://api.mapbox.com/styles/v1/mapbox/outdoors-v12");
  style.searchParams.set("access_token", m);
  const tiles = await fetch(style, {
    headers: { Referer: "http://localhost:8084/" },
  });
  console.log("Mapbox Outdoors style HTTP", tiles.status);
  if (!health.ok || !tiles.ok) process.exitCode = 1;
})().catch(() => {
  console.error("Service request failed before an HTTP response.");
  process.exitCode = 1;
});
