import test from "node:test";
import assert from "node:assert/strict";
import {
  nearest,
  collect,
  wallet,
  spend,
  stops,
  project,
} from "./public/game.js";
test("geo and nearest landmark", () => {
  assert.equal(nearest(project(40.77575, -73.97178)).name, "Bow Bridge");
  assert.equal(nearest(stops[0]).meters, 0);
});
test("range, cooldown per stop, independent currency", () => {
  const w = wallet(),
    s = nearest(stops[0]);
  assert.ok(!collect(w, { ...s, meters: 27 }, 0));
  assert.ok(collect(w, s, 0));
  assert.ok(!collect(w, s, 119999));
  assert.ok(spend(w, "posts"));
  assert.ok(!spend(w, "posts"));
  assert.equal(w.plays, 3);
  assert.ok(collect(w, nearest(stops[1]), 1));
  assert.ok(collect(w, s, 120000));
});
