import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { distance } from './geometry.ts';
import type { Vec } from './protocol.ts';

const degree = Math.PI / 180;
export const doorArc = 100 * degree;
export const leafArc = 12 * degree;
export type Doorstep = Vec & {
  angle: number;
  span: number;
  radius: number;
  direction: number;
  rear: Vec;
};
export const alongDoor = (q: Vec, angle: number, amount: number) => ({
  x: q.x + amount * Math.cos(angle),
  y: q.y + amount * Math.sin(angle),
});
const facing = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
export const doorAngle = (s: Doorstep, part: number) => s.angle + s.direction * (part - 0.5) * s.span;
export function doorPart(s: Doorstep, p: Vec) {
  const a = (facing(s, p) - s.angle) * s.direction;
  return 0.5 + Math.atan2(Math.sin(a), Math.cos(a)) / s.span;
}
const margin = (s: Doorstep, d: number) => (leafArc / 2 + Math.asin(13 / d)) / s.span;
export function wedgeBand(s: Doorstep, d: number) {
  return { min: Math.max(0.2, 0.01 + margin(s, d)), max: 0.94 };
}
export function wedgeFits(s: Doorstep, p: Vec) {
  const d = distance(s, p),
    k = doorPart(s, p);
  if (d < 78 || d > s.radius * 0.8) return false;
  const { min, max } = wedgeBand(s, d);
  return k >= min && k <= max;
}
export function stopPart(s: Doorstep, p: Vec) {
  // The leading edge stops at the toe. Even the edge of a nine-pixel
  // footprint which hasn't moved since planting must still be clear.
  return doorPart(s, p) - margin(s, distance(s, p));
}

type Site = Pick<SignatureContext, 'boss' | 'radius' | 'bounds' | 'obstacles' | 'hazardCircles'>;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
const lengths = [264, 224, 186, 154];
const angles = [
  0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 11, -11, 12,
];

/** The opening is a passage. Only the landing body has to fit at the
 * other end. Every part of the moving panel, including the handle run,
 * needs continuous dry floor. Ten-degree probes overlap at the far rim. */
export function findDoorstep(c: Site, target: Vec, visit: number): Doorstep | undefined {
  const box = bossMovementBounds('last-knocker', c.bounds ?? world, c.radius);
  const base = facing(c.boss, target) + (visit % 3 === 0 ? 0 : visit % 3 === 1 ? 1.05 : -1.05);
  const direction = visit % 2 === 0 ? 1 : -1;
  const open = (a: Vec, b: Vec, r: number) => clearCaliperFloor(c, a, b, r);
  // If the target holds still, try to enter from a different jamb.
  // Reuse a sound threshold in a cul-de-sac before giving up a clear
  // approach or hanging a new door outside the survivor's reach.
  let nearby: Doorstep | undefined;
  function accept(site: Doorstep) {
    if (!nearby && (!visit || distance(c.boss, site) >= 66)) return true;
    nearby ??= site;
    const delta = distance(c.boss, site);
    const fits = distance(target, site) <= site.radius &&
      Math.abs(doorPart(site, target) - 0.5) <= 0.5 &&
      distance(target, site.rear) <= 288;
    if (!fits) return false;
    if (delta >= 66) return true;
    if (delta > distance(c.boss, nearby) + 8 && delta >= 18) nearby = site;
    return false;
  }
  function fit(p: Vec, angle: number, radius: number, span = doorArc): Doorstep | undefined {
    if (
      p.x < box.x + 1 ||
      p.x > box.x + box.width - 1 ||
      p.y < box.y + 1 ||
      p.y > box.y + box.height - 1 ||
      !open(p, p, c.radius + 1.1)
    )
      return;
    const rear = alongDoor(p, angle, -93);
    if (!open(p, rear, 18)) return;
    const delta = (span + leafArc) / 12;
    const pad = 13 + Math.sin(delta / 2) * radius;
    for (const k of [0, -6, 6, -3, 3, -1, 1, -5, 5, -2, 2, -4, 4])
      if (!open(p, alongDoor(p, angle + k * delta, radius), pad)) return;
    return { x: p.x, y: p.y, angle, span, radius, direction, rear };
  }
  for (const length of lengths) {
    for (const ratio of [0.53, 0.69, 0.41]) {
      const d = Math.max(90, length * ratio);
      for (const step of angles) {
        const angle = base + (step * Math.PI) / 12;
        const site = fit(alongDoor(target, angle, -d), angle, length);
        if (site && accept(site)) return site;
      }
    }
  }
  // Between two rows of masonry a full sweep can put the handle on
  // the wrong side of a wall. Hang a shorter door along the passage.
  // The exact arc and stop limits travel with the warning.
  const floor = c.bounds ?? world;
  for (const axis of ['x', 'y'] as const) {
    const size = axis === 'x' ? 'width' : 'height';
    const edges = [
      floor[axis],
      floor[axis] + floor[size],
      ...c.obstacles.flatMap((o) => [o[axis], o[axis] + o[size]]),
    ];
    const lines = new Set([target[axis]]);
    for (const lo of edges)
      for (const hi of edges) {
        if (hi - lo < 121 || hi - lo > 360) continue;
        const mid = (hi + lo) / 2;
        if (Math.abs(mid - target[axis]) < 74) lines.add(mid);
      }
    for (const mid of [...lines].sort(
      (a, b) => Math.abs(a - target[axis]) - Math.abs(b - target[axis]),
    )) {
      const mark = { x: target.x, y: target.y, [axis]: mid };
      if (!open(target, mark, 8.98)) continue;
      for (const dir of [-1, 1]) {
        const angle = axis === 'x' ? (dir * Math.PI) / 2 : dir === 1 ? 0 : Math.PI;
        for (const [length, width] of [
          [176, 58],
          [144, 46],
          [126, 32],
        ]) {
          for (const gap of [
            width === 32 && Math.abs(mid - target[axis]) > 43 ? 114 : 92,
            102,
            114,
            80,
            123,
            144,
            150,
            166,
            184,
            68,
          ]) {
            const p = alongDoor(mark, angle, -gap);
            const site = fit(p, angle, length, width * degree);
            if (site && accept(site)) return site;
          }
        }
      }
    }
  }
  if (nearby) return nearby;
  // If the target is right against cover, start the runner's approach
  // just inside the room. Prefer an uninterrupted path to the brass.
  let alternative: Doorstep | undefined;
  for (const d of [96, 148, 195, 240, 300, 380, 480, 600, 740]) {
    for (const n of angles) {
      const angle = base + (n * Math.PI) / 12;
      const p = alongDoor(target, angle, -d);
      if (!open(p, p, c.radius + 1.1)) continue;
      for (const turn of [0, 0.42, -0.42, 0.92, -0.92, 1.4, -1.4, 2, -2, 2.62, -2.62, Math.PI]) {
        for (const [length, width] of [
          [186, 100],
          [154, 100],
          [150, 58],
          [126, 32],
        ]) {
          const site = fit(p, angle + turn, length, width * degree);
          if (!site) continue;
          const mark = alongDoor(p, site.angle, 93);
          if (open(target, mark, 8.98)) {
            if (!visit || distance(c.boss, site) >= 66) return site;
            nearby ??= site;
            break;
          }
          alternative ??= site;
          break;
        }
      }
    }
    if (nearby) return nearby;
    if (d >= 300 && alternative) break;
  }
  return alternative;
}
