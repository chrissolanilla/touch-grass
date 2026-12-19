import {
  project,
  nearest,
  stops,
  distance,
  collect,
  wallet,
  spend,
} from "./game.js";
import { center, scale, draw } from "./draw.js";
import { connectFeed } from "./feed.js";
const $ = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
const demo = { x: 0, y: -16 };
let player = demo,
  watch = null,
  lastFix = 0,
  goal = null;
const bag = wallet(),
  keys = new Set();
let message = "",
  until = 0;
function notify(text) {
  message = text;
  until = Date.now() + 3000;
}
connectFeed(bag, notify);
for (const stop of stops) $("target").add(new Option(stop.name, stop.name));
function tracked() {
  const target = stops.find((s) => s.name === $("target").value);
  return target
    ? { ...target, meters: distance(target, player) }
    : nearest(player);
}
function valid() {
  return watch === null || Date.now() - lastFix < 30000;
}
$("mode").onclick = () => {
  if (watch !== null) {
    navigator.geolocation.clearWatch(watch);
    watch = null;
    player = demo;
    $("mode").textContent = "Use GPS";
    return;
  }
  if (!navigator.geolocation) return notify("GPS requires HTTPS or localhost");
  goal = null;
  keys.clear();
  lastFix = 0;
  $("mode").textContent = "Back to demo";
  watch = navigator.geolocation.watchPosition(
    ({ coords }) => {
      if (watch === null) return;
      if (coords.accuracy > 35)
        return notify("Waiting for better GPS accuracy");
      const fix = project(coords.latitude, coords.longitude);
      if (nearest(fix).meters > 700) {
        lastFix = 0;
        return notify("Outside Central Park demo area. Switch back to demo.");
      }
      player = fix;
      lastFix = Date.now();
    },
    () => notify("GPS unavailable. Check permissions."),
    { enableHighAccuracy: true, maximumAge: 0 },
  );
};
$("claim").onclick = () => {
  if (valid() && collect(bag, tracked(), Date.now()))
    notify("+3 plays and +1 post · try another flag!");
};
canvas.onpointerdown = (e) => {
  if (watch !== null) return;
  const [cx, cy] = center();
  goal = {
    x: player.x + (e.clientX - cx) / scale(),
    y: player.y + (cy - e.clientY) / scale(),
  };
};
const directions = {
  w: [0, 1],
  a: [-1, 0],
  s: [0, -1],
  d: [1, 0],
  arrowup: [0, 1],
  arrowleft: [-1, 0],
  arrowdown: [0, -1],
  arrowright: [1, 0],
};
window.onkeydown = (e) => {
  let k = e.key.toLowerCase();
  if (
    !Object.hasOwn(directions, k) ||
    document.querySelector("dialog").open ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  e.preventDefault();
  keys.add(k);
  goal = null;
};
window.onkeyup = (e) => keys.delete(e.key.toLowerCase());
window.onblur = () => keys.clear();
function move(step) {
  if (watch !== null || document.querySelector("dialog").open) return false;
  let dx = 0,
    dy = 0;
  for (let k of keys) {
    dx += directions[k][0];
    dy += directions[k][1];
  }
  if (goal) {
    dx = goal.x - player.x;
    dy = goal.y - player.y;
    if (distance(player, goal) <= step) {
      Object.assign(player, goal);
      goal = null;
      return true;
    }
  }
  const length = Math.hypot(dx, dy);
  if (!length) return false;
  player.x += (step * dx) / length;
  player.y += (step * dy) / length;
  player.x = Math.max(-470, Math.min(110, player.x));
  player.y = Math.max(-160, Math.min(270, player.y));
  return true;
}
function renderHud() {
  const stop = tracked(),
    now = Date.now();
  const wait = Math.ceil(((bag.ready[stop.name] || 0) - now) / 1000);
  const bearing = Math.atan2(stop.x - player.x, stop.y - player.y);
  const arrow = "↑↗→↘↓↙←↖"[(Math.round((bearing * 4) / Math.PI) + 8) % 8];
  $("balance").textContent = `▶ ${bag.plays} plays · ↑ ${bag.posts} posts`;
  $("status").textContent =
    `Central Park / ${watch === null ? "demo" : valid() ? "live GPS" : "waiting for GPS"}`;
  $("place").textContent = valid()
    ? `${stop.name} ${arrow} ${Math.round(stop.meters)} m`
    : "Central Park only";
  $("claim").disabled = !valid() || stop.meters > 26 || wait > 0;
  $("claim").textContent = wait > 0 ? `${wait}s` : "Gather";
  $("hint").textContent =
    now < until
      ? message
      : watch !== null
        ? "Illustration only. Stay on paths and stop to watch."
        : "WASD, arrows or tap to walk · Gather within 26 m";
}
let last = 0;
function frame(time) {
  if (time - last >= 32) {
    const moving = move(Math.min(3, (time - last) * 0.035));
    last = time;
    draw(player, bag, moving);
  }
  requestAnimationFrame(frame);
}
renderHud();
setInterval(renderHud, 150);
requestAnimationFrame(frame);
