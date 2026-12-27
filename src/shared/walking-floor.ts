import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { distance, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Room = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles' | 'radius'>;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
type Track = { from: Vec; to: Vec };
export const routeBox = ({ from, to }: Track): Rect => ({
  x: Math.min(from.x, to.x) - 75,
  y: Math.min(from.y, to.y) - 65,
  width: Math.abs(from.x - to.x) + 150,
  height: Math.abs(from.y - to.y) + 130,
});

// Include the displaced player's whole body, even for a corner push.
function dry(f: Room, track: Track) {
  const b = f.bounds ?? world,
    q = routeBox(track),
    margin = 25;
  if (
    q.x < b.x + 200 ||
    q.x + q.width > b.x + b.width - 200 ||
    q.y < b.y + margin ||
    q.y + q.height > b.y + b.height - margin
  )
    return false;
  for (const r of f.obstacles)
    if (
      q.x <= r.x + r.width + margin &&
      q.x + q.width >= r.x - margin &&
      q.y <= r.y + r.height + margin &&
      q.y + q.height >= r.y - margin
    )
      return false;
  for (const h of f.hazardCircles ?? []) {
    const dx = Math.max(0, Math.abs(h.x - q.x - q.width / 2) - q.width / 2 - margin);
    const dy = Math.max(0, Math.abs(h.y - q.y - q.height / 2) - q.height / 2 - margin);
    if (dx * dx + dy * dy <= (h.radius + 1) ** 2) return false;
  }
  return true;
}

export type Street = {
  center: Vec;
  tracks: Track[];
  vertical: boolean;
  bend: boolean;
  run: number;
  landing: Vec;
  finish: Vec;
};
const cache = new WeakMap<Rect[], { key: string; streets: Street[] }>();
export function prepareStreets(c: Room) {
  const b = c.bounds ?? world,
    r = c.radius;
  const key = JSON.stringify([b, c.obstacles, c.hazardCircles, r]),
    prev = cache.get(c.obstacles);
  if (prev?.key === key) return prev.streets;
  const body = bossMovementBounds('walking-district', b, r);
  const fit = (p: Vec) =>
    p.x >= body.x + 1 &&
    p.x <= body.x + body.width - 1 &&
    p.y >= body.y + 1 &&
    p.y <= body.y + body.height - 1;
  const streets: Street[] = [];
  const mid = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const rx = Math.floor((b.width / 2 - 275) / 12) * 12,
    ry = Math.floor((b.height / 2 - 87) / 12) * 12;
  for (const step of [24, 12]) {
    for (let dx = -Math.floor(rx / step) * step; dx <= rx; dx += step)
      for (let dy = -Math.floor(ry / step) * step; dy <= ry; dy += step) {
        if (step === 12 && dx % 24 === 0 && dy % 24 === 0) continue;
        const center = { x: mid.x + dx, y: mid.y + dy };
        if (!clearCaliperFloor(c, center, center, 48)) continue;
        const point = (x: number, y: number): Vec => ({ x: center.x + x, y: center.y + y });
        function offer(vertical: boolean, bend: boolean, a: Track, z: Track, sign: number) {
          const across = (d: number) => (vertical ? point(sign * d, 0) : point(0, sign * d));
          const finish = across(104);
          if (!fit(finish) || !clearCaliperFloor(c, center, finish, 46)) return;
          for (const d of [248, 216, 184, 0]) {
            const landing = across(d);
            if (!fit(landing) || !clearCaliperFloor(c, finish, landing, r + 1.1)) continue;
            const run = Math.min(distance(a.from, a.to), distance(z.from, z.to));
            const shorten = (track: Track) => ({
              from: track.from,
              to: {
                x: track.from.x + run * Math.sign(track.to.x - track.from.x),
                y: track.from.y + run * Math.sign(track.to.y - track.from.y),
              },
            });
            streets.push({
              center,
              tracks: [shorten(a), shorten(z)],
              vertical,
              bend,
              run,
              landing,
              finish,
            });
            break;
          }
        }
        function arm(v: boolean, sign: number, corner: boolean): Track | undefined {
          const offset = (v ? 128 : 138) + (corner ? 44 : 0);
          const reach = (d: number) => (v ? point(0, sign * d) : point(sign * d, 0));
          const from = reach(offset);
          if (!dry(c, { from, to: reach(offset + 66) }) || !clearCaliperFloor(c, center, from, 42)) return;
          const run =
            [220, 198, 176, 154, 132, 110, 88, 77].find((d) => dry(c, { from, to: reach(offset + d) })) ?? 66;
          return { from, to: reach(offset + run) };
        }
        for (const vertical of [true, false]) {
          const a = arm(vertical, 1, false);
          if (!a) continue;
          const z = arm(vertical, -1, false);
          if (!z) continue;
          offer(vertical, false, a, z, -1);
          offer(vertical, false, a, z, 1);
        }
        // Where the street turns a corner, put the District on the unused arm.
        if (step === 12) continue;
        for (const side of [1, -1]) {
          const a = arm(true, side, true);
          if (!a) continue;
          for (const dir of [1, -1]) {
            const z = arm(false, dir, true);
            if (!z) continue;
            offer(true, true, a, z, -dir);
            offer(false, true, z, a, -side);
          }
        }
      }
    if (streets.length >= 100) break;
  }
  cache.set(c.obstacles, { key, streets });
  return streets;
}
export function streetPlan(c: Room, p: Vec, turn: number) {
  let best = Infinity,
    choice: Street | undefined;
  for (const s of prepareStreets(c)) {
    const walk = distance(s.center, p);
    const price =
      walk +
      (220 - s.run) * 1.25 +
      (s.vertical === (turn % 2 === 0) ? 0 : 110) +
      (s.bend === (turn % 3 === 2) ? 0 : 48) +
      (144 - distance(s.landing, s.finish)) * 0.48 +
      (distance(s.center, s.landing) === 0 ? 36 : 0) +
      (distance(s.finish, p) < distance(s.center, p) ? 48 : 0);
    if (price >= best) continue;
    // A base Tank walking toward the bell after a short read should not
    // meet a rising building. Prefer a clear approach through the whole sweep.
    const progress = Math.min(1, 180 / Math.max(1, walk));
    const from = { x: p.x + (s.center.x - p.x) * progress, y: p.y + (s.center.y - p.y) * progress };
    const crossing = s.tracks.some((t) => segmentRect(from, s.center, routeBox(t), 10) !== null);
    const cost = price + (clearCaliperFloor(c, p, s.center, 9) ? 0 : 170) + (crossing ? 240 : 0);
    if (cost >= best) continue;
    best = cost;
    choice = s;
  }
  return choice;
}

type Court = Pick<Room, 'bounds' | 'obstacles' | 'hazardCircles'>;
function fits(f: Court, q: Rect) {
  const b = f.bounds ?? world;
  if (
    q.x < b.x + 1 ||
    q.y < b.y + 1 ||
    q.x + q.width > b.x + b.width - 1 ||
    q.y + q.height > b.y + b.height - 1
  )
    return false;
  for (const r of f.obstacles)
    if (
      q.x <= r.x + r.width + 1 &&
      q.x + q.width >= r.x - 1 &&
      q.y <= r.y + r.height + 1 &&
      q.y + q.height >= r.y - 1
    )
      return false;
  for (const h of f.hazardCircles ?? []) {
    const dx = Math.max(0, Math.abs(h.x - q.x - q.width / 2) - q.width / 2);
    const dy = Math.max(0, Math.abs(h.y - q.y - q.height / 2) - q.height / 2);
    if (dx * dx + dy * dy <= (h.radius + 1) ** 2) return false;
  }
  return true;
}

// Keep the footprint under the chosen feet. Grow it toward the open
// sides, clipping the short axis before extending the street.
function paving(f: Court, p: Vec, vertical: boolean, width: number, span: number) {
  const q: Rect = { x: p.x - 5, y: p.y - 5, width: 10, height: 10 };
  if (!fits(f, q)) return;
  for (const long of [false, true]) {
    const xAxis = long !== vertical;
    const key = xAxis ? 'x' : 'y',
      size = xAxis ? 'width' : 'height';
    for (const direction of [-1, 1]) {
      let lo = 0,
        hi = (long ? span : width) - 5;
      const expand = (d: number) => ({
        ...q,
        [key]: q[key] + Math.min(0, d * direction),
        [size]: q[size] + d,
      });
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (fits(f, expand(mid))) lo = mid;
        else hi = mid - 1;
      }
      Object.assign(q, expand(lo));
    }
  }
  return q;
}
export function streetHit(boxes: readonly Rect[], from: Vec, to: Vec, radius = 9) {
  return boxes.some((box) => segmentRect(from, to, box, radius) !== null);
}
const paths = Array.from({ length: 16 }, (_, i) => ({
  x: Math.cos((i * Math.PI) / 8),
  y: Math.sin((i * Math.PI) / 8),
}));
export function streetMark(f: Court, p: Vec, vertical: boolean, cross: boolean, width: number) {
  if (!clearCaliperFloor(f, p, p, 9)) return;
  for (const extent of [116, 72, 40]) {
    const cut = (v: boolean) => paving(f, p, v, Math.min(extent - 10, width), extent);
    const first = cut(vertical),
      other = cross ? cut(!vertical) : undefined;
    if (!first) return;
    const boxes = other ? [first, other] : [first];
    // With a 0.5 second read at 180 px/s the shortest warning
    // still leaves 126 px to walk, including a final clear step.
    for (const d of [54, 72, 90, 108]) {
      for (const u of paths) {
        const exit = { x: p.x + d * u.x, y: p.y + d * u.y };
        if (streetHit(boxes, exit, exit, 17) || !clearCaliperFloor(f, p, exit, 9)) continue;
        return { boxes, exit };
      }
    }
  }
}
