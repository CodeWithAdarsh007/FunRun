const { chromium } = require("playwright");
let step = "boot";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const grant = process.argv.includes("--grant-permissions");
    const page = await browser.newPage({
      ...(grant
        ? {
            permissions: ["geolocation", "notifications"],
            geolocation: { latitude: 19.076, longitude: 72.8777 },
          }
        : {}),
      viewport: { width: 390, height: 844 },
    });
    const user = {
      id: "eedded99-0000-4000-8000-000000000004",
      aud: "authenticated",
      role: "authenticated",
      email: "browser-test@example.invalid",
      app_metadata: { provider: "email" },
      user_metadata: {},
      created_at: "2026-11-27T00:00:00Z",
    };
    const encode = (value) =>
      Buffer.from(JSON.stringify(value)).toString("base64url");
    const token =
      encode({ alg: "HS256", typ: "JWT" }) +
      "." +
      encode({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 }) +
      ".test";
    const session = {
      access_token: token,
      token_type: "bearer",
      expires_in: 3600,
      refresh_token: "test-only-refresh",
      user,
    };
    await page.addInitScript(
      ({ user, session }) => {
        const network = window.fetch.bind(window);
        let profile = JSON.parse(
          localStorage.getItem("fixture-profile") || "null",
        );
        window.fetch = async (input, init) => {
          const address =
            typeof input === "string"
              ? input
              : input instanceof Request
                ? input.url
                : String(input);
          const path = new URL(address, location.href).pathname;
          const method =
            init?.method ?? (input instanceof Request ? input.method : "GET");
          const json = (data) =>
            new Response(JSON.stringify(data), {
              headers: { "Content-Type": "application/json" },
            });
          if (path.endsWith("/auth/v1/signup")) return json(user);
          if (
            path.endsWith("/auth/v1/verify") ||
            path.endsWith("/auth/v1/token")
          )
            return json(session);
          if (path.endsWith("/auth/v1/logout"))
            return new Response(null, { status: 204 });
          if (path.endsWith("/rest/v1/profiles")) {
            if (method === "POST") {
              const row = JSON.parse(init?.body ?? "{}");
              if (row.id !== user.id || row.display_name !== "Browser Tester")
                return new Response(null, { status: 400 });
              profile = row;
              localStorage.setItem("fixture-profile", JSON.stringify(row));
              return new Response(null, { status: 201 });
            }
            return json(profile ? [profile] : []);
          }
          return network(input, init);
        };
      },
      { user, session },
    );
    const btn = (name) => page.getByRole("button", { name, exact: true });
    page.setDefaultTimeout(75000);
    await page.goto("http://localhost:8084", {
      waitUntil: "domcontentloaded",
      timeout: 180000,
    });
    const shot = (name) =>
      page.screenshot({ path: "artifacts/task-004-2/" + name + ".png" });
    await btn("Create account").waitFor();
    if (await page.getByRole("tab").count())
      throw Error("Tabs visible before explicit access");
    await page.getByLabel("FunRun starting").waitFor({ state: "hidden" });
    await shot("01-welcome");
    await btn("Sign in").click();
    await page.getByLabel("Password", { exact: true }).waitFor();
    await shot("03-login");
    await btn("Create an account").click();
    await btn("Register").waitFor();
    await shot("02-register");
    await page.getByLabel("Email", { exact: true }).fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill("fixture-password");
    step = "signup";
    await btn("Register").click();
    await page
      .getByLabel("Confirmation code", { exact: true })
      .fill("123456", { timeout: 8500 })
      .catch(async () => {
        const states = await page
          .getByText(
            /Registration failed|Could not complete that action|Check your email|Enter your email/,
          )
          .allTextContents();
        throw Error(
          "Expected confirmation prompt. Visible status: " + states.join(" "),
        );
      });
    await shot("04-email-verification");
    step = "verify";
    await btn("Confirm email").click();
    await page.getByLabel("Display name").waitFor();
    await shot("05-profile-setup");
    await page.getByLabel("Display name").fill("Browser Tester");
    step = "save";
    await btn("Save profile").click();
    await btn("Allow location").waitFor();
    await shot("06-location-permission");
    await btn(grant ? "Allow location" : "Skip location").click();
    await btn("Allow notifications").waitFor();
    await shot("07-notification-permission");
    await btn(grant ? "Allow notifications" : "Skip notifications").click();
    await page.getByRole("tab", { name: "You", exact: true }).click();
    await btn("Manage profile").click();
    step = "reload";
    await page.reload();
    await page.waitForFunction(
      () =>
        document.querySelector('input[aria-label="Display name"]')?.value ===
        "Browser Tester",
    );
    step = "logout";
    await btn("Sign out").click();
    await btn("Sign in").waitFor();
    await page.getByLabel("Email", { exact: true }).fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill("fixture-password");
    await btn("Sign in").click();
    await page.waitForFunction(
      () =>
        document.querySelector('input[aria-label="Display name"]')?.value ===
        "Browser Tester",
    );
    console.log(
      "PASS: registration UI, OTP, profile id, optional permissions, session reload, sign-out and sign-in with mocked network responses.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    "Account walkthrough failed at " + step + ":",
    e.message.split("\n")[0],
  );
  process.exitCode = 1;
});
