import catalog from '../../content/catalog.json' with { type: 'json' };
import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { clamp, distance, segmentCircleXY } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'obstacles' | 'bounds' | 'hazardCircles'>;
export type Ribbon = { shift: number; direction: number; first: number; last: number };
type Arc = { center: Vec; angle: number; bow: number };
export type Flight = Arc & { lanes: Ribbon[]; left: Vec; right: Vec };
export const mothBody = 9;
export const walker = catalog.rules.playerRadius;
export const wingStep = 126 / HZ;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
const turns = Array.from({ length: 16 }, (_, i) => Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 8);
const narrowTurns = Array.from({ length: 64 }, (_, i) => Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 32);
export const spot = ({ x, y }: Vec): Vec => ({ x, y });
export const angleTo = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
const offset = (p: Vec, angle: number, length: number) =>
  ({ x: p.x + Math.cos(angle) * length, y: p.y + Math.sin(angle) * length });

// Stations are integral 30 Hz samples. Even at the strongest bow the tangent
// speed is below 130 px/s. All clients and contact sweeps use these same knots.
export function wingPoint(arc: Arc, u: number, v: number): Vec {
  const c = Math.cos(arc.angle), s = Math.sin(arc.angle);
  return { x: arc.center.x + c * u - s * v, y: arc.center.y + s * u + c * v };
}

export function wingCoordinates(arc: Arc, p: Vec) {
  const dx = p.x - arc.center.x, dy = p.y - arc.center.y;
  const c = Math.cos(arc.angle), s = Math.sin(arc.angle);
  return { u: dx * c + dy * s, v: dy * c - dx * s };
}

export function ribbonPoint(arc: Arc, shift: number, station: number) {
  const u = station * wingStep;
  return wingPoint(arc, u, shift + arc.bow * (1 - Math.cos(u / 80)));
}

const broken = [0, 8, 57, 65] as const;
const whole = [0, 13, 26, 39, 52, 65] as const;
export const mothOffsets = (lane: Ribbon, sealed: boolean) => !lane.shift && !sealed ? broken : whole;

export function flockAt(arc: Flight, elapsed: number, sealed: boolean) {
  if (elapsed < 0 || elapsed >= 100) return [];
  return arc.lanes.flatMap((lane, index) => mothOffsets(lane, sealed).flatMap((lag, i) => {
    const station = (elapsed - 15 - lag) * lane.direction;
    if (station < lane.first || station > lane.last) return [];
    const p = ribbonPoint(arc, lane.shift, station);
    const old = ribbonPoint(arc, lane.shift, clamp(station - lane.direction, lane.first, lane.last));
    return [{ ...p, old: elapsed ? old : p, index: index * 6 + i, heading: angleTo(old, p) }];
  }));
}

export function wingContact(before: Vec, after: Vec, moth: Vec & { old: Vec }, radius = walker) {
  return segmentCircleXY(before.x - moth.old.x, before.y - moth.old.y, after.x - moth.x, after.y - moth.y,
    0, 0, radius + mothBody) !== null;
}

// A ribbon ends at the first wall in each direction. A blocked flank can
// disappear entirely. It may never respawn on the far side of that wall.
function laneOn(floor: Floor, arc: Arc, shift: number, direction: number): Ribbon | undefined {
  const base = ribbonPoint(arc, shift, 0);
  if (!clearCaliperFloor(floor, base, base, mothBody)) return;
  const end = (sign: number) => {
    let prev = base, station = 0;
    while (Math.abs(station) < (sign === direction ? 84 : 80)) {
      const next = ribbonPoint(arc, shift, station + sign);
      if (!clearCaliperFloor(floor, prev, next, mothBody)) break;
      prev = next;
      station += sign;
    }
    return station;
  };
  const first = end(-1), last = end(1);
  if (last - first >= (shift ? 12 : 3)) return { shift, direction, first, last };
}

// Touching masonry is legal. Lava instead tests a swept disk and deals
// damage even at tangency. Keep extra room for steering on the approach,
// just as on the crossing. From inside that margin only lead away from lava.
function clearApproach(floor: Floor, from: Vec, to: Vec) {
  if (!clearCaliperFloor(floor, from, to, walker - .025)) return false;
  return (floor.hazardCircles ?? []).every(pit => {
    const rim = pit.radius + walker + 2;
    if (distance(from, pit) <= rim)
      return (from.x - pit.x) * (to.x - from.x) + (from.y - pit.y) * (to.y - from.y) >= 0;
    return segmentCircleXY(from.x, from.y, to.x, to.y, pit.x, pit.y, rim) === null;
  });
}

