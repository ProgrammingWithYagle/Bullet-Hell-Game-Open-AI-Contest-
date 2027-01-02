import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

export type FoldFloor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type FoldSeam = { from: Vec; to: Vec; safe: Vec };
export type FoldPath = { angle: number; bank?: Vec; end: Vec };
type PlannedVolleys = { seam?: FoldSeam; paths: FoldPath[]; flank: Vec };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
export const foldRadius = { shot: 5, refuge: 27, survivor: 9 } as const;
const rotations = Array.from({ length: 16 }, (_, n) => n * Math.PI / 8);
const bearing = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
const shifted = (v: Vec, angle: number, length: number) => ({ x: v.x + Math.cos(angle) * length, y: v.y + Math.sin(angle) * length });
const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;
const subtract = (a: Vec, b: Vec) => ({ x: a.x - b.x, y: a.y - b.y });

function fits(point: Vec, b: Rect, padding: number) {
  return point.x >= b.x + padding && point.x <= b.x + b.width - padding &&
    point.y >= b.y + padding && point.y <= b.y + b.height - padding;
}

export function clearFoldFloor(floor: FoldFloor, from: Vec, to: Vec, padding: number) {
  const bounds = floor.bounds ?? world;
  return fits(from, bounds, padding) && fits(to, bounds, padding) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, padding) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + padding) === null);
}

function clip(floor: FoldFloor, from: Vec, angle: number, reach: number) {
  const pad = foldRadius.shot, b = floor.bounds ?? world, raw = shifted(from, angle, reach);
  const { x: dx, y: dy } = subtract(raw, from);
  let edge = Math.min(1,
    dx > 0 ? (b.x + b.width - pad - from.x) / dx : dx < 0 ? (b.x + pad - from.x) / dx : Infinity,
    dy > 0 ? (b.y + b.height - pad - from.y) / dy : dy < 0 ? (b.y + pad - from.y) / dy : Infinity);
  for (const wall of floor.obstacles) {
    const hit = segmentRect(from, raw, wall, pad);
    if (hit) edge = Math.min(edge, hit.t);
  }
  for (const pit of floor.hazardCircles ?? []) {
    const hit = segmentCircle(from, raw, pit, pit.radius + pad);
    if (hit !== null) edge = Math.min(edge, hit);
  }
  return shifted(from, angle, Math.max(0, reach * edge - 1));
}

export function reflectedVelocity(velocity: Vec, seam: Pick<FoldSeam, 'from' | 'to'>): Vec {
  const angle = bearing(seam.from, seam.to) + Math.PI / 2;
  const normal = { x: Math.cos(angle), y: Math.sin(angle) };
  const normalSpeed = 2 * dot(velocity, normal);
  return { x: velocity.x - normalSpeed * normal.x, y: velocity.y - normalSpeed * normal.y };
}

function distanceToPath(origin: Vec, path: FoldPath, point: Vec) {
  const near = (a: Vec, b: Vec) => {
    const d = subtract(b, a), v = subtract(point, a);
    const t = Math.max(0, Math.min(1, dot(d, v) / Math.max(.001, dot(d, d))));
    return Math.hypot(v.x - d.x * t, v.y - d.y * t);
  };
  return path.bank ? Math.min(near(origin, path.bank), near(path.bank, path.end)) : near(origin, path.end);
}

