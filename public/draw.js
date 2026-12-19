import { stops, distance } from "./game.js";
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const ink = "#163844";
export function scale() {
  return Math.min(2, Math.max(0.85, innerWidth / 355));
}
export function center() {
  return [innerWidth / 2, innerHeight * 0.45];
}
function oval(x, y, r, h, fill, border) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
function path(points, width, color) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, -y);
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.stroke();
}
// Decorative woodland, deliberately not a routing map.
function landscape() {
  oval(-120, -210, 220, 137, "#e9e999");
  oval(-120, -210, 214, 132, "#65c6cd");
  for (let i = 0; i < 55; i++) {
    const x = -120 + 170 * Math.cos(i * 43),
      y = 210 + 58 * Math.sin(i * 12);
    path(
      [
        [x, y],
        [x + 7, y],
      ],
      1.5,
      "#a6ecdc",
    );
  }
  const routes = [
    [
      [70, -210],
      [0, -55],
      [0, 0],
      [-70, 6],
      [-159, 43],
      [-240, 12],
      [-369, 159],
      [-500, 180],
    ],
    [
      [-159, 43],
      [-108, 70],
      [-80, 159],
      [-30, 350],
    ],
    [
      [0, -55],
      [115, 0],
      [200, 135],
    ],
    [
      [-320, -120],
      [-180, -100],
      [0, -55],
    ],
  ];
  for (const route of routes) {
    path(route, 18, "#85b77f");
    path(route, 14, "#ffdf9c");
    path(route, 10, "#ffedbb");
  }
  for (let i = 0; i < 650; i++) {
    const x = -520 + ((i * 71) % 880),
      y = -300 + ((i * i * 13 + i * 17) % 660);
    if (
      ((x + 120) / 230) ** 2 + ((y - 210) / 145) ** 2 < 1 ||
      stops.some((s) => distance({ x, y }, s) < 28)
    )
      continue;
    oval(x + 4, -y + 4, 9, 5, "#579b7555");
    oval(x, -y, 7, 8, "#37866b");
    oval(x - 1, -y - 3, 6, 6, i % 6 ? "#62b474" : "#f4a48a");
    oval(x - 3, -y - 5, 3, 2, "#d7ed86");
  }
}
function flag(stop, ready) {
  const x = stop.x,
    y = -stop.y;
  oval(x, y, 10, 5, "#fffac4", ink);
  path(
    [
      [x, -y],
      [x, -y + 30],
    ],
    3,
    ink,
  );
  oval(x, y - 31, 13, 13, ready ? "#ffc651" : "#acc5b6", ink);
  ctx.font = "bold 17px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = ink;
  ctx.fillText(ready ? "✦" : "✓", x, y - 25);
}
function avatar(moving) {
  oval(0, 0, 26 * scale(), 26 * scale(), "#ffffff30", "white");
  oval(0, 1, 16, 5, "#24454166");
  const step = moving ? Math.sin(performance.now() / 85) * 4 : 0;
  for (const side of [-1, 1]) oval(side * 6, -4 + side * step, 5, 6, ink);
  oval(0, -16, 12, 13, "#ff7352", ink);
  oval(0, -33, 15, 14, "#ffcf96", ink);
  for (const side of [-1, 1]) oval(6 * side, -32, 2, 3, ink);
  oval(-1, -44, 16, 9, "#ffe36d", ink);
  oval(6, -41, 14, 3, "#ffe36d", ink);
  oval(-6, -55, 4, 7, "#40ae7d", ink);
}
export function draw(player, bag, moving) {
  let ratio = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(innerWidth * ratio) ||
    canvas.height !== Math.round(innerHeight * ratio)
  ) {
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.translate(...center());
  ctx.save();
  ctx.scale(scale(), scale());
  ctx.translate(-player.x, player.y);
  landscape();
  for (const stop of stops) flag(stop, !(bag.ready[stop.name] > Date.now()));
  ctx.restore();
  avatar(moving);
}
