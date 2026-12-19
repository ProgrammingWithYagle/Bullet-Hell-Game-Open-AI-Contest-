import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type CaliperPrint = Vec & { radius: number; exit: Vec; origin: Vec };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
export const anatomistBody = 9;
const bearings = Array.from({ length: 16 }, (_, n) => n * Math.PI / 8);
const pointAt = (origin: Vec, angle: number, length: number) =>
  ({ x: origin.x + Math.cos(angle) * length, y: origin.y + Math.sin(angle) * length });

function covers(bounds: Rect, p: Vec, pad: number) {
  return p.x >= bounds.x + pad && p.x <= bounds.x + bounds.width - pad &&
    p.y >= bounds.y + pad && p.y <= bounds.y + bounds.height - pad;
}

export function clearCaliperFloor(floor: Floor, from: Vec, to: Vec, pad: number) {
  const bounds = floor.bounds ?? world;
  return covers(bounds, from, pad) && covers(bounds, to, pad) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, pad) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + pad) === null);
}

export function caliperPrint(floor: Floor, origin: Vec, other: readonly CaliperPrint[], largest: number): CaliperPrint | undefined {
  // Search only around this actor's feet. A too-tight position can spoil a mark.
  if (!clearCaliperFloor(floor, origin, origin, anatomistBody - .02)) return;
  const places = [origin, ...bearings.map(angle => pointAt(origin, angle, 23)),
    ...bearings.map(angle => pointAt(origin, angle, 38))];
  for (const center of places) {
    const shift = distance(center, origin);
    for (const radius of [largest, 54, 40, 30, 22]) {
      if (radius > largest || shift >= radius - 3 || !clearCaliperFloor(floor, center, center, radius + .25)) continue;
      if (other.some(mark => distance(mark, center) <= mark.radius + radius + 2 * anatomistBody + 18 ||
                            segmentCircle(mark.origin, mark.exit, center, radius + anatomistBody + 1) !== null)) continue;
      const exit = bearings.map(angle => pointAt(center, angle, radius + anatomistBody + 25)).find(p =>
        distance(p, origin) <= 114 && clearCaliperFloor(floor, origin, p, anatomistBody - .02) &&
        other.every(mark => segmentCircle(origin, p, mark, mark.radius + anatomistBody) === null));
      if (exit) return { ...center, radius, exit, origin: { x: origin.x, y: origin.y } };
    }
  }
}

export function caliperRayEnd(floor: Floor, from: Vec, angle: number, reach: number, pad: number) {
  const to = pointAt(from, angle, reach), b = floor.bounds ?? world;
  const dx = to.x - from.x, dy = to.y - from.y;
  let limit = Math.min(1,
    dx > 0 ? (b.x + b.width - pad - from.x) / dx : dx < 0 ? (b.x + pad - from.x) / dx : Infinity,
    dy > 0 ? (b.y + b.height - pad - from.y) / dy : dy < 0 ? (b.y + pad - from.y) / dy : Infinity);
  for (const wall of floor.obstacles) {
    const hit = segmentRect(from, to, wall, pad);
    if (hit) limit = Math.min(limit, hit.t);
  }
  for (const pit of floor.hazardCircles ?? []) {
    const hit = segmentCircle(from, to, pit, pit.radius + pad);
    if (hit !== null) limit = Math.min(limit, hit);
  }
  const fraction = Math.max(0, limit - 1 / reach);
  return { x: from.x + dx * fraction, y: from.y + dy * fraction };
}

export function caliperRuling(floor: Floor, center: Vec, heading: number, reach: number) {
  for (const width of [36, 24]) {
    const pad = width / 2 + anatomistBody + 1;
    if (!clearCaliperFloor(floor, center, center, pad)) continue;
    for (const offset of [0, .5, -.5, 1, -1, Math.PI / 2]) {
      const angle = heading + offset;
      const from = caliperRayEnd(floor, center, angle + Math.PI, reach, pad);
      const to = caliperRayEnd(floor, center, angle, reach, pad);
      if (distance(from, to) < 128 || distance(from, center) < 20 || distance(to, center) < 20) continue;
      for (const sign of [-1, 1]) {
        const exit = pointAt(center, angle + sign * Math.PI / 2, pad + 22);
        if (clearCaliperFloor(floor, center, exit, anatomistBody)) return { from, to, width, exit };
      }
    }
  }
}

export function caliperStride(context: SignatureContext, target: Vec, turn: number) {
  const { boss, radius } = context;
  const inner = bossMovementBounds('anatomist', context.bounds ?? world, radius);
  const heading = Math.atan2(target.y - boss.y, target.x - boss.x) + (turn % 2 ? -1 : 1) * Math.PI / 2;
  for (const length of [126, 96, 60]) for (const offset of [0, .52, -.52, 1.05, -1.05, Math.PI, 1.57, -1.57]) {
    const end = pointAt(boss, heading + offset, length);
    if (covers(inner, end, 1) && clearCaliperFloor(context, boss, end, radius)) return end;
  }
}
