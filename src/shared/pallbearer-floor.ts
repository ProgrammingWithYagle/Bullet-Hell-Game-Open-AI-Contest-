import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
type Route = { angle: number; to: Vec; exits?: { from: Vec; to: Vec }[] };
type CoverBody = Vec & { width: number; height: number; angle: number; oldX: number; oldY: number; oldAngle?: number };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
export const coffinShape = { offset: 83, depth: 38, span: 92, health: 180, frontHalfAngle: .82, frontResistance: .5 } as const;
const coffinClearance = Math.hypot(coffinShape.depth / 2, coffinShape.span / 2) + 1;
const fits = (p: Vec, b: Rect, margin = 0) => p.x >= b.x + margin && p.y >= b.y + margin &&
  p.x <= b.x + b.width - margin && p.y <= b.y + b.height - margin;
export const turnCoffin = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const facingCoffin = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
export const alongCoffin = (p: Vec, angle: number, span: number) => ({ x: p.x + Math.cos(angle) * span, y: p.y + Math.sin(angle) * span });
export const coffinSpot = (p: Vec, angle: number) => alongCoffin(p, angle, coffinShape.offset);
const nextPoint = (a: Vec, b: Vec, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function clearPallbearerFloor(floor: Floor, from: Vec, to: Vec, margin: number) {
  const bounds = floor.bounds ?? world;
  return fits(from, bounds, margin) && fits(to, bounds, margin) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, margin) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + margin) === null);
}

export function legalCoffinPose(floor: Floor, boss: Vec, angle: number) {
  const center = coffinSpot(boss, angle);
  return clearPallbearerFloor(floor, center, center, coffinClearance);
}

export function legalCoffinTurn(floor: Floor, boss: Vec, from: number, to: number) {
  const turn = turnCoffin(from, to), steps = Math.max(1, Math.ceil(Math.abs(turn) / .16));
  let old = coffinSpot(boss, from);
  for (let s = 1; s <= steps; s++) {
    const center = coffinSpot(boss, from + turn * s / steps);
    if (!clearPallbearerFloor(floor, old, center, coffinClearance)) return false;
    old = center;
  }
  return true;
}

export function legalPallbearerRoute(c: SignatureContext, from: Vec, to: Vec, angle: number, carrying: boolean) {
  const bounds = c.bounds ?? world, limits = bossMovementBounds('pallbearer', bounds, c.radius);
  return fits(from, limits) && fits(to, limits) && clearPallbearerFloor(c, from, to, c.radius) &&
    (!carrying || clearPallbearerFloor(c, coffinSpot(from, angle), coffinSpot(to, angle), coffinClearance));
}

export function pallbearerRoute(c: SignatureContext, target: Vec, facing: number, carrying: boolean, charge: boolean, flank: number): Route | undefined {
  const from = c.boss, gap = distance(from, target);
  const useful = (angle: number, to: Vec) =>
    (!carrying || legalCoffinTurn(c, from, facing, angle)) && legalPallbearerRoute(c, from, to, angle, carrying);
  if (!charge && gap > 420) {
    const lava = (c.hazardCircles ?? []).map(p => ({ x: p.x - p.radius, y: p.y - p.radius, width: p.radius * 2, height: p.radius * 2 }));
    const to = bossHopRoute(from, target, c.radius, c.bounds ?? world, [...c.obstacles, ...lava], 158);
    const angle = facingCoffin(from, to);
    if (distance(from, to) > 37 && useful(angle, to)) return { angle, to };
  }
  const direction = gap < 1 ? facing : facingCoffin(from, target);
  const turns = [0, .2, -.2, .47, -.47, .84, -.84, 1.2, -1.2, 1.7, -1.7, 2.33, -2.33, Math.PI];
  const reaches = charge ? [Math.min(315, Math.max(146, gap + 32)), 234, 165, 108, 69] : [gap < 150 ? 94 : 123, 82, 54];
  const candidates = turns.map(offset => direction + offset * flank);
  // Off-center lanes stay usable in small rooms. Prefer the longest useful lane on a facing close to the target.
  for (const [index, angle] of candidates.entries()) for (const span of reaches) {
    if (charge && index > 6 && span > 165) continue;
    const to = alongCoffin(from, angle, span);
    if (!useful(angle, to)) continue;
    if (!charge) return { angle, to };
    const lane = coffinLane(target, from, to), threatened = segmentCircle(from, to, target, c.radius + 9) !== null;
    const middle = alongCoffin(from, angle, Math.max(16, Math.min(span - 16, lane.x)));
    const exits = [-1, 1].flatMap(side => {
      const out = alongCoffin(middle, angle + side * Math.PI / 2, c.radius + 25);
      const entry = threatened ? { x: target.x, y: target.y } : middle;
      return clearPallbearerFloor(c, entry, out, 9.1) && (!threatened || distance(entry, out) < 154) ? [{ from: entry, to: out }] : [];
    });
    if (exits.length) return { angle, to, exits };
  }
}

function local(point: Vec, center: Vec, angle: number) {
  const x = point.x - center.x, y = point.y - center.y;
  return { x: x * Math.cos(angle) + y * Math.sin(angle), y: y * Math.cos(angle) - x * Math.sin(angle) };
}

export function coffinDistance(point: Vec, cover: CoverBody) {
  const p = local(point, cover, cover.angle);
  return Math.hypot(Math.max(0, Math.abs(p.x) - cover.width / 2), Math.max(0, Math.abs(p.y) - cover.height / 2));
}

export function coffinContact(from: Vec, to: Vec, cover: CoverBody, pad: number) {
  const past = { x: cover.oldX, y: cover.oldY }, change = turnCoffin(cover.oldAngle ?? cover.angle, cover.angle);
  const steps = Math.max(1, Math.ceil(Math.abs(change) / .018));
  let prior = local(from, past, cover.angle - change);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, angle = cover.angle - change * (1 - t);
    const point = local(nextPoint(from, to, t), nextPoint(past, cover, t), angle);
    const hit = segmentRect(prior, point, { x: -cover.width / 2, y: -cover.height / 2, width: cover.width, height: cover.height }, pad);
    if (hit) return (i - 1 + hit.t) / steps;
    prior = point;
  }
  return null;
}

export function coffinRay(floor: Floor, from: Vec, angle: number, reach: number, radius: number) {
  const b = floor.bounds ?? world, raw = alongCoffin(from, angle, reach), x = raw.x - from.x, y = raw.y - from.y;
  let limit = Math.min(1,
    x > 0 ? (b.x + b.width - radius - from.x) / x : x < 0 ? (b.x + radius - from.x) / x : Infinity,
    y > 0 ? (b.y + b.height - radius - from.y) / y : y < 0 ? (b.y + radius - from.y) / y : Infinity);
  for (const wall of floor.obstacles) {
    const hit = segmentRect(from, raw, wall, radius);
    if (hit) limit = Math.min(limit, hit.t);
  }
  for (const pit of floor.hazardCircles ?? []) {
    const hit = segmentCircle(from, raw, pit, pit.radius + radius);
    if (hit !== null) limit = Math.min(limit, hit);
  }
  const range = Math.max(0, reach * limit - 1.25);
  return { angle, to: alongCoffin(from, angle, range), range, radius };
}

export function coffinLane(point: Vec, from: Vec, to: Vec) {
  return local(point, from, facingCoffin(from, to));
}
