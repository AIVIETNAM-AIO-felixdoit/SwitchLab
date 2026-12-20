export function measure(closed: boolean, connected: boolean, extra: boolean) {
  const resistance = extra ? 20 : 10;
  const current = closed && connected ? 6 / resistance : 0;
  return { current, resistance, power: current ** 2 * 10 };
}
export const lessons = [
  [
    "Light the bulb",
    "Complete the circuit so current can flow through the bulb.",
    "A closed loop lets current flow through the lamp.",
  ],
  [
    "Halve the current",
    "Reduce the current from 0.60 A to 0.30 A while keeping the bulb lit.",
    "Doubling series resistance halves the current. Lamp power falls to one quarter.",
  ],
  [
    "Find the fault",
    "Two breaks are blocking the current. Repair the loop to light the bulb.",
    "Every part of a series circuit needs a continuous path.",
  ],
];
export function solved(i: number, current: number) {
  return i === 1 ? current === 0.3 : current > 0;
}
