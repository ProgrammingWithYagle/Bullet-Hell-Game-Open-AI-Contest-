import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { clamp, distance, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';
import catalog from '../../content/catalog.json' with { type: 'json' };

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
type Circle = Vec & { radius: number };
type Strip = { from: Vec; to: Vec; width: number };
export type TaxerFloorPlan = Strip & { decoys: [Circle, Circle]; refuge: Circle; exit: Vec };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const angles = [0, .39, -.39, .79, -.79, 1.18, -1.18, Math.PI / 2, 1.96, -1.96, 2.36, -2.36, 2.75, -2.75, Math.PI];
export const taxerPlayerRadius = catalog.rules.playerRadius;

export const taxerPoint = ({ x, y }: Vec): Vec => ({ x, y });
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const along = (from: Vec, angle: number, length: number): Vec => ({
  x: from.x + Math.cos(angle) * length, y: from.y + Math.sin(angle) * length,
});
const between = (a: Vec, b: Vec, progress: number): Vec => ({
  x: a.x + (b.x - a.x) * progress, y: a.y + (b.y - a.y) * progress,
});

export function taxerStripContact(previous: Vec, current: Vec, strip: Strip, radius = taxerPlayerRadius) {
  return serviceBeamContact(previous, current, {
    x1: strip.from.x, y1: strip.from.y, x2: strip.to.x, y2: strip.to.y, width: strip.width,
  }, radius);
}

export function taxerBodyFloor(c: SignatureContext, from: Vec, to: Vec) {
  const b = bossMovementBounds('memory-taxer', c.bounds ?? world, c.radius);
  return [from, to].every(p => p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y && p.y <= b.y + b.height) &&
    clearCaliperFloor({ ...c, obstacles: c.bodyObstacles ?? c.obstacles }, from, to, c.radius + .1);
}

export function taxerDeployment(c: SignatureContext, target: Vec) {
  if (taxerBodyFloor(c, c.boss, c.boss)) return;
  const heading = bearing(target, c.boss);
  for (const reach of [245, 188, 302, 128, 385]) for (const turn of angles) {
    const p = along(target, heading + turn, reach);
    if (taxerBodyFloor(c, p, p) && clearCaliperFloor(c, target, p, 3)) return p;
  }
}

export function taxerWalk(c: SignatureContext, target: Vec, direction: number) {
  const origin = taxerPoint(c.boss), heading = bearing(origin, target);
  const separation = distance(origin, target);
  if (separation > 265 || !clearCaliperFloor(c, origin, target, 3)) {
    const pits = (c.hazardCircles ?? []).map(pit => ({
      x: pit.x - pit.radius, y: pit.y - pit.radius, width: pit.radius * 2, height: pit.radius * 2,
    }));
    const reach = clamp(separation - 154, 70, 232);
    const p = bossHopRoute(origin, target, c.radius, c.bounds ?? world,
      [...(c.bodyObstacles ?? c.obstacles), ...pits], reach);
    if (distance(origin, p) >= 24 && taxerBodyFloor(c, origin, p)) return p;
  }
  for (const reach of [122, 88, 52]) for (const turn of angles) {
    const p = along(origin, heading + direction * 1.3 + turn, reach);
    if (distance(p, target) >= 112 && taxerBodyFloor(c, origin, p)) return p;
  }
}

export function taxerPrintFloor(floor: Floor, target: Vec, heading: number, depth: number, side: number): TaxerFloorPlan | undefined {
  const origin = taxerPoint(target);
  const playerPad = taxerPlayerRadius - .03;
  const centers = [origin, ...angles.map(turn => along(origin, heading + turn, 17))];
  const firstWidth = 38 + depth * 4;
  const reach = 118 + depth * 14;
  for (const width of [firstWidth, 32, 24]) for (const center of centers) for (const turn of angles) {
    const angle = heading + turn;
    if (!clearCaliperFloor(floor, center, center, width / 2 + .2)) continue;
    const from = caliperRayEnd(floor, center, angle + Math.PI, reach, width / 2 + .2);
    const to = caliperRayEnd(floor, center, angle, reach * 1.1, width / 2 + .2);
    const length = distance(from, to);
    if (length < 91) continue;
    const strip = { from, to, width };
    if (!taxerStripContact(origin, origin, strip)) continue;
    const radius = length > 121 ? 22 : 17;
    const one = { ...between(from, to, .17), radius };
    const two = { ...between(from, to, .83), radius };
    if (!clearCaliperFloor(floor, one, one, radius + .2) || !clearCaliperFloor(floor, two, two, radius + .2)) continue;

    const escape = angles.map(lean => angle + side * (Math.PI / 2 + lean));
    const points = [67, 91, 116, 149, 183].flatMap(span => escape.map(exit => along(origin, exit, span)));
    const reachable = points.filter(p => clearCaliperFloor(floor, origin, p, playerPad) &&
      !taxerStripContact(p, p, strip, taxerPlayerRadius + 3));
    const refuge = reachable.find(p =>
      clearCaliperFloor(floor, p, p, radius + .2) && !taxerStripContact(p, p, strip, radius + .2) &&
      distance(p, one) > radius * 2 + 5 && distance(p, two) > radius * 2 + 5);
    if (!refuge) continue;
    const exit = reachable.find(p => distance(p, refuge) > radius + taxerPlayerRadius + 13);
    if (exit) return { ...strip, decoys: [one, two], refuge: { ...refuge, radius }, exit };
  }
}
