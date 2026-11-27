const { chromium } = require("playwright");
const fs = require("fs");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const folder = "artifacts/task-002";
  fs.mkdirSync(folder, { recursive: true });
  const snap = async (n) => {
    await page.waitForTimeout(350);
    await page.screenshot({ path: folder + "/" + n + ".png" });
  };
  const sequence = async (name) => {
    for (let i = 0; i < 5; i++) {
      await page.screenshot({
        path: folder + "/" + name + "-frame-" + i + ".png",
      });
      await page.waitForTimeout(90);
    }
  };
  const btn = (n) => page.getByRole("button", { name: n, exact: true });
  const click = (n) => btn(n).click();
  const tab = (n) => page.getByRole("tab", { name: n, exact: true }).click();
  try {
    await page.goto("http://localhost:8081");
    await page.getByLabel("FunRun starting").waitFor({ timeout: 90000 });
    await page.waitForTimeout(260);
    await page.screenshot({ path: folder + "/01-splash.png" });
    await page.getByLabel("FunRun starting").waitFor({ state: "hidden" });
    await btn("Continue").waitFor();
    await snap("02-onboarding");
    for (let i = 0; i < 3; i++) await click("Continue");
    await click("Enter practice");
    await btn("Search").waitFor();
    await snap("03-explore");
    async function select(name) {
      await click("Search");
      await click(name);
      await btn("Preview challenge setup").waitFor();
    }
    await select("Canal loop");
    await snap("04-territory-collapsed");
    await click("Expand details");
    await sequence("sheet");
    await btn("Collapse details").waitFor();
    await snap("05-territory-expanded");
    await click("Preview challenge setup");
    await snap("06-run-setup");
    async function run(defense = false) {
      await click("Start practice");
      if (!defense) await snap("07-countdown");
      await btn("Pause").waitFor();
      if (!defense) {
        await page.waitForTimeout(2200);
        await snap("08-active-run");
        await click("Pause");
        await snap("09-paused-run");
        await click("Resume");
      }
      await page.waitForTimeout(10500);
      await click("Finish");
      await click("Save summary");
      if (!defense) await snap("10-run-summary");
      await click("Submit demo activity");
      if (!defense) await snap("11-validation");
      await page
        .getByText(defense ? "Territory defended" : "Territory captured", {
          exact: true,
        })
        .waitFor();
      await sequence(defense ? "shield" : "capture");
      await page.waitForTimeout(500);
      await snap(defense ? "15-defense-result" : "12-territory-captured");
      await click("Return to map");
    }
    await run();
    await tab("Arena");
    await snap("13-arena");
    await click("Inspect example battle");
    await snap("14-battle-detail");
    await click("Prepare defense");
    await run(true);
    await tab("Crew");
    await snap("16-crew-leaderboard");
    await tab("You");
    await snap("17-profile");
    await click("Settings");
    await btn("Replay field guide").waitFor();
    await snap("18-settings");
    await click("Back");
    await tab("Explore");
    for (const [width, height] of [
      [360, 800],
      [430, 932],
    ]) {
      await page.setViewportSize({ width, height });
      await snap("explore-" + width);
      assert.ok(await page.getByRole("tab", { name: "Go" }).isVisible());
    }
    await select("East yard");
    await click("Preview challenge setup");
    await click("Start practice");
    await btn("Pause").waitFor();
    await page.waitForTimeout(20400);
    await click("Finish");
    await click("Save summary");
    await click("Submit demo activity");
    await page.getByText("Attack opened", { exact: true }).waitFor();
    await click("Return to map");
    await tab("Arena");
    await click("Outgoing");
    await page
      .getByText("Active attack · East yard · awaiting defense")
      .waitFor();
    await tab("You");
    await click("Settings");
    await click("Reset practice progress");
    await click("Haptics: on");
    await click("Reduced motion: system");
    await page.reload();
    await btn("Haptics: off").waitFor();
    await btn("Reduced motion: always").waitFor();
    await click("Back");
    await tab("Explore");
    await btn("Explore the development demo").waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "PASS: claim, defense, rankings, profile, settings, 18 screens, 3 viewport sizes",
    );
  } catch (e) {
    console.error(await page.locator("body").innerText());
    throw e;
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
