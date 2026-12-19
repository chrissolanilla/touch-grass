export type Point = { lat: number; lng: number };
export type Stop = Point & { name: string };
const rad = Math.PI / 180,
  radius = 6371008.8;
export function offset(p: Point, east: number, north: number): Point {
  return {
    lat: Math.max(-85.0511, Math.min(85.0511, p.lat + north / radius / rad)),
    lng:
      ((p.lng + east / radius / rad / Math.cos(p.lat * rad) + 540) % 360) - 180,
  };
}
export function distance(a: Point, b: Point) {
  const h =
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((a.lng - b.lng) * rad) / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(Math.min(1, h)));
}
const landmarks: [string, number, number][] = [
  ["Bethesda Fountain", 40.77432218, -73.97083193],
  ["Bethesda Terrace", 40.77383062, -73.97081852],
  ["Cherry Hill Fountain", 40.77471293, -73.97272246],
  ["Bow Bridge", 40.77575491, -73.97178005],
  ["Strawberry Fields", 40.77574798, -73.97521475],
];
export const stops: Stop[] = landmarks.map(([name, lat, lng]) => ({
  name,
  lat,
  lng,
}));
export function nearest(player: Point) {
  return stops
    .map((stop) => ({ ...stop, meters: distance(player, stop) }))
    .sort((a, b) => a.meters - b.meters)[0];
}
export function wallet() {
  return { plays: 0, posts: 0, ready: {} as Record<string, number> };
}
export type Bag = ReturnType<typeof wallet>;
export function collect(
  bag: Bag,
  stop: ReturnType<typeof nearest>,
  now: number,
) {
  if (stop.meters > 26 || bag.ready[stop.name] > now) return false;
  bag.ready[stop.name] = now + 120000;
  bag.plays += 3;
  bag.posts++;
  return true;
}
export function spend(bag: Bag, item: "plays" | "posts") {
  if (!bag[item]) return false;
  bag[item]--;
  return true;
}
