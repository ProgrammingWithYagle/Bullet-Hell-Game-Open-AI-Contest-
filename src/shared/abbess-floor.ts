import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

export type AbbessFloor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type RefugeRoute = { from: Vec; to: Vec; radius: number; role: 'mercy' | 'vigil' };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const angles = Array.from({ length: 24 }, (_, n) => n * Math.PI / 12);
const shift = (point: Vec, angle: number, span: number) => ({ x: point.x + Math.cos(angle) * span, y: point.y + Math.sin(angle) * span });
export const refugeRadii = { mercy: 52, vigil: 43 } as const;

function inside(point: Vec, bounds: Rect, pad: number) {
  return point.x >= bounds.x + pad && point.x <= bounds.x + bounds.width - pad &&
    point.y >= bounds.y + pad && point.y <= bounds.y + bounds.height - pad;
}

export function clearAbbessFloor(floor: AbbessFloor, from: Vec, to: Vec, pad: number) {
  const bounds = floor.bounds ?? world;
  return inside(from, bounds, pad) && inside(to, bounds, pad) &&
    floor.obstacles.every(wall => segmentRect(from, to, wall, pad) === null) &&
    (floor.hazardCircles ?? []).every(pit => segmentCircle(from, to, pit, pit.radius + pad) === null);
}

export function abbessStride(c: SignatureContext, target: Vec, cycle: number, reverse: boolean) {
  const bounds = c.bounds ?? world, limits = bossMovementBounds('red-abbess', bounds, c.radius), from = c.boss;
  const clear = (to: Vec) => inside(to, limits, 1) && distance(to, target) >= 155 && clearAbbessFloor(c, from, to, c.radius);
  if (distance(from, target) > 387) {
    const pools = (c.hazardCircles ?? []).map(pit => ({ x: pit.x - pit.radius, y: pit.y - pit.radius,
      width: pit.radius * 2, height: pit.radius * 2 }));
    const direct = bossHopRoute(from, target, c.radius, bounds, [...c.obstacles, ...pools], 192);
    if (distance(from, direct) > 18 && clear(direct)) return direct;
  }
  const towards = Math.atan2(target.y - from.y, target.x - from.x), offset = cycle % 2 ? -1 : 1;
  for (const span of [112, 83, 57]) for (const lean of [0, .38, -.38, .74, -.74, 1.26, -1.26, 2.32]) {
    const next = shift(from, towards + offset * (reverse ? 1.29 : .65) + lean, span);
    if (clear(next)) return next;
  }
}

export function abbessRefuges(floor: AbbessFloor, boss: Vec, target: Vec, cycle: number, swift: boolean) {
  const result: RefugeRoute[] = [], toward = Math.atan2(target.y - boss.y, target.x - boss.x);
  const sign = cycle % 2 ? -1 : 1;
  for (const role of ['mercy', 'vigil'] as const) {
    const radius = refugeRadii[role];
    let next: RefugeRoute | undefined;
    const side = toward + sign * (role === 'mercy' ? Math.PI / 2 : -Math.PI / 2);
    for (const range of (role === 'mercy' ? [62, 94, 131, 174, 0] : [104, 146, 183, 209, 68])) {
      if (next) break;
      for (const angle of angles) {
        const to = shift(target, side + angle, range);
        if (distance(to, boss) < 106 || !clearAbbessFloor(floor, to, to, radius + 1) ||
            !clearAbbessFloor(floor, target, to, 8.98) ||
            result.some(site => distance(to, site.to) < radius + site.radius + 8)) continue;
        const from = [shift(to, side + Math.PI, swift ? 86 : 64), shift(to, side + Math.PI / 2, 58),
          shift(to, side - Math.PI / 2, 58), shift(to, side, 62)]
          .find(site => distance(site, boss) > 102 && clearAbbessFloor(floor, site, to, radius + 1) &&
            clearAbbessFloor(floor, target, site, 8.98) &&
            result.every(prior => segmentCircle({ x: site.x - prior.from.x, y: site.y - prior.from.y },
              { x: to.x - prior.to.x, y: to.y - prior.to.y }, { x: 0, y: 0 }, radius + prior.radius + 8) === null));
        if (role === 'vigil' && !from) continue;
        next = { from: from ?? to, to, radius, role };
        break;
      }
    }
    if (next) result.push(next);
  }
  return result;
}

export type AbbessRing = Vec & { at: number; fullAt: number; start: number; end: number; width: number };
export const ringRadius = (ring: AbbessRing, now: number) => ring.start + (ring.end - ring.start) *
  Math.max(0, Math.min(1, (now - ring.at) / (ring.fullAt - ring.at)));

// The same terrain test clips the floor guide and admits damage at the body.
export function abbessArcIsClear(floor: AbbessFloor, center: Vec, rim: Vec, pad: number) {
  return clearAbbessFloor(floor, center, rim, pad);
}

export function abbessRingContact(floor: AbbessFloor, ring: AbbessRing, from: Vec, to: Vec, now: number, protectedAt: (position: Vec, time: number) => boolean) {
  const old = ringRadius(ring, now - 1), next = ringRadius(ring, now);
  if (Math.min(distance(from, ring), distance(to, ring)) - distance(from, to) > Math.max(old, next) + ring.width / 2 + 11 ||
      Math.max(distance(from, ring), distance(to, ring)) < Math.min(old, next) - ring.width / 2 - 11) return false;
  const steps = Math.max(1, Math.ceil((distance(from, to) + Math.abs(next - old)) / 2));
  for (let i = 0; i <= steps; i++) {
    const part = i / steps, person = { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
    const radius = old + (next - old) * part, length = distance(person, ring);
    if (!length || Math.abs(length - radius) > ring.width / 2 + 10) continue;
    const rim = { x: ring.x + (person.x - ring.x) * radius / length, y: ring.y + (person.y - ring.y) * radius / length };
    if (abbessArcIsClear(floor, ring, rim, ring.width / 2) && clearAbbessFloor(floor, rim, person, 0) &&
        !protectedAt(person, Math.max(ring.at, now - 1 + part))) return true;
  }
  return false;
}
