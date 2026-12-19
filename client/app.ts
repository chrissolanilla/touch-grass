import {
  nearest,
  offset,
  distance,
  stops,
  collect,
  wallet,
  type Point,
  type Stop,
} from "./game";
import { walker } from "./walker";
import { createWorld, pin } from "./world";
import { connectFeed } from "./feed";
const get = (id: string) => document.getElementById(id)!;
const target = get("target") as HTMLSelectElement,
  claim = get("claim") as HTMLButtonElement,
  gps = get("mode") as HTMLButtonElement;
let player: Point = offset(stops[0], -19, -4),
  goal: Point | null = null,
  source = "Practice",
  message = "",
  until = 0;
const bag = wallet(),
  keys = new Set<string>();
function notify(text: string) {
  message = text;
  until = Date.now() + 3500;
}
connectFeed(bag, notify);
get("error").textContent = "Loading world · WebGL 2 required";
const map = createWorld(player),
  animate = walker(map);
map.on("error", (e) => {
  console.error(e.error);
  get("error").textContent = "Map data unavailable · check connection";
});
map.on("idle", () => {
  if (map.isSourceLoaded("earth")) get("error").textContent = "";
});
function register(s: Stop) {
  target.add(new Option(s.name, s.name));
  return pin(map, s);
}
stops.forEach(register);
const base = stops.length;
let serial = 0;
const extras: ReturnType<typeof pin>[] = [];
get("debug").onclick = () => (get("tools").hidden = !get("tools").hidden);
function add(east: number, north: number) {
  const s = { ...offset(player, east, north), name: `Debug ${++serial}` };
  stops.push(s);
  extras.push(register(s));
  target.value = s.name;
  get("tools").hidden = true;
}
get("near").onclick = () => add(12, 0);
get("far").onclick = () => add(0, 55);
get("clear").onclick = () => {
  extras.splice(0).forEach((m) => m.remove());
  stops.splice(base);
  target.length = base + 1;
  target.value = "";
  get("tools").hidden = true;
};
function tracked() {
  const s = stops.find((s) => s.name === target.value);
  return s ? { ...s, meters: distance(player, s) } : nearest(player);
}
claim.onclick = () => {
  if (collect(bag, tracked(), Date.now())) notify("+3 plays · +1 post");
};
gps.onclick = () => {
  if (!navigator.geolocation) return notify("GPS needs HTTPS or localhost");
  if (
    !confirm(
      "Center once on your device location? OpenFreeMap tile requests reveal the surrounding area.",
    )
  )
    return;
  gps.disabled = true;
  gps.textContent = "Locating…";
  function finish() {
    gps.disabled = false;
    gps.textContent = "Use GPS";
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords: c }) => {
      finish();
      if (Math.abs(c.latitude) > 85.0511)
        return notify("Outside Mercator coverage");
      player = { lat: c.latitude, lng: c.longitude };
      goal = null;
      keys.clear();
      target.value = "";
      source = `GPS spawn ±${Math.round(c.accuracy)} m`;
      map.setCenter(player);
      notify("Manual walking on · Debug adds nearby stops");
    },
    () => {
      finish();
      notify("No GPS fix · check location permission");
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
  );
};
const canvas = map.getCanvas();
canvas.onclick = (e) => {
  goal = map.unproject([e.clientX, e.clientY]).wrap();
};
const dirs: Record<string, number[]> = {
  w: [0, 1],
  arrowup: [0, 1],
  s: [0, -1],
  arrowdown: [0, -1],
  a: [-1, 0],
  arrowleft: [-1, 0],
  d: [1, 0],
  arrowright: [1, 0],
};
window.onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (
    !(k in dirs) ||
    e.ctrlKey ||
    e.metaKey ||
    document.querySelector("dialog")!.open
  )
    return;
  if (e.target === target && k.startsWith("arrow")) return;
  e.preventDefault();
  goal = null;
  keys.add(k);
};
window.onkeyup = (e) => {
  keys.delete(e.key.toLowerCase());
};
window.onblur = () => {
  keys.clear();
  goal = null;
};
function walk(dt: number) {
  let x = 0,
    y = 0;
  for (const k of keys) {
    x += dirs[k][0];
    y += dirs[k][1];
  }
  const step = dt * 8;
  if (goal) {
    if (distance(player, goal) <= step) {
      player = goal;
      goal = null;
      map.setCenter(player);
    } else {
      x =
        (((goal.lng - player.lng + 540) % 360) - 180) *
        Math.cos((player.lat * Math.PI) / 180);
      y = goal.lat - player.lat;
    }
  }
  const len = Math.hypot(x, y);
  animate(x, y, dt);
  if (len) {
    player = offset(player, (x * step) / len, (y * step) / len);
    map.setCenter(player);
  }
}
function hud() {
  const s = tracked(),
    now = Date.now(),
    wait = Math.ceil(((bag.ready[s.name] || 0) - now) / 1000);
  get("balance").textContent = `${bag.plays} plays · ${bag.posts} posts`;
  get("status").textContent = `${source} · N ↑`;
  get("place").textContent =
    `${s.name} · ${s.meters > 1000 ? Math.round(s.meters / 1000) + " km" : Math.ceil(s.meters) + " m"}`;
  get("hint").textContent =
    now < until
      ? message
      : s.meters > 500
        ? "Debug → add a stop nearby"
        : s.meters > 26
          ? "Tap to walk or WASD · gather within 26 m"
          : "Gather +3 plays and +1 post";
  claim.disabled = s.meters > 26 || wait > 0;
  claim.textContent = wait > 0 ? `${wait}s` : "Gather";
}
let last = performance.now();
function frame(t: number) {
  if (!document.querySelector("dialog")!.open)
    walk(Math.min(0.15, (t - last) / 1000));
  last = t;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
hud();
setInterval(hud, 120);
