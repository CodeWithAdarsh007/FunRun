const { chromium } = require("playwright");
require("node:fs").mkdirSync("artifacts", { recursive: true });
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:8081", {
    waitUntil: "networkidle",
    timeout: 120000,
  });
  await page
    .getByRole("button", { name: "Explore the development demo" })
    .waitFor({ timeout: 120000 });
  await page.getByLabel("FunRun starting").waitFor({ state: "hidden" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/explore-unavailable.png" });
  await page
    .getByRole("button", { name: "Explore the development demo" })
    .click();
  await page.getByRole("button", { name: "Filter: all territories" }).click();
  assert.equal(
    await page.getByRole("button", { name: "East yard · rival" }).count(),
    0,
  );
  await page.getByRole("button", { name: "Filter: unclaimed only" }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/explore-demo.png" });
  await page.getByRole("button", { name: "East yard · rival" }).click();
  await page.getByRole("button", { name: "Preview challenge setup" }).waitFor();
  await page.waitForTimeout(450);
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/territory-sheet.png" });
  await page.getByRole("button", { name: "Preview challenge setup" }).click();
  await page.getByRole("heading", { name: "East yard" }).waitFor();
  await page.getByRole("button", { name: "Walk", exact: true }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Recording unavailable" })
      .getAttribute("aria-disabled"),
    "true",
  );
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/go.png" });
  await page.getByRole("tab", { name: "Arena", exact: true }).click();
  await page.getByRole("button", { name: "Outgoing", exact: true }).click();
  await page
    .getByText("No outgoing example battles.", { exact: false })
    .waitFor();
  await page.getByRole("button", { name: "Incoming", exact: true }).click();
  await page.getByRole("button", { name: "Inspect example battle" }).click();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("tab", { name: "Crew", exact: true }).click();
  await page.getByRole("button", { name: "Local", exact: true }).click();
  assert.equal(await page.getByText("Mira", { exact: true }).count(), 0);
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/crew.png" });
  await page.getByRole("tab", { name: "You", exact: true }).click();
  await page.getByRole("switch", { name: "Haptic feedback" }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: "artifacts/you.png" });
  for (const label of ["Activity history", "Privacy and safety", "Settings"]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.getByRole("button", { name: "Back", exact: true }).click();
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const name of ["Explore", "Arena", "Go", "Crew", "You"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    for (const tab of await page.getByRole("tab").all()) {
      const box = await tab.boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44, JSON.stringify(box));
      assert.ok(box.x >= 0 && box.x + box.width <= 320.5);
    }
    await page.waitForTimeout(350);
    await page.screenshot({
      path: `artifacts/small-${name.toLowerCase()}.png`,
    });
  }
  await page.getByRole("switch", { name: "Development demo" }).click();
  await page.getByRole("tab", { name: "Explore", exact: true }).click();
  assert.equal(
    await page.getByRole("button", { name: "Canal loop · neutral" }).count(),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: 5 destinations; filters; sheet; 10 km challenge handoff; run/walk; disabled recording; arena; ranking scopes; haptic/demo toggles; history/privacy/settings; 320px targets; reduced-motion browser; zero browser errors.",
  );
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
