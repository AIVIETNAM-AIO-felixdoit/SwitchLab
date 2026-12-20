import { test } from "node:test";
import assert from "node:assert/strict";
import { measure, solved } from "../src/model.ts";
for (const closed of [true, false])
  for (const wire of [true, false])
    for (const r of [true, false]) {
      test(JSON.stringify({ closed, wire, r }), () => {
        const { current, power } = measure(closed, wire, r);
        assert.equal(current, closed && wire ? (r ? 0.3 : 0.6) : 0);
        assert.ok(
          Math.abs(power - (closed && wire ? (r ? 0.9 : 3.6) : 0)) < 1e-8,
        );
        assert.equal(solved(2, current), closed && wire);
        assert.equal(solved(1, current), closed && wire && r);
      });
    }