export function flyway(floor: Floor, target: Vec, heading: number, bow: number, counter: boolean): Flight | undefined {
  // Put a real knot of the incoming flight on the target. At a rim, back
  // the crossing up along that same arc until both waiting circles fit.
  // Translating only the circles would leave stationary corner shots safe.
  const searches = [
    { stations: [0, 6, 11, 15], bearings: turns, reach: 9 },
    // In a narrow aisle the outer streams may be behind cover. Keep the
    // crossing long enough to walk, but let the lead ribbon end at the wall.
    { stations: [0, 3, 5, 8, 11, 15, 20, 26, 30, 34, 38], bearings: narrowTurns, reach: 1 },
  ];
  for (const { stations, bearings, reach } of searches) for (const station of stations) for (const turn of bearings) {
    const angle = heading + turn;
    const delta = ribbonPoint({ center: { x: 0, y: 0 }, angle, bow }, 0, station);
    const center = { x: target.x - delta.x, y: target.y - delta.y };
    const arc = { center, angle, bow };
    const left = wingPoint(arc, 0, -40), right = wingPoint(arc, 0, 40);
    if (![left, right].every(p => clearApproach(floor, target, p) &&
        clearCaliperFloor(floor, center, p, walker + 2))) continue;
    const lead = laneOn(floor, arc, 0, 1);
    if (!lead || lead.first > -reach || lead.last < Math.max(reach, station - 2)) continue;
    const lanes = [lead];
    for (const side of [-1, 1]) {
      const lane = laneOn(floor, arc, side * (counter ? 82 : 96), counter ? -1 : 1);
      if (lane) lanes.push(lane);
    }
    return { ...arc, left, right, lanes };
  }
}

export function clearMothBody(c: SignatureContext, a: Vec, b: Vec) {
  const area = bossMovementBounds('choir-of-moths', c.bounds ?? world, c.radius);
  return [a, b].every(p => p.x >= area.x && p.x <= area.x + area.width && p.y >= area.y && p.y <= area.y + area.height) &&
    clearCaliperFloor({ ...c, obstacles: c.bodyObstacles ?? c.obstacles }, a, b, c.radius + .1);
}

export function mothGlide(c: SignatureContext, target: Vec, side: number, pass?: Flight) {
  const origin = spot(c.boss), angle = angleTo(origin, target), span = distance(origin, target);
  if (!clearMothBody(c, origin, origin)) {
    for (const reach of [240, 190, 310, 145, 375]) for (const turn of turns) {
      const p = offset(target, angle + Math.PI + turn, reach);
      if (clearMothBody(c, p, p) && clearCaliperFloor(c, target, p, 3)) return p;
    }
    return;
  }
  // A successful crossing should leave a shot from either bank. Prefer
  // a reachable glide with both sightlines, then one, then the route around
  // cover. Walk along the route instead of warping through a blocked bank.
  let fallback: Vec | undefined, best = -1;
  const consider = (p: Vec) => {
    if (distance(origin, p) < 20 || !clearMothBody(c, origin, p)) return false;
    const sides = pass ? [pass.left, pass.right] : [target];
    const sight = sides.filter(q => distance(q, p) < 410 && clearCaliperFloor(c, q, p, 4)).length;
    if (sight > best) { best = sight; fallback = p; }
    return sight === sides.length;
  };
  if (span > 285 || !clearCaliperFloor(c, origin, target, 3)) {
    const pits = (c.hazardCircles ?? []).map(({ x, y, radius: r }) =>
      ({ x: x - r, y: y - r, width: r * 2, height: r * 2 }));
    const p = bossHopRoute(origin, target, c.radius, c.bounds ?? world, [...(c.bodyObstacles ?? c.obstacles), ...pits],
      clamp(span - 174, 78, 218));
    if (consider(p)) return p;
  }
  for (const reach of [142, 91, 52]) for (const turn of turns) {
    const p = offset(origin, angle + side * (span < 180 ? 1.94 : 1.27) + turn, reach);
    if (distance(p, target) >= 123 && consider(p)) return p;
  }
  return fallback;
}
