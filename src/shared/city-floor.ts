import { clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
export const citySizes = {
  wall: 34,
  core: 26,
  street: 240,
  arch: 48,
  feet: 9,
  stride: 96,
  beyond: 60,
} as const;
const angles = Array.from({ length: 24 }, (_, i) => ((i % 2 ? i + 1 : -i) * Math.PI) / 24);
const offset = (p: Vec, angle: number, r: number) => ({
  x: p.x + r * Math.cos(angle),
  y: p.y + r * Math.sin(angle),
});
const clear = (f: Floor, p: Vec, r: number) => clearCaliperFloor(f, p, p, r);
const sight = (f: Floor, a: Vec, b: Vec) => !f.obstacles.some((w) => segmentRect(a, b, w, 5));
const face = (p: Vec, q: Vec) => Math.atan2(q.y - p.y, q.x - p.x);
// moveBody stops a fraction of a pixel short of the wall. Only offset
// the slab test for that contact. A grazing lava sweep still counts.
function walk(f: Floor, a: Vec, b: Vec) {
  return (
    clearCaliperFloor(f, a, b, citySizes.feet - 0.02) &&
    !f.hazardCircles?.some((p) => segmentCircle(a, b, p, p.radius + citySizes.feet) !== null)
  );
}
export type CityMouth = { body: Vec; walls: Vec[]; core: Vec };

// Plant the arch once. Both cheeks and the heart face the approach. No reveal
// should require shooting through the body, another cheek or fixed masonry.
export function cityMouth(c: SignatureContext, eye: Vec): CityMouth {
  const bounds = c.bounds ?? world,
    b = bossMovementBounds('city-eater', bounds, c.radius);
  let best: CityMouth | undefined,
    cost = Infinity;
  function consider(body: Vec) {
    const d = distance(body, eye),
      base = Math.abs(d - 464) + distance(body, c.boss) * 0.06 + Math.max(0, 315 - d) * 5;
    if (
      base >= cost ||
      body.x <= b.x ||
      body.x >= b.x + b.width ||
      body.y <= b.y ||
      body.y >= b.y + b.height ||
      !clear(c, body, c.radius + 1)
    )
      return;
    const bias = base + (sight(c, eye, body) ? 0 : 540);
    for (const delta of angles) {
      const heading = face(body, eye) + delta,
        core = offset(body, heading, c.radius + citySizes.core + 10);
      const score = bias + Math.abs(delta) * 54;
      if (score >= cost || !clear(c, core, citySizes.core + 1)) continue;
      const walls = [-1, 1].map((sign) => offset(body, heading + sign * 1.32, 131));
      if (!walls.every((w) => clear(c, w, citySizes.wall + 1))) continue;
      const props = [core, ...walls],
        radii = [citySizes.core, citySizes.wall, citySizes.wall];
      const missing = props.filter(
        (p, i) =>
          !sight(c, eye, p) ||
          segmentCircle(eye, p, body, c.radius + 5) !== null ||
          props.some((other, j) => j !== i && segmentCircle(eye, p, other, radii[j] + 5) !== null),
      );
      const value = score + missing.length * 390;
      if (value < cost) {
        cost = value;
        best = { body, core, walls };
      }
      if (!missing.length) break;
    }
  }
  consider({ x: c.boss.x, y: c.boss.y });
  for (const r of [464, 420, 509, 375, 555, 336, 610]) for (const a of angles) consider(offset(eye, a, r));
  if (!best || cost >= 390) {
    for (let y = b.y + 2; y < b.y + b.height; y += 42)
      for (let x = b.x + 2; x < b.x + b.width; x += 42) consider({ x, y });
  }
  // A low ceiling can prevent a symmetrical stance. Stack the teeth
  // at different depths, keeping an unobstructed approach to each one.
  if (best && cost >= 390) {
    const visible = (p: Vec, q: Vec, r: number) => segmentCircle(eye, p, q, r + 5) === null;
    const fan = Array.from({ length: 48 }, (_, i) => (i * Math.PI) / 24);
    for (const r of [464, 510, 402, 575, 620, 340, 680])
      for (const a of fan) {
        const body = offset(eye, a, r);
        if (
          body.x <= b.x ||
          body.x >= b.x + b.width ||
          body.y <= b.y ||
          body.y >= b.y + b.height ||
          !clear(c, body, c.radius + 1) ||
          !sight(c, eye, body)
        )
          continue;
        const heading = face(body, eye);
        const places = (radius: number, lengths: number[]) =>
          lengths.flatMap((length) =>
            fan
              .map((d) => offset(body, heading + d, length))
              .filter((p) => clear(c, p, radius + 1) && sight(c, eye, p) && visible(p, body, c.radius)),
          );
        const choices = places(citySizes.wall, [105, 120, 142, 162, 198, 248, 298]);
        for (const core of places(citySizes.core, [94, 102, 117, 136, 150])) {
          const sides = choices.filter(
            (q) =>
              distance(q, core) >= 76 && visible(q, core, citySizes.core) && visible(core, q, citySizes.wall),
          );
          for (const left of sides)
            for (const right of sides)
              if (
                distance(left, right) >= 86 &&
                visible(left, right, citySizes.wall) &&
                visible(right, left, citySizes.wall)
              )
                return { body, core, walls: [left, right] };
        }
      }
  }
  if (!best) throw Error('City Eater requires dry ground for its jaw');
  return best;
}

// The local refuge stays at the feet, including near cover. A survivor
// standing in lava instead gets a dry threshold on the nearest bank.
export function cityThreshold(f: Floor, p: Vec) {
  if (walk(f, p, p)) return { x: p.x, y: p.y };
  for (let r = 8; r <= 192; r += 8)
    for (const a of angles) {
      const q = offset(p, a, r);
      if (clear(f, q, citySizes.feet + 1)) return q;
    }
  return { x: p.x, y: p.y };
}

export type CityAxis = 'x' | 'y';
export function cityStreet(f: Floor, eye: Vec, axis: CityAxis, sign: number) {
  const b = f.bounds ?? world,
    low = b[axis] + citySizes.street / 2 + 10;
  const high = b[axis] + (axis === 'x' ? b.width : b.height) - citySizes.street / 2 - 10;
  const start = cityThreshold(f, eye);
  // Aim for a real sidestep. Never pick a fixed rotation across the map.
  for (const length of [198, 160, 125, 94, 54, 0])
    for (const side of [sign, -sign]) {
      const center = clamp(start[axis] + side * length, low, high);
      const step = Math.max(0, Math.abs(center - start[axis]) - 80);
      const end = { ...start, [axis]: start[axis] + Math.sign(center - start[axis]) * step };
      if (Math.abs(center - start[axis]) >= length - 0.01 && walk(f, start, end)) return center;
    }
  return clamp(start[axis], low, high);
}

export function underCityArch(p: Vec, door: Vec, pad: number = citySizes.feet) {
  return Math.max(Math.abs(p.x - door.x), Math.abs(p.y - door.y)) + pad <= citySizes.arch;
}

// Reserve a real step out before publishing the warning. A Tank can walk
// 216 px in 36 ticks, leaving 18 ticks to notice a 1.8 second crush.
export function cityExit(f: Floor, p: Vec, clearAt: (q: Vec) => boolean) {
  const start = cityThreshold(f, p);
  if (clearAt(start)) return start;
  for (const length of [58, 92, 126, 156, 184, 214])
    for (const a of angles) {
      const q = offset(start, a, length);
      if (clearAt(q) && walk(f, start, q)) return q;
    }
}
export function cityPress(
  f: Floor,
  targets: readonly Vec[],
  p: Vec,
  axis: CityAxis,
  width: number,
  street?: number,
) {
  const b = f.bounds ?? world,
    cross = axis === 'x' ? 'y' : 'x';
  function strip(k: CityAxis, center: number, span: number): Rect {
    const lo = Math.max(b[k], center - span / 2),
      hi = Math.min(b[k] + (k === 'x' ? b.width : b.height), center + span / 2);
    return k === 'x'
      ? { x: lo, y: b.y, width: hi - lo, height: b.height }
      : { x: b.x, y: lo, width: b.width, height: hi - lo };
  }
  function usable(boxes: Rect[]) {
    return targets.every((t) =>
      cityExit(f, t, (q) => boxes.every((box) => segmentRect(q, q, box, 23) === null)),
    );
  }
  // The late closing street is preferred. In a confined passage, test
  // progressively smaller bites and then a turn across the passage.
  if (street !== undefined)
    for (const scale of [1, 0.75, 0.5, 0.33]) {
      const boxes = [strip(axis, p[axis], width * scale), strip(cross, street, citySizes.street * scale)];
      if (usable(boxes)) return boxes;
    }
  for (const scale of [1, 0.68, 0.45, 0.25])
    for (const k of [axis, cross] as const) {
      const boxes = [strip(k, p[k], width * scale)];
      if (usable(boxes)) return boxes;
    }
  return [];
}

// A caught tooth sits between the wall and the quarry. Simply staying
// inside the arch cannot spring it. A miss is fully telegraphed as usual.
export function toothBetween(from: Vec, to: Vec, door: Vec) {
  const d = distance(from, to);
  if (d < 1) return false;
  const along = ((door.x - from.x) * (to.x - from.x) + (door.y - from.y) * (to.y - from.y)) / d;
  return along > 0 && d - along >= citySizes.beyond && segmentCircle(from, to, door, citySizes.arch) !== null;
}

type Band = { x1: number; y1: number; x2: number; y2: number; width: number };

// The returning tongue curls into two lips. Even their rounded ends
// leave the original centreline hollow. The renderer uses these same bands.
export function cityBands(t: Band & { returning: boolean }): Band[] {
  if (!t.returning) return [t];
  const a = Math.atan2(t.y2 - t.y1, t.x2 - t.x1);
  return [-1, 1].map((side) => {
    const r = side * (citySizes.arch + t.width / 2);
    const dx = -Math.sin(a) * r,
      dy = Math.cos(a) * r;
    return { x1: t.x1 + dx, y1: t.y1 + dy, x2: t.x2 + dx, y2: t.y2 + dy, width: t.width };
  });
}

export function cityReach(from: Vec, target: Vec, f: Floor) {
  const b = f.bounds ?? world,
    a = face(from, target),
    u = Math.cos(a),
    v = Math.sin(a);
  const reach = Math.min(
    u > 0 ? (b.x + b.width - from.x) / u : u < 0 ? (b.x - from.x) / u : Infinity,
    v > 0 ? (b.y + b.height - from.y) / v : v < 0 ? (b.y - from.y) / v : Infinity,
  );
  return offset(from, a, reach);
}
