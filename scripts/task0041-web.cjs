const { chromium } = require("playwright");
const assert = require("node:assert/strict");
let stage = "startup";
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const start = { latitude: 19.076, longitude: 72.8777, accuracy: 5 };
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      permissions: ["geolocation"],
      geolocation: start,
    });
    const page = await ctx.newPage();
    const btn = (name) => page.getByRole("button", { name, exact: true });
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const go = async () => {
      await tab("Go").click();
      await btn("Set up a run or walk").click();
    };
    page.setDefaultTimeout(75000);
    await page.goto("http://localhost:8084", {
      waitUntil: "domcontentloaded",
      timeout: 180000,
    });
    const shot = (name) =>
      page.screenshot({ path: "artifacts/task-004-2/" + name + ".png" });
    stage = "guest";
    await btn("Continue as guest").click();
    await page.getByTestId("mapbox-ready").waitFor({ timeout: 60000 });
    await page.waitForFunction(
      () => !!document.querySelector(".mapboxgl-marker"),
    );
    await shot("08-explore-map");
    stage = "go";
    await go();
    assert.equal(
      await page.getByLabel("Screen-off recording", { exact: true }).count(),
      0,
    );
    stage = "check gps";
    await btn("Check GPS").click();
    await page.getByText(/GPS ready.*m accuracy/).waitFor();
    await shot("09-go-ready");
    stage = "start";
    await btn("Start Run").click();
    await btn("Pause")
      .waitFor({ timeout: 12000 })
      .catch(async () => {
        const status = (await page.locator("body").innerText()).slice(-750);
        throw Error(
          "Initial run did not open: " + status.replace(/\n/g, " | "),
        );
      });
    stage = "active";
    await shot("10-active-run");
    stage = "discard";
    await btn("Discard activity").click();
    await page.getByText("Discard this activity?", { exact: true }).waitFor();
    await shot("12-discard-confirmation");
    stage = "keep";
    await btn("Keep activity").click();
    await btn("Pause").waitFor();
    const move = async (lat) => {
      await page.waitForTimeout(2100);
      await ctx.setGeolocation({ ...start, latitude: lat });
    };
    await move(start.latitude + 0.00008);
    await move(start.latitude + 0.00016);
    await page
      .getByText(/0\.0[12] km/)
      .first()
      .waitFor();
    await btn("Pause").click();
    await btn("Resume").waitFor();
    await shot("11-paused-run");
    await move(start.latitude + 0.001);
    await btn("Resume").click();
    await btn("Pause").waitFor();
    await move(start.latitude + 0.00108);
    await move(start.latitude + 0.00116);
    await btn("Finish").click();
    await page
      .getByLabel("Activity name", { exact: true })
      .fill("Browser GPS verification");
    await btn("Save activity").click();
    await page
      .getByRole("heading", { name: "Browser GPS verification", exact: true })
      .waitFor();
    await page.locator(".mapboxgl-canvas").last().waitFor();
    await page.waitForTimeout(1400);
    await page
      .getByRole("heading", { name: "Browser GPS verification", exact: true })
      .scrollIntoViewIfNeeded();
    await page.screenshot({
      path: "artifacts/task-004-2/13-run-summary.png",
    });
    await btn("Back to GO").click();
    await tab("You").click();
    await btn("Activity history").click();
    await btn("Browser GPS verification").waitFor();
    await page.reload();
    await btn("Browser GPS verification").waitFor();
    await btn("Browser GPS verification").click();
    await page
      .getByRole("heading", { name: "Browser GPS verification", exact: true })
      .waitFor();
    const metric = (
      await page
        .getByText(/^0\.0[123456] km$/)
        .first()
        .innerText()
    ).trim();
    assert.ok(
      Number(metric.split(" ")[0]) < 0.07,
      "Pause may have added a distance bridge",
    );
    await btn("Back to GO").click();
    const draft = () =>
      page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open("funrun-private-activities", 1);
            request.onerror = reject;
            request.onsuccess = () => {
              const db = request.result;
              const tx = db.transaction("activities", "readonly");
              const get = tx.objectStore("activities").get("draft");
              get.onsuccess = () => resolve(get.result ?? null);
              tx.oncomplete = () => db.close();
            };
          }),
      );
    for (const from of ["active", "paused", "summary", "recovered"]) {
      await btn("Set up a run or walk").click();
      await btn("Start Run").click();
      await btn("Pause").waitFor();
      if (from === "paused") {
        await btn("Pause").click();
        await btn("Resume").waitFor();
      }
      if (from === "summary") {
        await btn("Finish").click();
        await btn("Save activity").waitFor();
      }
      if (from === "recovered") {
        await page.reload();
        await btn("Resume").waitFor();
      }
      await btn("Discard activity").click();
      await page.getByText("Discard this activity?", { exact: true }).waitFor();
      await page
        .getByRole("alert")
        .getByRole("button", { name: "Discard activity", exact: true })
        .click();
      await btn("Set up a run or walk").waitFor();
      await move(start.latitude + 0.002);
      assert.equal(await draft(), null, "Discarded draft reappeared");
    }
    await tab("You").click();
    await btn("Activity history").click();
    await btn("Browser GPS verification").waitFor();
    assert.equal(await btn("Browser GPS verification").count(), 1);
    await shot("14-activity-history");
    console.log(
      "PASS: Mapbox auto-focus, Check GPS, Start Run, browser watcher, pause/resume, save and reload history using browser test coordinates.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(
    "Browser verification failed at " + stage + ":",
    e.message.split("\n").slice(0, 8).join("\n"),
  );
  process.exitCode = 1;
});
