import { chromium } from "playwright";
import assert from "node:assert/strict";
// A separate fast-path check. Keep the normal scan timing for tests/workbench.mjs.
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-webgl"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => {
    const real = window.setTimeout.bind(window);
    window.setTimeout = (fn, ms, ...args) =>
      real(fn, ms === 1600 ? 180 : ms, ...args);
  });
  await p.goto(process.argv[2] || "http://localhost:4180");
  await p.waitForSelector(".studio");
  async function space(target) {
    await p.waitForFunction(
      (t) => {
        const b = document.querySelector(".scanning");
        return (
          b &&
          (b.textContent.replace(/\s/g, "") === t.replace(/\s/g, "") ||
            b.getAttribute("aria-label") === t)
        );
      },
      target,
      { timeout: 17000, polling: 20 },
    );
    await p.keyboard.press("Space");
  }
  await p.keyboard.press("Space");
  await space("Academy");
  await space("1. First light");
  const close = "Close switch",
    connect = "Connect wires",
    power = "Battery6 V",
    nine = "Battery9 V",
    more = "More resistance";
  const steps = [
    [close],
    [connect],
    ["Open switch"],
    [power, nine],
    ["Resistor", "A2 · Empty", connect],
    [more, more],
    [close],
    [close],
    [close],
    [power],
    ["Bulb", "B1 · Empty", connect],
    [close],
    ["Edit wiring", "Disconnect Battery → A1"],
    [power, close],
    [
      "Battery",
      "Fan",
      "A1 · Empty",
      "Rheostat",
      "A2 · Empty",
      connect,
      close,
      "Less resistance",
    ],
  ];
  for (let i = 0; i < steps.length; i++) {
    for (const s of steps[i]) {
      console.log(i + 1, s);
      await space(s);
    }
    await p
      .getByText("Solved!", { exact: false })
      .first()
      .waitFor({ timeout: 3500 });
    if (i < 14) await space("Next lesson");
  }
  await space("Progress");
  assert.equal(await p.getByText(/· 5\/5/).count(), 3);
  assert.deepEqual(errors, []);
  console.log(
    "All 15 solutions verified using only Space with accelerated scanning and WebGL disabled.",
  );
} finally {
  await browser.close();
}
