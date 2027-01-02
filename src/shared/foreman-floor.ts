import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type VentSite = Vec & { radius: number };
export type ForemanFloor = { sites: VentSite[]; valve: VentSite; cold: number };
const fallback: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const polar = (p: Vec, angle: number, span: number): Vec => ({ x: p.x + Math.cos(angle) * span, y: p.y + Math.sin(angle) * span });
const angleTo = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
const inside = (p: Vec, b: Rect, margin = 0) => p.x >= b.x + margin && p.y >= b.y + margin &&
  p.x <= b.x + b.width - margin && p.y <= b.y + b.height - margin;

export const foremanFloor = { ventRadii: [98, 85, 72, 60], valveRadius: 31, bodyPad: 9, maxColdEntryDistance: 218 } as const;
export function clearForemanFloor(floor: Floor, from: Vec, to: Vec, margin: number) {
  const bounds = floor.bounds ?? fallback;
  return inside(from, bounds, margin) && inside(to, bounds, margin) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, margin) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + margin) === null);
}

export function foremanWalk(c: SignatureContext, target: Vec, cycle: number) {
  const limits = bossMovementBounds('cinder-foreman', c.bounds ?? fallback, c.radius);
  const legal = (next: Vec) => inside(next, limits, 1) && distance(next, target) > 138 && clearForemanFloor(c, c.boss, next, c.radius);
  if (distance(c.boss, target) > 403) {
    const pits = (c.hazardCircles ?? []).map(p => ({ x: p.x - p.radius, y: p.y - p.radius, width: p.radius * 2, height: p.radius * 2 }));
    const before = c.boss, candidate = bossHopRoute(before, target, c.radius, c.bounds ?? fallback, [...c.obstacles, ...pits], 151);
    if (distance(before, candidate) > 29 && legal(candidate)) return candidate;
  }
  const toward = angleTo(c.boss, target), side = cycle % 2 ? -1 : 1;
  for (const span of [133, 115, 81, 51]) for (const bend of [.60, .14, 1.17, -.64, 1.85, -1.33, 2.56, -2.56]) {
    const next = polar(c.boss, toward + bend * side, span);
    if (legal(next)) return next;
  }
}

export function foremanLineup(floor: Floor, boss: Vec, target: Vec, cycle: number): ForemanFloor | undefined {
  const toward = angleTo(target, boss), side = cycle % 2 ? 1 : -1, radius = foremanFloor.valveRadius;
  const valveOptions: Vec[] = [];
  for (const span of [155, 196, 122, 224, 94]) for (const bend of [1.02, -1.02, 1.63, -1.63, .62, -.62, 2.29, -2.29, 0, Math.PI]) {
    const center = polar(target, toward + bend * side, span);
    if (clearForemanFloor(floor, center, center, radius) && clearForemanFloor(floor, target, center, foremanFloor.bodyPad))
      valveOptions.push(center);
  }
  const options: Vec[] = [{ x: target.x, y: target.y }];
  for (const span of [68, 104, 142, 173, 214, 254, 308, 372, 451]) for (let n = 0; n < 12; n++)
    options.push(polar(target, toward + n * Math.PI / 6 * side, span));
  for (const size of foremanFloor.ventRadii) {
    const candidates = options.filter(p => clearForemanFloor(floor, p, p, size));
    for (const valve of valveOptions.slice(0, 12)) {
      const away = candidates.filter(p => distance(p, valve) >= size + radius + 15);
      const first = away.find(p => distance(p, target) <= 226);
      if (!first) continue;
      const possible = away.filter(p => distance(p, first) >= size * 2 + 15);
      for (const second of possible) {
        const third = possible.find(p => distance(p, second) >= size * 2 + 15);
        if (!third) continue;
        const chosen = [first, second, third];
        const choices = [1, 2].filter(index => distance(target, chosen[index]) - size + foremanFloor.bodyPad <= foremanFloor.maxColdEntryDistance &&
          clearForemanFloor(floor, target, chosen[index], foremanFloor.bodyPad));
        if (choices.length) return { sites: chosen.map(p => ({ ...p, radius: size })), valve: { ...valve, radius },
          cold: choices[(cycle - 1) % choices.length] };
      }
    }
  }
}
