import { clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { clamp, distance, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';
import catalog from '../../content/catalog.json' with { type: 'json' };

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type CometRoute = { from: Vec; to: Vec };
export type CometPlan = { legs: [CometRoute, CometRoute, CometRoute]; bypass: Vec; dispatch: Vec };
type DispatchSite = { point: Vec; exits: Vec[] };
const world: Rect = { x: 0, y: 0, width: 1600, height: 1000 };
const playerRadius = catalog.rules.playerRadius;
const bearings = Array.from({ length: 16 }, (_, i) => i * Math.PI / 8);
const turnOptions = [0, .38, -.38, .76, -.76, 1.18, -1.18, 1.59, -1.59, 2.18, -2.18, Math.PI];
const phases = [
  { lengths: [210, 152, 176], turns: [0, 1.20, 2.35] },
  { lengths: [180, 208, 150], turns: [.30, -1.31, -2.56] },
  { lengths: [230, 164, 228], turns: [-.28, 1.58, 2.83] },
  { lengths: [238, 205, 206], turns: [.22, -1.63, -2.77] },
] as const;

export const cometFloor = { dispatchRadius: 23, trailWidth: 30, refugeRadius: 17, playerRadius } as const;

const pointAt = (from: Vec, angle: number, length: number): Vec => ({
  x: from.x + Math.cos(angle) * length,
  y: from.y + Math.sin(angle) * length,
});
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const mix = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

export function cometContact(from: Vec, to: Vec, line: CometRoute, width: number, radius = playerRadius) {
  return serviceBeamContact(from, to,
    { x1: line.from.x, y1: line.from.y, x2: line.to.x, y2: line.to.y, width }, radius);
}

export function cometBodyRoute(c: SignatureContext, from: Vec, to: Vec) {
  const bounds = bossMovementBounds('red-comet', c.bounds ?? world, c.radius);
  return [from, to].every(point => point.x >= bounds.x && point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y && point.y <= bounds.y + bounds.height) &&
    clearCaliperFloor({ ...c, obstacles: c.bodyObstacles ?? c.obstacles }, from, to, c.radius);
}

function nearFloor(floor: Floor, target: Vec, radius: number, maximum: number, face: number) {
  const origin = { x: target.x, y: target.y };
  const samples = [origin, ...[54, 88, 124, 162, 198].filter(span => span <= maximum)
    .flatMap(span => bearings.map(angle => pointAt(target, face + angle, span)))];
  return samples.filter(q => clearCaliperFloor(floor, target, q, playerRadius - .03) &&
    clearCaliperFloor(floor, q, q, radius));
}

function destinations(c: SignatureContext, start: Vec, heading: number, length: number) {
  const points: Vec[] = [];
  for (const scale of [1, .77, .56, .42]) for (const angle of turnOptions) {
    const end = pointAt(start, heading + angle, length * scale);
    if (cometBodyRoute(c, start, end)) points.push(end);
  }
  return points;
}

function dispatchSites(c: SignatureContext, first: CometRoute, exits: Vec[]) {
  return [.44, .56, .32, .69].flatMap(fraction => {
    const point = mix(first.from, first.to, fraction);
    if (!clearCaliperFloor(c, point, point, cometFloor.dispatchRadius + 1)) return [];
    const reachable = exits.filter(mark => distance(mark, point) <= 278 && clearCaliperFloor(c, mark, point, playerRadius));
    return reachable.length ? [{ point, exits: reachable }] : [];
  });
}

function avoidTrail(leg: CometRoute, sites: DispatchSite[]) {
  return sites.flatMap(site => {
    if (cometContact(site.point, site.point, leg, cometFloor.trailWidth, cometFloor.dispatchRadius)) return [];
    const exits = site.exits.filter(mark => !cometContact(mark, site.point, leg, cometFloor.trailWidth, playerRadius));
    return exits.length ? [{ ...site, exits }] : [];
  });
}

function dispatchRoute(c: SignatureContext, legs: CometPlan['legs'], sites: DispatchSite[]) {
  const [first, , last] = legs;
  if (distance(last.to, first.to) < 62 || distance(last.to, first.from) < 77) return;
  for (const { point: dispatch, exits } of sites) {
    if (distance(dispatch, last.to) > 372 || !clearCaliperFloor(c, dispatch, last.to, 4) ||
        cometContact(dispatch, dispatch, last, cometFloor.trailWidth, cometFloor.dispatchRadius)) continue;
    const bypass = exits.find(mark => !cometContact(mark, mark, last, c.radius * 2, cometFloor.refugeRadius) &&
      !cometContact(mark, dispatch, last, cometFloor.trailWidth, playerRadius));
    if (bypass) return { legs, bypass, dispatch };
  }
}

function galleryRoute(c: SignatureContext, origin: Vec, exits: Vec[], heading: number, phase: number): CometPlan | undefined {
  const lengths = phase % 2 ? [[75, 102, 85], [73, 84, 66]] : [[94, 82, 102], [83, 70, 74]];
  // A straight gallery leaves the end of the lane open even when the moving
  // body is too wide for a side step.
  for (const angle of [0, Math.PI, Math.PI / 2, -Math.PI / 2, heading, heading + Math.PI]) {
    for (const [one, two, three] of lengths) {
      const a = pointAt(origin, angle, one), b = pointAt(origin, angle, one + two);
      const end = pointAt(origin, angle, one + two + three);
      if (!cometBodyRoute(c, origin, end)) continue;
      const safe = exits.filter(mark => !cometContact(mark, mark, { from: origin, to: end }, c.radius * 2, cometFloor.refugeRadius));
      const first = { from: origin, to: a }, second = { from: a, to: b };
      const plan = dispatchRoute(c, [first, second, { from: b, to: end }], avoidTrail(second, dispatchSites(c, first, safe)));
      if (plan) return plan;
    }
  }
}

export function planCometRoute(c: SignatureContext, target: Vec, phase: number, serial: number): CometPlan | undefined {
  const origin = { x: c.boss.x, y: c.boss.y };
  if (distance(origin, target) > 625) return;
  const heading = bearing(origin, target), pattern = phases[clamp(phase, 0, phases.length - 1)];
  const side = serial % 2 ? 1 : -1;
  const exits = nearFloor(c, target, cometFloor.refugeRadius, 198, heading + Math.PI / 2 * side);
  if (!exits.length) return;
  const [firstLength, secondLength, thirdLength] = pattern.lengths;
  const [firstAngle, secondAngle, thirdAngle] = pattern.turns.map(lean => heading + lean * side);

  for (const one of destinations(c, origin, firstAngle, firstLength).slice(0, 20)) {
    const lead = { from: origin, to: one };
    const safeExits = exits.filter(mark => !cometContact(mark, mark, lead, c.radius * 2, cometFloor.refugeRadius));
    if (!safeExits.length) continue;
    const firstSites = dispatchSites(c, lead, safeExits);
    if (!firstSites.length) continue;
    for (const two of destinations(c, one, secondAngle, secondLength).slice(0, 13)) {
      const reply = { from: one, to: two };
      const clearOfReply = avoidTrail(reply, firstSites.map(site => ({ ...site,
        exits: site.exits.filter(mark => !cometContact(mark, mark, reply, c.radius * 2, cometFloor.refugeRadius)) })));
      if (!clearOfReply.length) continue;
      for (const three of destinations(c, two, thirdAngle, thirdLength).slice(0, 12)) {
        const final = { from: two, to: three };
        const route = dispatchRoute(c, [lead, reply, final], clearOfReply);
        if (route) return route;
      }
    }
  }
  return galleryRoute(c, origin, exits, heading, phase);
}

export function cometDeployment(c: SignatureContext, target: Vec) {
  const original = { x: c.boss.x, y: c.boss.y };
  if (cometBodyRoute(c, original, original) && planCometRoute(c, target, c.phase, 1)) return;
  const facing = bearing(target, c.boss);
  const candidates = [298, 392, 225, 166].flatMap(length =>
    bearings.map(angle => pointAt(target, facing + angle, length)));
  for (const position of candidates) {
    if (cometBodyRoute(c, position, position) && planCometRoute({ ...c, boss: position }, target, c.phase, 1)) return position;
  }
}

export function planCometReturn(c: SignatureContext, target: Vec, reserve: boolean, side: number) {
  const from = { x: c.boss.x, y: c.boss.y };
  const heading = bearing(from, target), lead = heading + (reserve ? 1.3 : .17) * side;
  const exits = nearFloor(c, target, cometFloor.refugeRadius, 198, heading + Math.PI / 2 * side);
  for (const to of destinations(c, from, lead, reserve ? 178 : 235)) {
    const path = { from, to };
    const bypass = exits.find(point => !cometContact(point, point, path, c.radius * 2, cometFloor.refugeRadius));
    if (bypass) return { path, bypass };
  }
}

export function cometApproach(c: SignatureContext, target: Vec, side: number) {
  const { boss, radius } = c;
  const range = distance(boss, target);
  if (range > 260 || !clearCaliperFloor(c, boss, target, 4)) {
    const lava = (c.hazardCircles ?? []).map(pit => ({ x: pit.x - pit.radius, y: pit.y - pit.radius,
      width: 2 * pit.radius, height: 2 * pit.radius }));
    const reach = clamp(range - 166, 86, 226);
    const end = bossHopRoute(boss, target, radius, c.bounds ?? world, [...(c.bodyObstacles ?? c.obstacles), ...lava], reach);
    if (distance(boss, end) >= 32 && cometBodyRoute(c, boss, end)) return end;
  }
  const heading = bearing(boss, target) + side * Math.PI / 3;
  for (const end of destinations(c, boss, heading, 86)) {
    if (distance(end, target) > 115) return end;
  }
}
