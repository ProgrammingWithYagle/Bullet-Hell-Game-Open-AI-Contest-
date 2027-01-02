import { bossMovementBounds } from './boss-body-bounds.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { regentApproach } from './regent-floor.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
type Room = Floor & Pick<SignatureContext, 'radius' | 'boss'>;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
export type ConductorStage = {
  center: Vec;
  axis: 'x' | 'y';
  side: number;
  span: number;
  end?: boolean;
};
export const keyWidth = 76;
export const stampRadius = 23;
const shift = (p: Vec, axis: 'x' | 'y', across: number, along: number): Vec =>
  axis === 'x' ? { x: p.x + across, y: p.y + along } : { x: p.x + along, y: p.y + across };
export function keyPoint(s: ConductorStage, lane: number, offset = 0) {
  return shift(s.center, s.axis, (lane - 1.5) * keyWidth, s.side * offset);
}
export function keyBox(s: ConductorStage, lane: number): Rect {
  const p = keyPoint(s, lane),
    width = s.axis === 'x' ? keyWidth : s.span * 2,
    height = s.axis === 'x' ? s.span * 2 : keyWidth;
  return { x: p.x - width / 2, y: p.y - height / 2, width, height };
}
export function podium(s: ConductorStage, radius: number, sign: number) {
  if (s.end) return shift(s.center, s.axis, s.side * (keyWidth * 2 + radius + 12 + (sign + 1) * 68), 0);
  return shift(s.center, s.axis, sign * 68, s.side * (s.span + radius + 12));
}
function dry(f: Floor, b: Rect, center: Vec, rx: number, ry: number) {
  const { x, y } = center;
  if (x - rx <= b.x || x + rx >= b.x + b.width || y - ry <= b.y || y + ry >= b.y + b.height) return false;
  for (const r of f.obstacles)
    if (x + rx >= r.x && x - rx <= r.x + r.width && y + ry >= r.y && y - ry <= r.y + r.height) return false;
  for (const h of f.hazardCircles ?? []) {
    const dx = Math.max(0, Math.abs(h.x - x) - rx),
      dy = Math.max(0, Math.abs(h.y - y) - ry);
    if (dx * dx + dy * dy <= (h.radius + 1) ** 2) return false;
  }
  return true;
}

const cache = new WeakMap<Rect[], { key: string; rooms: ConductorStage[] }>();
export function prepareConductorFloor(c: Room) {
  const b = c.bounds ?? world,
    r = c.radius;
  const key = JSON.stringify([b, c.obstacles, c.hazardCircles, r]),
    prior = cache.get(c.obstacles);
  if (prior?.key === key) return prior.rooms;
  const bounds = bossMovementBounds('zero-hour-conductor', b, r);
  const fit = (p: Vec) =>
    p.x >= bounds.x + 1 &&
    p.x <= bounds.x + bounds.width - 1 &&
    p.y >= bounds.y + 1 &&
    p.y <= bounds.y + bounds.height - 1;
  const rooms: ConductorStage[] = [];
  const ticks = (start: number, size: number, pad: number) => {
    const length = size - 2 * pad - 6;
    if (length <= 0) return [];
    const n = Math.ceil(length / 16);
    return Array.from({ length: n + 1 }, (_, i) => start + pad + 3 + (i * length) / n);
  };
  for (const axis of ['x', 'y'] as const) {
    const rx = axis === 'x' ? keyWidth * 2 + 3 : 56,
      ry = axis === 'y' ? keyWidth * 2 + 3 : 56;
    for (const x of ticks(b.x, b.width, rx))
      for (const y of ticks(b.y, b.height, ry)) {
        const center = { x, y };
        if (!dry(c, b, center, rx, ry)) continue;
        for (const side of [-1, 1]) {
          // A narrow room can fit the podium at the end of the row instead.
          const tail = { center, axis, side, span: 52, end: true };
          const near = podium(tail, r, -1),
            far = podium(tail, r, 1);
          if (
            fit(near) &&
            fit(far) &&
            clearCaliperFloor(c, near, far, r + 1.1) &&
            dry(
              c,
              b,
              shift(center, axis, side * (keyWidth * 2 + 6), 0),
              axis === 'x' ? 6 : 30,
              axis === 'x' ? 30 : 6,
            )
          ) {
            for (const span of [112, 84, 64, 52])
              if (dry(c, b, center, axis === 'x' ? rx : span + 3, axis === 'x' ? span + 3 : ry)) {
                rooms.push({ ...tail, span });
                break;
              }
          }
          for (const span of [142, 112, 84, 64, 52]) {
            const stage = { center, axis, side, span },
              a = podium(stage, r, 1),
              z = podium(stage, r, -1);
            if (!fit(a) || !fit(z)) continue;
            if (!dry(c, b, center, axis === 'x' ? rx : span + 3, axis === 'x' ? span + 3 : ry)) continue;
            if (!clearCaliperFloor(c, a, z, r + 1.1)) continue;
            // Reserve the lip between the dance floor and the podium, too.
            if (
              !dry(
                c,
                b,
                shift(center, axis, 0, side * (span + 6)),
                axis === 'x' ? rx : 6,
                axis === 'y' ? ry : 6,
              )
            )
              continue;
            rooms.push(stage);
            break;
          }
        }
      }
  }
  cache.set(c.obstacles, { key, rooms });
  return rooms;
}

