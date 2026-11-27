const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const button = (name) => page.getByRole("button", { name, exact: true });
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const snap = (name) =>
      page.screenshot({ path: "artifacts/task-003/" + name + ".png" });
    await page.goto("http://localhost:8083");
    const skip = button("Skip guide");
    if (await skip.isVisible({ timeout: 3000 }).catch(() => false))
      await skip.click();
    await tab("Explore").waitFor();
    if (await skip.isVisible()) await skip.click();
    await page
      .getByText("Map preview unavailable on web", { exact: true })
      .waitFor();
    await snap("explore-unavailable");
    await tab("Go").click();
    await button("Set up a run or walk").click();
    await button("Start Run").waitFor();
    assert.equal(await button("Start Run").isEnabled(), false);
    await snap("go-390");
    await button("Walk").click();
    await button("Distance").click();
    await page.getByLabel("Goal value").fill("2.7");
    await snap("walk-goal");
    await button("No goal").click();
    assert.equal(await page.getByLabel("Goal value").count(), 0);
    for (const [width, height] of [
      [360, 800],
      [430, 932],
      [1366, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await snap("go-" + width);
      const box = await button("Start Walk").boundingBox();
      assert.ok(box.width <= 480);
      assert.ok(box.x >= 0 && box.x + box.width <= width);
      if (width > 500) assert.ok(box.x > 400);
    }
    await button("Back to GO").click();
    await tab("You").click();
    await button("Activity history").click();
    await page
      .getByText("Your saved runs and walks will appear here.", { exact: true })
      .waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    await snap("history-empty");
    assert.deepEqual(errors, []);
    console.log(
      "PASS: Explore unavailable state, free setup, optional goal, empty history and centered desktop shell",
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
