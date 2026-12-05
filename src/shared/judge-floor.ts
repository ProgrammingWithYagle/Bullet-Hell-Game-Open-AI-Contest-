import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type Crossing = { from: Vec; to: Vec; width: number };
export type VerdictFloor = { line: Vec; normal: Vec; depth: number; span: number; outline: Vec[]; escape: Crossing };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const move = (point: Vec, vector: Vec, span: number) => ({ x: point.x + vector.x * span, y: point.y + vector.y * span });
const directions = (angle: number) => ({ x: Math.cos(angle), y: Math.sin(angle) });
const contains = (p: Vec, b: Rect, padding: number) => p.x >= b.x + padding && p.y >= b.y + padding &&
  p.x <= b.x + b.width - padding && p.y <= b.y + b.height - padding;

export function clearJudgeFloor(floor: Floor, from: Vec, to: Vec, pad: number) {
  const bounds = floor.bounds ?? world;
  return contains(from, bounds, pad) && contains(to, bounds, pad) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, pad) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + pad) === null);
}

export function judgeSide(point: Vec, verdict: Pick<VerdictFloor, 'line' | 'normal'>) {
  return (point.x - verdict.line.x) * verdict.normal.x + (point.y - verdict.line.y) * verdict.normal.y;
}

function intersection(a: Vec, b: Vec, sideA: number, sideB: number) {
  const u = sideA / (sideA - sideB);
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

function clip(points: Vec[], signed: (point: Vec) => number) {
  const outline: Vec[] = [];
  for (const [index, a] of points.entries()) {
    const b = points[(index + 1) % points.length], ai = signed(a), bi = signed(b);
    if (ai >= 0) outline.push(a);
    if ((ai > 0 && bi < 0) || (ai < 0 && bi > 0)) outline.push(intersection(a, b, ai, bi));
  }
  return outline;
}

function patch(bounds: Rect, line: Vec, normal: Vec, depth: number, span: number) {
  const tangent = { x: -normal.y, y: normal.x }, left = move(line, tangent, -span), right = move(line, tangent, span);
  let outline = [left, right, move(right, normal, depth), move(left, normal, depth)];
  for (const edge of [(p: Vec) => p.x - bounds.x, (p: Vec) => bounds.x + bounds.width - p.x,
    (p: Vec) => p.y - bounds.y, (p: Vec) => bounds.y + bounds.height - p.y]) outline = clip(outline, edge);
  return outline;
}

export const judgePatch = { depth: 176, span: 238 } as const;

export function judgeVerdict(floor: Floor, target: Vec, angle: number): VerdictFloor | undefined {
  const bounds = floor.bounds ?? world;
  const width = 44;
  for (const turn of [0, .28, -.28, .55, -.55, .92, -.92, 1.40, -1.40, 2.14, -2.14, Math.PI]) {
    const normal = directions(angle + turn), tangent = { x: -normal.y, y: normal.x };
    for (const offset of [0, 37, -37, 68, -68, 100, -100]) for (const side of [53, 38, 66]) {
      const from = move(target, tangent, offset), to = move(from, normal, -(side + 58));
      const line = move(from, normal, -side), plan = { line, normal };
      if (!clearJudgeFloor(floor, target, from, 8.95) || !clearJudgeFloor(floor, from, to, width / 2) ||
          judgeSide(target, plan) < 22 || distance(target, to) > 194) continue;
      const outline = patch(bounds, line, normal, judgePatch.depth, judgePatch.span);
      if (outline.length >= 3) return { ...plan, ...judgePatch, outline, escape: { from, to, width } };
    }
  }
}

export function judgeStrikeContact(from: Vec, to: Vec, verdict: VerdictFloor) {
  const local = (p: Vec) => ({ x: judgeSide(p, verdict),
    y: -(p.x - verdict.line.x) * verdict.normal.y + (p.y - verdict.line.y) * verdict.normal.x });
  return segmentRect(local(from), local(to), { x: 0, y: -verdict.span, width: verdict.depth, height: verdict.span * 2 }, 9) !== null;
}

export function crossedVerdict(from: Vec, to: Vec, verdict: VerdictFloor) {
  const ai = judgeSide(from, verdict), bi = judgeSide(to, verdict);
  if (ai < 0 || bi >= 0) return false;
  const spot = intersection(from, to, ai, bi);
  return distance(spot, verdict.line) + 9 <= verdict.escape.width / 2;
}

export function judgeStride(c: SignatureContext, target: Vec, turn: number, angular: boolean) {
  const bounds = c.bounds ?? world, limits = bossMovementBounds('vesper-judge', bounds, c.radius), from = c.boss;
  const legal = (point: Vec) => contains(point, limits, 1) && distance(point, target) > 150 && clearJudgeFloor(c, from, point, c.radius);
  if (distance(from, target) > 470) {
    const pits = (c.hazardCircles ?? []).map(pit => ({ x: pit.x - pit.radius, y: pit.y - pit.radius,
      width: pit.radius * 2, height: pit.radius * 2 }));
    const direct = bossHopRoute(from, target, c.radius, bounds, [...c.obstacles, ...pits], 187);
    if (distance(from, direct) > 17 && legal(direct)) return direct;
  }
  const facing = Math.atan2(target.y - from.y, target.x - from.x), preferred = (turn % 2 ? -1 : 1) * (angular ? 1.20 : .52);
  for (const span of [127, 98, 62]) for (const angle of [0, .39, -.39, .81, -.81, 1.52, -1.52, 2.28, -2.28]) {
    const next = move(from, directions(facing + preferred + angle), span);
    if (legal(next)) return next;
  }
}
