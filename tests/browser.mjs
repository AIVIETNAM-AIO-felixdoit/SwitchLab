import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("work/classic/gallery", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const c = await b.newContext({ viewport: { width: 1350, height: 900 } });
  const p = await c.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    new URL("/?classic", process.argv[2] || "http://localhost:4180").href,
  );
  await p.waitForSelector("canvas");
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const check = async (t) =>
    p.getByText(t, { exact: true }).first().waitFor({ timeout: 8000 });
  const shot = async (name) => {
    await p.waitForTimeout(1300);
    await p.screenshot({ path: "work/classic/gallery/" + name + ".png" });
  };
  const space = async (label) => {
    if (label)
      await p.waitForFunction(
        (t) => document.querySelector("button.target")?.textContent === t,
        label,
        { timeout: 35000 },
      );
    await p.keyboard.press("Space");
    console.log("Space", label || "Start");
  };
  await shot("01-lab");
  await space();
  await space("Close switch");
  await check("0.60 A");
  await shot("02-current");
  await space("Next experiment");
  await space("Add 10 Ω resistor");
  await check("0.30 A");
  await shot("03-resistor");
  await space("Next experiment");
  await space("Close switch");
  await check("0.00 A");
  await shot("04-fault");
  await space("Reconnect wire");
  await check("0.60 A");
  await space("View progress");
  await p.keyboard.press("Escape");
  await check("3 of 3 completed. Progress is shared on this browser.");
  await shot("05-progress");
  await p.waitForFunction(
    () => navigator.serviceWorker.controller?.state === "activated",
  );
  await c.setOffline(true);
  await p.reload();
  await p.getByText("Progress", { exact: true }).first().click();
  await check("3 of 3 completed. Progress is shared on this browser.");
  await p.getByText("Clear progress", { exact: true }).click();
  await p.getByText("Confirm clear progress").click();
  await check("0 of 3 completed. Progress is shared on this browser.");
  await p.getByLabel("Settings").click();
  await p.getByText("Reduced motion").click();
  await p.getByText("High contrast").click();
  await shot("06-settings");
  await p.getByText("Back to lab").click();
  await p.setViewportSize({ width: 360, height: 800 });
  await p.getByText("Close switch").click();
  await check("0.60 A");
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
  await p.screenshot({ path: "work/classic/mobile.png", fullPage: true });
  assert.deepEqual(errors, []);
  console.log("Passed all 3, offline reload, storage, clear, 360 px");
} finally {
  await b.close();
}
