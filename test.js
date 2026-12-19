import test from "node:test";
import assert from "node:assert/strict";
import {
  nearest,
  collect,
  wallet,
  spend,
  stops,
  offset,
  distance,
} from "./client/game.ts";
test("geo and nearest landmark", () => {
  assert.equal(nearest({ lat: 40.77575, lng: -73.97178 }).name, "Bow Bridge");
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
test("local steps wrap longitude and scale with latitude", () => {
  for (const lat of [-60, 0, 70]) {
    const p = { lat, lng: 179.99999 };
    const q = offset(p, 30, 40);
    assert.ok(q.lng < 0);
    assert.ok(Math.abs(distance(p, q) - 50) < 0.01);
  }
});
