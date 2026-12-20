export const names = {
  cell: "Battery",
  switch: "Switch",
  fan: "Fan",
  lamp: "Bulb",
  motor: "Motor",
  led: "LED",
  resistor: "Resistor",
  dial: "Rheostat",
  cap: "Capacitor",
  buzz: "Buzzer",
} as const;
export type Kind = keyof typeof names;
export type Board = {
  cell: boolean;
  sw: boolean;
  on: boolean;
  volts: number;
  ohms: number;
  parts: (Kind | null)[];
  links: boolean[][];
};
export const ports = ["A1", "A2", "A3", "B1", "B2", "B3"];
export function blank(): Board {
  return {
    cell: false,
    sw: false,
    on: false,
    volts: 6,
    ohms: 10,
    parts: Array(6).fill(null),
    links: [Array(4).fill(false), Array(4).fill(false)],
  };
}
export function sample(
  parts: Board["parts"] = ["fan", null, "dial", "lamp", null, null],
  on = false,
): Board {
  const b = blank();
  Object.assign(b, { cell: true, sw: true, on });
  parts.forEach((p, i) => (b.parts[i] = p));
  b.links = b.links.map((row, j) =>
    row.map(() => b.parts.slice(3 * j, 3 * j + 3).some(Boolean)),
  );
  return b;
}
export function resistance(k: Kind, b: Board) {
  return {
    fan: 10,
    motor: 15,
    lamp: 10,
    led: 100,
    buzz: 30,
    resistor: 10,
    dial: b.ohms,
    cap: Infinity,
    cell: 0,
    switch: 0,
  }[k];
}
export function solve(b: Board) {
  const live = b.cell && b.sw && b.on;
  const rows = [0, 1].map((j) => {
    const ids = b.parts
      .map((k, i) => (k && Math.floor(i / 3) === j ? i : -1))
      .filter((i) => i >= 0);
    const connected =
      ids.length > 0 && b.links[j].slice(0, ids.length + 1).every(Boolean);
    const ohms = ids.reduce((a, i) => a + resistance(b.parts[i]!, b), 0);
    const amps = live && connected && ohms > 0 ? b.volts / ohms : 0;
    const caps = ids.filter((i) => b.parts[i] === "cap").length;
    const drops = ids.map((i) =>
      b.parts[i] === "cap"
        ? live && connected
          ? b.volts / caps
          : 0
        : resistance(b.parts[i]!, b) * amps,
    );
    return { ids, connected, ohms, amps, drops };
  });
  const total = rows[0].amps + rows[1].amps;
  return { rows, total, watts: total * b.volts, live };
}
type Goal = (b: Board, m: ReturnType<typeof solve>) => boolean;
export type Lesson = {
  title: string;
  task: string;
  why: string;
  board: Board;
  check: Goal;
};
const broken = sample(["lamp"], true);
broken.links[0][1] = false;
const equal = (a: number, b: number) => Math.abs(a - b) < 0.00001;
function lesson(
  title: string,
  task: string,
  why: string,
  board: Board,
  check: Goal,
): Lesson {
  return { title, task, why, board, check };
}
export const lessons = [
  lesson(
    "First light",
    "Close a circuit through a bulb.",
    "A complete path lets charge flow.",
    sample(["lamp"]),
    (b, m) =>
      b.parts.includes("lamp") &&
      m.rows.some(
        (r) => r.amps > 0 && r.ids.some((i) => b.parts[i] === "lamp"),
      ),
  ),
  lesson(
    "Find the break",
    "Restore the missing wire on branch A.",
    "Both terminals must be connected.",
    broken,
    (b, m) => m.rows[0].amps > 0,
  ),
  lesson(
    "Stop the rotor",
    "Stop current using the switch. Keep the fan wired.",
    "Opening the common switch stops both branches.",
    sample(["fan"], true),
    (b, m) =>
      b.cell && b.sw && !b.on && m.rows[0].connected && b.parts[0] === "fan",
  ),
  lesson(
    "Double the voltage",
    "Run the 10 Ω bulb at 1.2 A using the supply.",
    "At fixed resistance, doubling voltage doubles current.",
    sample(["lamp"], true),
    (b, m) =>
      b.parts[0] === "lamp" && b.volts === 12 && equal(m.rows[0].amps, 1.2),
  ),
  lesson(
    "Halve the current",
    "Keep 6 V. Add a 10 Ω resistor in series with the bulb for 0.30 A.",
    "Series resistances add.",
    sample(["lamp"], true),
    (b, m) =>
      b.volts === 6 &&
      b.parts[0] === "lamp" &&
      b.parts.slice(0, 3).includes("resistor") &&
      equal(m.rows[0].amps, 0.3),
  ),
  lesson(
    "Fan control",
    "Set the fan branch to 0.20 A at 6 V using the rheostat.",
    "A rheostat is an adjustable resistor.",
    sample(["fan", "dial"], true),
    (b, m) =>
      b.volts === 6 &&
      b.parts[0] === "fan" &&
      b.parts[1] === "dial" &&
      equal(m.rows[0].amps, 0.2),
  ),
  lesson(
    "Equal shares",
    "Drop 3 V across each of two identical bulbs at 6 V.",
    "Equal loads share series voltage equally.",
    sample(["lamp", "lamp"]),
    (b, m) =>
      b.volts === 6 &&
      b.parts[0] === "lamp" &&
      b.parts[1] === "lamp" &&
      equal(m.rows[0].drops[0], 3),
  ),
  lesson(
    "Motor power",
    "Supply 2.4 W to a lone 15 Ω motor.",
    "Power equals current times voltage.",
    sample(["motor"]),
    (b, m) =>
      b.parts[0] === "motor" &&
      m.rows[0].ids.length === 1 &&
      equal(m.rows[0].amps * b.volts, 2.4),
  ),
  lesson(
    "Signal lamp",
    "Power the LED module at 60 mA.",
    "The model includes a 100 Ω load inside the module.",
    sample(["led"]),
    (b, m) => b.parts[0] === "led" && equal(m.rows[0].amps, 0.06),
  ),
  lesson(
    "Sound check",
    "Power the buzzer with 0.30 A. Audio is optional.",
    "A 30 Ω load needs 9 V for 0.30 A.",
    sample(["buzz"], true),
    (b, m) => b.parts[0] === "buzz" && equal(m.rows[0].amps, 0.3),
  ),
  lesson(
    "Parallel paths",
    "Place a second bulb in B and run both branches at 0.60 A each.",
    "Parallel branches see the same supply voltage.",
    sample(["lamp"], true),
    (b, m) =>
      m.rows.every(
        (r) => equal(r.amps, 0.6) && r.ids.some((i) => b.parts[i] === "lamp"),
      ),
  ),
  lesson(
    "Current split",
    "Run both branches for 0.90 A total at 6 V.",
    "Branch currents add at the junction.",
    sample(["fan", "dial", null, "lamp"]),
    (b, m) =>
      b.volts === 6 && m.rows.every((r) => r.amps > 0) && equal(m.total, 0.9),
  ),
  lesson(
    "Isolate the fault",
    "Disconnect branch A while keeping the lamp in B lit.",
    "One parallel branch can run without the other.",
    sample(["fan", null, null, "lamp"], true),
    (b, m) =>
      b.parts[0] === "fan" &&
      !m.rows[0].connected &&
      b.parts[3] === "lamp" &&
      m.rows[1].amps > 0,
  ),
  lesson(
    "Stored voltage",
    "Connect the capacitor to 9 V. Check the steady current.",
    "An ideal capacitor blocks steady DC after charging.",
    sample(["cap"]),
    (b, m) =>
      b.parts[0] === "cap" && equal(m.rows[0].drops[0], 9) && m.total === 0,
  ),
  lesson(
    "Build from zero",
    "Build a 6 V fan with a rheostat in series. Reach 0.40 A.",
    "A 5 Ω rheostat and a 10 Ω fan draw 0.40 A at 6 V.",
    blank(),
    (b, m) =>
      b.volts === 6 &&
      m.rows.some(
        (r) =>
          equal(r.amps, 0.4) &&
          ["fan", "dial"].every((k) => r.ids.some((i) => b.parts[i] === k)),
      ),
  ),
];
export function assignment(code: string): Lesson | null {
  const match =
    /^SL-(3|6|9|12)-(fan|lamp|motor|buzz|led)-(0|5|10|15|20|25|30)$/.exec(
      code.trim(),
    );
  if (!match) return null;
  const [, v, k, o] = match,
    b = blank(),
    part = k as Kind;
  const a = Number(v) / (resistance(part, b) + Number(o));
  return lesson(
    "Teacher challenge",
    "Build one " +
      names[part].toLowerCase() +
      " at " +
      v +
      " V. Target " +
      a.toFixed(3) +
      " A. " +
      (Number(o) ? "Use a rheostat in series." : "Use only this load."),
    "Your circuit matches the assigned voltage and current.",
    b,
    (x, m) =>
      x.volts === Number(v) &&
      x.parts.filter(Boolean).length === (Number(o) ? 2 : 1) &&
      m.rows.some(
        (r) =>
          r.ids.some((i) => x.parts[i] === k) &&
          (!Number(o) || r.ids.some((i) => x.parts[i] === "dial")) &&
          equal(r.amps, a),
      ),
  );
}