export function foldVolley(floor: FoldFloor, origin: Vec, target: Vec, turn: number, lean: number, count: number): PlannedVolleys | undefined {
  const toward = bearing(origin, target);
  const offsets = [0, .49, -.49, .91, -.91, 1.48, -1.48, Math.PI];
  const fanOffsets = Array.from({ length: count }, (_, n) => (n - (count - 1) / 2) * .135);
  const canReach = (site: Vec) => clearFoldFloor(floor, target, site, foldRadius.survivor - .02);
  const refuge = (paths: FoldPath[], site: Vec, radius: number) =>
    paths.every(path => distanceToPath(origin, path, site) > radius + foldRadius.shot + 11);
  let best: { result: PlannedVolleys; score: number } | undefined;
  const shapes = [
    { offsets, lengths: [190, 141, 100, 244, 309, 386, 455], halfWidth: 102, minimumReturn: 72, depths: [64, 94, 126] },
    { offsets: [...offsets, .25, -.25, .70, -.70, 2.03, -2.03, 2.52, -2.52],
      lengths: [76, 113, 153, 204], halfWidth: 57, minimumReturn: 46, depths: [48, 70, 98, 126] },
  ];
  for (const shape of shapes) {
    const { offsets, lengths, halfWidth, minimumReturn, depths } = shape;
    for (const delta of offsets) for (const length of lengths) {
      const angle = toward + delta, midpoint = shifted(origin, angle, length);
      const normal = angle + lean, tangent = normal + Math.PI / 2;
      const a = shifted(midpoint, tangent, -halfWidth), b = shifted(midpoint, tangent, halfWidth);
      const vec = { x: Math.cos(normal), y: Math.sin(normal) };
      if (!clearFoldFloor(floor, a, b, 7)) continue;
      const plane = dot(subtract(midpoint, origin), vec);
      const banked: FoldPath[] = [];
      for (const spread of fanOffsets) {
        const aim = angle + spread;
        const direction = { x: Math.cos(aim), y: Math.sin(aim) };
        const scalar = dot(direction, vec);
        if (scalar < .25) continue;
        const bank = shifted(origin, aim, plane / scalar);
        if (distance(midpoint, bank) > halfWidth - 7 || !clearFoldFloor(floor, origin, bank, foldRadius.shot)) continue;
        const velocity = reflectedVelocity(direction, { from: a, to: b });
        const end = clip(floor, bank, Math.atan2(velocity.y, velocity.x), 263);
        if (distance(bank, end) >= minimumReturn) banked.push({ angle: aim, bank, end });
      }
      if (banked.length < 3) continue;
      const approaches = depths.flatMap(depth => [0, 43, -43, 82, -82].map(side =>
        shifted(shifted(midpoint, normal, depth), tangent, (turn % 2 ? -1 : 1) * side)));
      const safe = approaches.filter(point => distance(point, target) <= 208 && clearFoldFloor(floor, point, point, foldRadius.refuge + 6) &&
        canReach(point) && refuge(banked, point, foldRadius.refuge))
        .sort((left, right) => distance(left, target) - distance(right, target))[0];
      if (!safe) continue;
      const score = Math.min(...banked.map(path => distanceToPath(origin, path, target))) * 1.5 +
        distance(safe, target) * .25 + Math.abs(delta) * 14 - banked.length * 12;
      if (!best || score < best.score) best = { score, result: { seam: { from: a, to: b, safe }, paths: banked, flank: safe } };
    }
    if (best) return best.result;
  }

  const escapeSites = rotations.flatMap(angle => [55, 84, 120].map(span => shifted(target, angle + turn, span)))
    .filter(canReach);
  for (const lean of [0, .31, -.31, .56, -.56]) {
    const paths = fanOffsets.map(spread => {
      const angle = toward + spread * 1.45 + lean;
      return { angle, end: clip(floor, origin, angle, 502) };
    }).filter(path => distance(origin, path.end) >= 36);
    const flank = escapeSites.find(point => refuge(paths, point, 12));
    if (flank && paths.length) return { paths, flank };
  }
}

export function foldedStride(c: SignatureContext, target: Vec, turn: number, across: boolean) {
  const bounds = c.bounds ?? world, b = bossMovementBounds('folded-man', bounds, c.radius), from = c.boss;
  if (distance(from, target) > 488) {
    const pits = (c.hazardCircles ?? []).map(pit => ({
      x: pit.x - pit.radius, y: pit.y - pit.radius, width: pit.radius * 2, height: pit.radius * 2,
    }));
    const approach = bossHopRoute(from, target, c.radius, bounds, [...c.obstacles, ...pits], 222);
    if (distance(from, approach) >= 32 && fits(approach, b, 1) && clearFoldFloor(c, from, approach, c.radius)) return approach;
  }
  const toward = bearing(from, target), bestOffset = (turn % 2 ? 1 : -1) * (across ? 1.15 : .46);
  for (const length of [132, 102, 70]) for (const turn of [0, .44, -.44, .82, -.82, 1.43, -1.43, 2, -2]) {
    const point = shifted(from, toward + bestOffset + turn, length);
    if (distance(point, target) < 152 || !fits(point, b, 1) || !clearFoldFloor(c, from, point, c.radius)) continue;
    return point;
  }
}
