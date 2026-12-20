import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lessons,
  assignment,
  solve,
  sample,
  type Board,
} from "../src/circuit.ts";
const solutions: Board[] = [
  sample(["lamp"], true),
  sample(["lamp"], true),
  sample(["fan"]),
  { ...sample(["lamp"], true), volts: 12 },
  sample(["lamp", "resistor"], true),
  { ...sample(["fan", "dial"], true), ohms: 20 },
  sample(["lamp", "lamp"], true),
  sample(["motor"], true),
  sample(["led"], true),
  { ...sample(["buzz"], true), volts: 9 },
  sample(["lamp", null, null, "lamp"], true),
  sample(["fan", "dial", null, "lamp"], true),
  sample(["fan", null, null, "lamp"], true),
  { ...sample(["cap"], true), volts: 9 },
  { ...sample(["fan", "dial"], true), ohms: 5 },
];
solutions[12].links[0][0] = false;
lessons.forEach((l, i) =>
  test(l.title, () => {
    assert.equal(l.check(l.board, solve(l.board)), false);
    assert.equal(l.check(solutions[i], solve(solutions[i])), true);
  }),
);
test("Teacher codes verify the load and target", () => {
  const t = assignment("SL-6-fan-5")!;
  assert(t.check(solutions[14], solve(solutions[14])));
  assert(!t.check(solutions[5], solve(solutions[5])));
  assert(!assignment("SL-6-fan-500"));
});
test("Branches conserve current and voltage", () => {
  const c = solutions[11],
    m = solve(c);
  assert.deepEqual(m.rows[0].drops, [3, 3]);
  assert.equal(m.rows[1].amps, 0.6);
  assert.ok(Math.abs(m.total - 0.9) < 1e-6);
  assert.ok(Math.abs(m.watts - 5.4) < 1e-6);
});
test("A disconnected branch does not interrupt the other", () => {
  assert.deepEqual(
    solve(solutions[12]).rows.map((r) => r.amps),
    [0, 0.6],
  );
});