export function conductorStage(c: Room, p: Vec, turn: number, first: number, rise: number) {
  if (!clearCaliperFloor(c, p, p, 9)) return;
  const maxWalk = 662,
    tryAxis = turn % 2 ? 'x' : 'y';
  let best = Infinity;
  let choice:
    { stage: ConductorStage; flip: boolean; arrival: Vec; finish: Vec; approach: number } | undefined;
  const allowed = prepareConductorFloor(c);
  const detours: {
    s: ConductorStage;
    flip: boolean;
    foot: Vec;
    penalty: number;
    estimate: number;
    arrival: Vec;
    finish: Vec;
  }[] = [];
  for (const s of allowed) {
    if (Math.abs(p.x - s.center.x) > maxWalk + 120 || Math.abs(p.y - s.center.y) > maxWalk + 120) continue;
    const penalty =
      (s.end ? 33 : 0) +
      (142 - s.span) * 0.74 +
      (s.axis === tryAxis ? 0 : 56) +
      (s.side === (turn & 2 ? 1 : -1) ? 0 : 22);
    if (penalty >= best) continue;
    for (const flip of [false, true]) {
      const foot = keyPoint(s, flip ? 3 - first : first, rise);
      if (distance(foot, p) > Math.min(maxWalk, best - penalty)) continue;
      const left = podium(s, c.radius, -1),
        right = podium(s, c.radius, 1);
      const arrival = distance(c.boss, left) > distance(c.boss, right) ? left : right;
      if (distance(c.boss, arrival) < 65) continue;
      const length = distance(foot, p),
        finish = arrival === left ? right : left;
      if (!clearCaliperFloor(c, p, foot, 9)) {
        if (length + 24 + penalty < best)
          detours.push({ s, flip, foot, penalty, estimate: penalty + 24 + length, arrival, finish });
        continue;
      }
      best = length + penalty;
      choice = { stage: { ...s, center: { ...s.center } }, flip, arrival, finish, approach: length };
    }
  }
  if (detours.length && (!choice || choice.approach > 150)) {
    let examined = 0;
    for (const d of detours.sort((a, b) => a.estimate - b.estimate)) {
      if (d.estimate >= best || (++examined > 20 && choice)) break;
      const route = regentApproach(c, p, d.foot, Math.min(maxWalk, best - d.penalty - 24));
      if (
        !route?.via ||
        !clearCaliperFloor(c, p, route.via, 9) ||
        !clearCaliperFloor(c, route.via, d.foot, 9)
      )
        continue;
      const score = route.length + 24 + d.penalty;
      if (score >= best) continue;
      best = score;
      choice = {
        stage: { ...d.s, center: { ...d.s.center } },
        flip: d.flip,
        arrival: d.arrival,
        finish: d.finish,
        approach: route.length,
      };
    }
  }
  return choice;
}
