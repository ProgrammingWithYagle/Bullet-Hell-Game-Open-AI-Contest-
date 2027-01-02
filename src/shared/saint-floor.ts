import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { distance, segmentCircle, segmentRect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export const saintSize = { shelter: 100, draw: 144, sheet: 24, gap: Math.PI * 0.46 };
const turn = Math.PI * 2;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
export function offset(p: Vec, face: number, amount: number) {
  return { x: p.x + Math.cos(face) * amount, y: p.y + Math.sin(face) * amount };
}
export function bearing(p: Vec, q: Vec) {
  return Math.atan2(q.y - p.y, q.x - p.x);
}
const delta = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function path(c: Floor, a: Vec, b: Vec) {
  return (
    clearCaliperFloor(c, a, b, 8.98) &&
    !c.hazardCircles?.some((h) => segmentCircle(a, b, h, h.radius + 9) !== null)
  );
}
function clear(c: Floor, p: Vec, r: number) {
  return clearCaliperFloor(c, p, p, r + 1);
}
export type Pulley = Vec & { tip: Vec; radius: number };
export type Chapel = { body: Vec; pumps: Pulley[]; gap: number };

// A ring has a real shot aimed into each pump. Choose the airway between
// clear shots, with room for its later changes of angle. The whole shaft
// of the mask, both complete pads and a side step have to fit at once.
export function saintStation(c: SignatureContext, eye: Vec): Chapel {
  const f = c.bounds ?? world,
    box = bossMovementBounds('last-breath-saint', f, c.radius);
  const inside = (p: Vec) =>
    p.x >= box.x + 1 &&
    p.y >= box.y + 1 &&
    p.x <= box.x + box.width - 1 &&
    p.y <= box.y + box.height - 1;
  const approaches = [c.boss];
  for (const r of [386, 475, 310, 565])
    for (let n = 0; n < 24; n++) approaches.push(offset(eye, (n * turn) / 24, r));
  for (let y = box.y + 7; y <= box.y + box.height - 1; y += 85)
    for (let x = box.x + 7; x <= box.x + box.width - 1; x += 85) approaches.push({ x, y });
  const candidates = approaches
    .filter((p) => inside(p) && clear(c, p, c.radius) &&
      !c.hazardCircles?.some(pit => distance(pit, p) < pit.radius + 153))
    .map((p) => ({
      body: { x: p.x, y: p.y },
      base:
        Math.abs(425 - distance(eye, p)) * 0.55 +
        distance(c.boss, p) * 0.04 +
        Math.max(0, 300 - distance(eye, p)) * 4 +
        (path(c, eye, p) ? 0 : 140) +
        (clear(c, p, 151) ? 0 : clear(c, p, 114) ? 38 : 75),
    }))
    .sort((a, b) => a.base - b.base);
  let best: Chapel | undefined,
    score = Infinity;
  for (const radius of [saintSize.shelter, 88, 72, 56]) {
    for (const { body, base } of candidates) {
      const sizeCost = (saintSize.shelter - radius) * 2;
      if (base + sizeCost >= score) break;
      const direction = bearing(body, eye);
      const pumps: { pump: Pulley; angle: number; cost: number }[] = [];
      // A returning wave turns after 288 pixels. Even a strip pointing
      // away from the mask must catch the bead on its central spool.
      for (const range of [270, 246, 226, 288])
        for (let n = 0; n < 24; n++) {
          const angle = direction + (n * turn) / 24,
            point = offset(body, angle, range);
          const travel = distance(point, eye);
          const floorCost = Math.abs(270 - range) * 0.5 + travel * 0.26;
          if (base + floorCost * 0.24 >= score) continue;
          if (!clear(c, point, radius) || c.obstacles.some((w) => segmentRect(body, point, w, 6)))
            continue;
          // A player approaching from spawn often turns for the pennant
          // as soon as their feet cross the rim. Leave room for that
          // diagonal and the rounding error of eight-way movement.
          const rim = offset(point, bearing(point, eye), Math.min(radius - 9, travel));
          let tip: Vec | undefined;
          for (const a of [1, -1, 1.24, -1.24, 0.72, -0.72, 1.5, -1.5, 0.34, -0.34, 0, 2]) {
            const q = offset(point, angle + (a * Math.PI) / 2, saintSize.draw + 18);
            if (distance(q, body) < 146 || !path(c, point, q)) continue;
            if (c.hazardCircles?.length && (!clearCaliperFloor(c, rim, q, 24) ||
                !clearCaliperFloor(c, point, q, 24))) continue;
            // The pennant indicates where to stretch the sail. Leave a clear
            // shot from there, including the space used by a sideways step.
            if (c.obstacles.some((w) => segmentRect(body, q, w, 20))) continue;
            tip = q;
            break;
          }
          if (!tip) continue;
          const cost = floorCost + (path(c, eye, point) ? 0 : 240);
          pumps.push({ pump: { ...point, tip, radius }, angle, cost });
        }
      pumps.sort((a, b) => a.cost - b.cost);
      for (const a of pumps) {
        if (a.cost + base >= score) break;
        const approach = Math.max(0, distance(a.pump, eye) - 275) * 1.4;
        for (const z of pumps) {
          if (z === a || distance(a.pump, z.pump) < radius * 2 + 36 || delta(a.angle, z.angle) < 0.83)
            continue;
          const quality = base + a.cost + z.cost * 0.24 + approach + sizeCost;
          if (quality >= score) break;
          for (let i = 0; i < 32; i++) {
            const gap = direction + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * turn) / 32;
            if (Math.min(delta(gap, a.angle), delta(gap, z.angle)) < saintSize.gap / 2 + 0.42)
              continue;
            const exit = offset(body, gap, 164);
            if (!path(c, body, exit)) continue;
            const value = quality + delta(direction, gap) * 28;
            if (value < score) {
              score = value;
              best = { body, pumps: [a.pump, z.pump], gap };
            }
            break;
          }
        }
      }
    }
    if (best && distance(best.pumps[0], eye) < 350 && path(c, eye, best.pumps[0])) return best;
  }
  if (best) return best;
  // Unusually small custom fixtures may lack space for two complete pads.
  // Do not invent protection on blocked floor.
  const body = candidates[0]?.body ?? { x: c.boss.x, y: c.boss.y };
  return { body, pumps: [], gap: bearing(body, eye) };
}

// Intersect a shot with a capsule. While in flight both endpoints move
// by the same displacement. Subtract it before solving in the sail frame.
export function sailContact(a: Vec, b: Vec, start: Vec, end: Vec, radius: number) {
  const len = distance(start, end);
  if (len < 0.001) return segmentCircle(a, b, start, radius);
  const dx = (end.x - start.x) / len,
    dy = (end.y - start.y) / len;
  const map = (p: Vec) => ({
    x: (p.x - start.x) * dx + (p.y - start.y) * dy,
    y: (p.y - start.y) * dx - (p.x - start.x) * dy,
  });
  const line = segmentRect(map(a), map(b), { x: 0, y: -radius, width: len, height: radius * 2 });
  return Math.min(
    line?.t ?? Infinity,
    segmentCircle(a, b, start, radius) ?? Infinity,
    segmentCircle(a, b, end, radius) ?? Infinity,
  );
}
