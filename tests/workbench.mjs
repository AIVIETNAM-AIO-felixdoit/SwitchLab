import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const url = process.argv[2] || "http://localhost:4180";
const out = process.argv[3] || "work/v2/screens";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector("canvas");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const wait = (ms) => page.waitForTimeout(ms);
  const button = (t) => page.getByRole("button", { name: t, exact: true });
  const click = (t) => button(t).last().click({ timeout: 6000 });
  const check = async (t) =>
    page.getByText(t, { exact: false }).first().waitFor({ timeout: 8000 });
  const space = async (name) => {
    if (name)
      await page.waitForFunction(
        (t) => {
          const b = document.querySelector(".scanning");
          return (
            b &&
            (b.textContent.trim() === t || b.getAttribute("aria-label") === t)
          );
        },
        name,
        { timeout: 62000 },
      );
    await page.keyboard.press("Space");
    console.log("Space", name || "begin");
  };
  const esc = () => page.keyboard.press("Escape");
  async function shot(t) {
    await wait(1400);
    await page.screenshot({ path: out + "/" + t + ".png" });
  }
  await space();
  await space("Close switch");
  await esc();
  await check("Current flowing");
  await shot("01-workbench");
  await click("X-ray");
  await shot("02-xray");
  await click("X-ray");
  await click("New circuit");
  await click("Empty board");
  await space();
  for (const name of [
    "Battery",
    "Fan",
    "A1 · Empty",
    "Rheostat",
    "A2 · Empty",
    "Connect wires",
    "Close switch",
    "Less resistance",
  ])
    await space(name);
  await esc();
  await check("0.40 A");
  await click("Supply");
  await click("A1 · Fan");
  await check("4.00");
  await shot("03-voltage");
  await click("Plot");
  await check("Change");
  await shot("09-plot");
  await esc();
  await click("Edit wiring");
  await shot("04-wires");
  await click("Disconnect A1 → A2");
  await check("Check wiring");
  await click("Undo");
  await check("Current flowing");
  await click("Academy");
  await shot("05-academy");
  await click("1. First light");
  await click("Close switch");
  await check("Solved!");
  await click("Next lesson");
  await click("Connect wires");
  await check("Solved!");
  await click("Progress");
  await shot("06-progress");
  await check("Fundamentals · 2/5");
  await esc();
  await click("Teacher");
  await shot("07-teacher");
  await click("Start challenge");
  await check("Teacher challenge");
  await click("Accessibility");
  await click("High contrast · Off");
  await click("Reduced motion · Off");
  await shot("08-access");
  await esc();
  await page.context().setOffline(true);
  await page.goto(new URL("/?challenge=SL-6-fan-10", url).href);
  await check("Teacher challenge");
  await click("Progress");
  await check("Fundamentals · 2/5");
  await click("Clear progress");
  await click("Confirm clear");
  await check("Fundamentals · 0/5");
  await esc();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.reload();
  await check("Teacher challenge");
  await wait(900);
  await page.screenshot({ path: out + "/mobile.png", fullPage: true });
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= 360),
  );
  assert.deepEqual(errors, []);
  console.log("Passed");
} finally {
  await browser.close();
}
