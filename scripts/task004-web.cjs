const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      geolocation: { latitude: 19.076, longitude: 72.8777 },
      permissions: ["geolocation"],
    });
    const page = await context.newPage();
    let renderedTiles = 0;
    page.on("response", (r) => {
      const u = new URL(r.url());
      if (
        u.hostname.endsWith(".mapbox.com") &&
        /\.pbf$|\/v4\/|\/tiles\//.test(u.pathname) &&
        r.ok()
      )
        renderedTiles++;
    });
    await page.goto("http://localhost:8084");
    const skip = page.getByRole("button", { name: "Skip guide", exact: true });
    await Promise.race([
      skip.waitFor(),
      page.getByTestId("mapbox-ready").waitFor(),
    ]);
    if (await skip.isVisible()) await skip.click();
    await page.getByTestId("mapbox-ready").waitFor({ timeout: 60000 });
    await page.waitForFunction(
      () => !!document.querySelector(".mapboxgl-marker"),
    );
    await page.waitForTimeout(3000);
    assert.ok(renderedTiles > 0, "No successful tile requests");
    fs.mkdirSync("artifacts/task-004", { recursive: true });
    await page.screenshot({ path: "artifacts/task-004/map-test-location.png" });
    await page.getByRole("tab", { name: "You", exact: true }).click();
    await page
      .getByRole("button", { name: "Account access", exact: true })
      .click();
    await page.getByRole("button", { name: "Sign in", exact: true }).waitFor();
    await page
      .getByLabel("Email", { exact: true })
      .fill("nonexistent-connectivity-check@example.invalid");
    await page
      .getByLabel("Password", { exact: true })
      .fill("not-a-real-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page
      .getByText("Sign-in failed. Check your email and password.", {
        exact: true,
      })
      .waitFor();
    await page
      .getByRole("button", { name: "Create an account", exact: true })
      .click();
    await page.getByRole("button", { name: "Register", exact: true }).waitFor();
    console.log(
      "PASS: real Mapbox tiles and marker at a browser test location; live invalid login response and registration form.",
    );
  } finally {
    await browser.close();
  }
})().catch(() => {
  console.error("Browser verification did not reach all expected UI states.");
  process.exitCode = 1;
});
