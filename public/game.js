// Local east/north metres relative to Bethesda Fountain. Park-scale only.
export function project(lat, lon) {
  return { x: (lon + 73.97083193) * 84200, y: (lat - 40.77432218) * 111100 };
}
export const stops = [
  ["Bethesda Fountain", 40.77432218, -73.97083193],
  ["Bethesda Terrace", 40.77383062, -73.97081852],
  ["Cherry Hill Fountain", 40.77471293, -73.97272246],
  ["Bow Bridge", 40.77575491, -73.97178005],
  ["Strawberry Fields", 40.77574798, -73.97521475],
].map(([name, lat, lon]) => ({ name, ...project(lat, lon) }));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function nearest(player) {
  return stops
    .map((stop) => ({ ...stop, meters: distance(player, stop) }))
    .sort((a, b) => a.meters - b.meters)[0];
}
export function wallet() {
  return { plays: 0, posts: 0, ready: {} };
}
export function collect(bag, stop, now) {
  if (stop.meters > 26 || bag.ready[stop.name] > now) return false;
  bag.ready[stop.name] = now + 120000;
  bag.plays += 3;
  bag.posts++;
  return true;
}
export function spend(bag, item) {
  if (!bag[item]) return false;
  bag[item]--;
  return true;
}
