import type { SignatureContext } from './boss-director.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

export type ChoirRay = { x1: number; y1: number; x2: number; y2: number; width: number };
type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const angles = Array.from({ length: 16 }, (_, n) => n * Math.PI / 8);
const toward = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const advance = (point: Vec, angle: number, span: number) => ({ x: point.x + Math.cos(angle) * span, y: point.y + Math.sin(angle) * span });
export const choirRadius = 24;

function bounded(p: Vec, bounds: Rect, pad: number) {
  return p.x >= bounds.x + pad && p.x <= bounds.x + bounds.width - pad &&
    p.y >= bounds.y + pad && p.y <= bounds.y + bounds.height - pad;
}

export function clearChoirFloor(floor: Floor, from: Vec, to: Vec, pad: number) {
  const bounds = floor.bounds ?? world;
  return bounded(from, bounds, pad) && bounded(to, bounds, pad) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, pad) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + pad) === null);
}

export function choirPlaces(floor: Floor, anchor: Vec) {
  const placed: Vec[] = [];
  for (const dx of [-164, 0, 164]) {
    const wanted = { x: anchor.x + dx, y: anchor.y + (dx ? 20 : -42) };
    const choices = [wanted, ...[38, 71, 105, 152, 206, 282, 386, 510].flatMap(span =>
      angles.map(angle => advance(wanted, angle, span)))];
    const point = choices.find(site => clearChoirFloor(floor, site, site, choirRadius + 4) &&
      placed.every(prior => distance(prior, site) >= 75));
    if (!point) throw Error('No floor for an independent Grave Choir singer.');
    placed.push(point);
  }
  return placed;
}

export function choirStride(floor: Floor, from: Vec, target: Vec, others: readonly Vec[], turn: number, wide: boolean) {
  const padding = choirRadius + 1, bounds = floor.bounds ?? world, facing = toward(from, target);
  const legal = (point: Vec) => clearChoirFloor(floor, from, point, choirRadius) &&
    others.every(other => segmentCircle(from, point, other, choirRadius * 2 + 4) === null);
  if (distance(from, target) > 415 || !clearChoirFloor(floor, from, target, 2)) {
    const pits = (floor.hazardCircles ?? []).map(pit => ({ x: pit.x - pit.radius, y: pit.y - pit.radius,
      width: pit.radius * 2, height: pit.radius * 2 }));
    const bodies = others.map(body => ({ x: body.x - choirRadius, y: body.y - choirRadius,
      width: choirRadius * 2, height: choirRadius * 2 }));
    const goal = advance(target, facing + Math.PI, Math.min(206, distance(from, target) * .58));
    const next = bossHopRoute(from, goal, padding, bounds, [...floor.obstacles, ...pits, ...bodies], wide ? 182 : 152);
    if (distance(from, next) > 16 && legal(next)) return next;
  }
  const sign = turn % 2 ? -1 : 1, offset = sign * (wide ? 1.37 : .88);
  for (const span of (wide ? [138, 103, 77, 51] : [111, 80, 54])) for (const skew of [0, .32, -.32, .74, -.74, 1.6, -1.6, Math.PI]) {
    const next = advance(from, facing + offset + skew, span);
    if (distance(target, next) >= 112 && legal(next)) return next;
  }
}

function ray(floor: Floor, from: Vec, angle: number, width: number) {
  const pad = width / 2 + 1, raw = advance(from, angle, 790), bounds = floor.bounds ?? world;
  const dx = raw.x - from.x, dy = raw.y - from.y;
  let extent = Math.min(1,
    dx > 0 ? (bounds.x + bounds.width - pad - from.x) / dx : dx < 0 ? (bounds.x + pad - from.x) / dx : Infinity,
    dy > 0 ? (bounds.y + bounds.height - pad - from.y) / dy : dy < 0 ? (bounds.y + pad - from.y) / dy : Infinity);
  for (const wall of floor.obstacles) {
    const hit = segmentRect(from, raw, wall, pad);
    if (hit) extent = Math.min(extent, hit.t);
  }
  for (const pit of floor.hazardCircles ?? []) {
    const hit = segmentCircle(from, raw, pit, pit.radius + pad);
    if (hit !== null) extent = Math.min(extent, hit);
  }
  const to = advance(from, angle, Math.max(0, extent * 790 - 1));
  if (distance(from, to) < 60 || !clearChoirFloor(floor, from, to, width / 2)) return;
  return { x1: from.x, y1: from.y, x2: to.x, y2: to.y, width };
}

export function choirRayDistance(point: Vec, line: ChoirRay) {
  const dx = line.x2 - line.x1, dy = line.y2 - line.y1;
  const u = Math.max(0, Math.min(1, ((point.x - line.x1) * dx + (point.y - line.y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(point.x - line.x1 - dx * u, point.y - line.y1 - dy * u);
}

export function choirNote(floor: Floor, source: Vec, target: Vec, width: number, chord: boolean, side: number) {
  const angle = toward(source, target);
  const exits = [66, 89, 118, 151].flatMap(span => angles.map(a => advance(target, angle + side * Math.PI / 2 + a, span)))
    .filter(point => clearChoirFloor(floor, target, point, 8.98));
  let solo: { rays: ChoirRay[]; escape: Vec } | undefined;
  for (const skew of [0, side * .27, -side * .27, .54, -.54, 1.02, -1.02, 1.5, -1.5, Math.PI]) {
    const keys = chord ? [0, side * .36] : [0];
    const rays = keys.map(offset => ray(floor, source, angle + skew + offset, width)).filter((line): line is ChoirRay => Boolean(line));
    if (!rays.length) continue;
    const escape = exits.find(point => rays.every(line => choirRayDistance(point, line) >= line.width / 2 + 17));
    if (!escape) continue;
    if (!chord || rays.length === 2) return { rays, escape };
    solo ??= { rays, escape };
  }
  return solo;
}
