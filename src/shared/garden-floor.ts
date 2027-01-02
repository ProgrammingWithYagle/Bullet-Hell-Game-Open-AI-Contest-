import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

export type GardenLane = { x1: number; y1: number; x2: number; y2: number; width: number; escape: Vec };
type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export const gardenerBody = 9;
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const turns = [0, .53, -.53, 1.05, -1.05, 1.57, -1.57, 2.1, -2.1, Math.PI];
const move = (origin: Vec, heading: number, length: number) =>
  ({ x: origin.x + Math.cos(heading) * length, y: origin.y + Math.sin(heading) * length });

function bounded(p: Vec, bounds: Rect, pad: number) {
  return p.x >= bounds.x + pad && p.x <= bounds.x + bounds.width - pad &&
    p.y >= bounds.y + pad && p.y <= bounds.y + bounds.height - pad;
}

export function clearGardenFloor(floor: Floor, a: Vec, b: Vec, radius: number) {
  const bounds = floor.bounds ?? world;
  return bounded(a, bounds, radius) && bounded(b, bounds, radius) &&
    floor.obstacles.every(wall => segmentRect(a, b, wall, radius) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(a, b, pit, pit.radius + radius) === null);
}

function form(floor: Floor, from: Vec, to: Vec, target: Vec, width: number): GardenLane | undefined {
  const pad = width / 2 + gardenerBody;
  if (!clearGardenFloor(floor, from, to, pad)) return;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const projection = (target.x - from.x) * Math.cos(angle) + (target.y - from.y) * Math.sin(angle);
  const length = distance(from, to);
  if (projection < 14 || projection > length - 12) return;
  const center = move(from, angle, projection);
  if (distance(center, target) > width / 2 + 8) return;
  for (const side of [-1, 1]) {
    const escape = move(center, angle + side * Math.PI / 2, pad + 23);
    if (distance(escape, target) <= 108 && clearGardenFloor(floor, target, escape, gardenerBody - .02))
      return { x1: from.x, y1: from.y, x2: to.x, y2: to.y, width, escape };
  }
}

export function gardenPlant(floor: Floor, target: Vec, heading: number, occupied: readonly Vec[]) {
  for (const width of [36, 28, 20]) for (const offset of turns) {
    const angle = heading + offset;
    for (const shift of [0, width / 2 + 4, -width / 2 - 4]) {
      const middle = move(target, angle + Math.PI / 2, shift);
      for (const length of [165, 123, 90]) {
        const from = move(middle, angle + Math.PI, Math.min(52, length * .43));
        const to = move(middle, angle, length);
        if (occupied.some(other => distance(other, to) < 74) || !clearGardenFloor(floor, to, to, 25) ||
            !clearGardenFloor(floor, target, to, 4)) continue;
        const lane = form(floor, from, to, target, width);
        if (lane) return lane;
      }
    }
  }
}

export function gardenBranch(floor: Floor, root: Vec, base: GardenLane, target: Vec, reverse: boolean) {
  const inward = Math.atan2(base.y1 - root.y, base.x1 - root.x);
  for (const angleOffset of (reverse ? [-.75, .75, -1.26, 1.26] : [.75, -.75, 1.26, -1.26])) {
    const angle = inward + angleOffset;
    for (const length of [211, 151, 96]) {
      const end = move(root, angle, length);
      const sample = { x: (root.x + end.x) / 2, y: (root.y + end.y) / 2 };
      const first = form(floor, root, end, sample, 30);
      if (first && distance(first.escape, target) < 540) return first;
    }
  }
}

export function gardenPod(floor: Floor, target: Vec, previous: readonly GardenLane[]) {
  const positions = [target, ...turns.map(angle => move(target, angle, 28))];
  for (const radius of [58, 44, 30]) for (const center of positions) {
    if (!clearGardenFloor(floor, center, center, radius + .5) ||
        previous.some(lane => serviceBeamContact(center, center, lane, radius + gardenerBody + 2))) continue;
    for (const heading of turns) {
      const escape = move(center, heading, radius + gardenerBody + 21);
      if (distance(target, escape) < 117 && clearGardenFloor(floor, target, escape, gardenerBody - .02))
        return { x: center.x, y: center.y, radius, escape };
    }
  }
}

export function gardenStride(c: SignatureContext, target: Vec, turn: number) {
  const inner = bossMovementBounds('plague-gardener', c.bounds ?? world, c.radius);
  const towards = Math.atan2(target.y - c.boss.y, target.x - c.boss.x);
  const bearing = towards + (turn % 2 ? .82 : -.82);
  for (const length of [162, 116, 74]) for (const offset of turns) {
    const end = move(c.boss, bearing + offset, length);
    if (bounded(end, inner, 1) && distance(end, target) >= 120 && clearGardenFloor(c, c.boss, end, c.radius)) return end;
  }
}
