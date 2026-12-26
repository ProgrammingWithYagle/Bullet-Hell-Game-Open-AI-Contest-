import catalog from '../../content/catalog.json' with { type: 'json' };
import { clearCaliperFloor, caliperRayEnd } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
type Route = { points: Vec[]; ends: number[]; length: number };
type Circuit = { route: Route; station: number };
export type LeviathanLane = { from: Vec; to: Vec; refuge: Vec; radius: number };

const circuits: Record<string, readonly (readonly [number, number])[]> = {
  'ossuary-works': [[548, 510], [827, 510], [970, 575], [1190, 578], [1311, 645], [1275, 727], [681, 731], [544, 668]],
  'bell-foundry': [[1036, 216], [1347, 213], [1401, 318], [1389, 506], [1380, 650], [1373, 692], [1315, 734], [1079, 719], [1033, 635], [1033, 449]],
  'crown-crypt': [[608, 251], [934, 236], [1181, 249], [1276, 330], [1260, 493], [1223, 537], [1072, 540], [1067, 643], [1003, 695], [658, 699], [613, 632], [615, 426]],
  'sunken-chapel': [[275, 503], [534, 503], [568, 528], [563, 770], [536, 805], [275, 804], [262, 645]],
};
const lavaCircuits: typeof circuits = {
  'ossuary-works': [[419, 220], [804, 207], [1159, 237], [1253, 438], [1258, 676], [1170, 821], [785, 840], [424, 818], [330, 625], [334, 400]],
  'bell-foundry': [[865, 233], [1164, 221], [1352, 257], [1383, 433], [1314, 721], [1157, 785], [868, 792], [813, 657], [826, 457]],
  'crown-crypt': [[765, 236], [1109, 207], [1258, 242], [1314, 421], [1299, 689], [1216, 805], [820, 817], [754, 744], [760, 437]],
};

export const spineOffsets = [-96, -72, -48, -24, 0, 24, 48, 72, 96] as const;
export const ribOffsets = [48, 0, -48] as const;
export type RibIndex = 0 | 1 | 2;
export const spineRadius = 31;
export const ribRadius = 28;
const ribFlanks = [-15, 38, -15] as const;
const playerRadius = catalog.rules.playerRadius;

export const toward = (p: Vec, angle: number, length: number): Vec => ({
  x: p.x + Math.cos(angle) * length,
  y: p.y + Math.sin(angle) * length,
});
const blend = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const radian = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);

function roundedCircuit(floor: Floor, waypoints: readonly Vec[], pad: number): Route | undefined {
  const ring = waypoints.flatMap((point, i) => {
    const prior = waypoints[(i + waypoints.length - 1) % waypoints.length];
    const next = waypoints[(i + 1) % waypoints.length];
    const entry = blend(point, prior, Math.min(.27, 30 / distance(point, prior)));
    const exit = blend(point, next, Math.min(.27, 30 / distance(point, next)));
    return Array.from({ length: 5 }, (_, step) => {
      const t = step / 4;
      return blend(blend(entry, point, t), blend(point, exit, t), t);
    });
  });
  const points = [...ring, ring[0]];
  const ends = [0];
  for (let i = 1; i < points.length; i++) {
    if (!clearCaliperFloor(floor, points[i - 1], points[i], pad)) return;
    ends.push(ends[i - 1] + distance(points[i - 1], points[i]));
  }
  const length = ends.at(-1)!;
  if (length > 390) return { points, ends, length };
}

export function spinePoint(route: Route, station: number) {
  const s = ((station % route.length) + route.length) % route.length;
  let lo = 0, hi = route.ends.length - 1;
  while (hi - lo > 1) {
    const mid = (hi + lo) >>> 1;
    if (s < route.ends[mid]) hi = mid;
    else lo = mid;
  }
  return blend(route.points[lo], route.points[hi], (s - route.ends[lo]) / (route.ends[hi] - route.ends[lo]));
}

export function spineShape(route: Route, station: number) {
  return spineOffsets.map(offset => spinePoint(route, station + offset));
}

export function spineRib(route: Route, station: number, rib: RibIndex) {
  const at = station + ribOffsets[rib];
  const point = spinePoint(route, at);
  const direction = radian(spinePoint(route, at - 6), spinePoint(route, at + 6));
  return toward(point, direction + Math.PI / 2, ribFlanks[rib]);
}

function openFloorCircuit(c: SignatureContext, target: Vec, pad: number): Route | undefined {
  const bounds = c.bounds ?? { x: 0, y: 0, width: 1600, height: 1000 };
  const centers: Vec[] = [c.boss, target];
  for (let y = bounds.y + pad + 62; y < bounds.y + bounds.height - pad - 62; y += 68)
    for (let x = bounds.x + pad + 62; x < bounds.x + bounds.width - pad - 62; x += 68) centers.push({ x, y });
  centers.sort((a, b) => distance(a, target) - distance(b, target));
  for (const [w, h] of [[150, 98], [98, 150], [115, 84], [84, 115], [154, 61], [61, 154]]) {
    for (const { x, y } of centers) {
      const route = roundedCircuit(c, [{ x: x - w, y: y - h }, { x: x + w, y: y - h },
        { x: x + w, y: y + h }, { x: x - w, y: y + h }], pad);
      if (route) return route;
    }
  }
}

export function spineCircuit(c: SignatureContext, target: Vec): Circuit | undefined {
  const authored = (c.hazardCircles?.length ? lavaCircuits : circuits)[c.arenaId ?? ''];
  const pad = Math.max(c.radius + 4.25, Math.max(...ribFlanks.map(Math.abs)) + ribRadius + .25);
  const route = (authored && roundedCircuit(c, authored.map(([x, y]) => ({ x, y })), pad)) ?? openFloorCircuit(c, target, pad);
  if (!route) return;
  let station = 0, best = Infinity;
  for (let s = 0; s < route.length; s += 18) {
    const q = spinePoint(route, s), d = distance(q, target);
    const score = Math.abs(d - 250) + (d < 150 ? 500 : 0) + (clearCaliperFloor(c, target, q, 4) ? 0 : 280) + distance(c.boss, q) * .064;
    if (score < best) { station = s; best = score; }
  }
  return { route, station };
}

export function spineContact(a: Vec, b: Vec, from: Vec, to: Vec, radius: number, body = playerRadius) {
  return serviceBeamContact(a, b, { x1: from.x, y1: from.y, x2: to.x, y2: to.y, width: radius * 2 }, body);
}

export function spineLash(c: SignatureContext, rib: Vec, heading: number, target: Vec, radius: number,
  spread: number, spinesWhileLive: readonly Vec[][]): LeviathanLane | undefined {
  const pad = radius + 1;
  for (const range of [Math.min(220, distance(rib, target)), 136, 91, 48, 0]) {
    const wanted = toward(rib, radian(rib, target), range);
    for (const center of [wanted, ...[22, 44].flatMap(n => [toward(wanted, heading + Math.PI / 2, n), toward(wanted, heading - Math.PI / 2, n)])]) {
      if (!clearCaliperFloor(c, rib, center, 3) || !clearCaliperFloor(c, center, center, pad)) continue;
      for (const angle of [heading, heading + .43, heading - .43, heading + Math.PI / 2]) {
        const from = caliperRayEnd(c, center, angle + Math.PI, spread * .7, pad);
        const to = caliperRayEnd(c, center, angle, spread, pad);
        if (distance(from, to) < 90 || !clearCaliperFloor(c, from, to, pad)) continue;
        const refuge = [Math.PI / 2, -Math.PI / 2, 1.16, -1.16, 1.97, -1.97]
          .flatMap(side => [radius + playerRadius + 16, radius + playerRadius + 39].map(length => toward(center, angle + side, length)))
          .find(exit => clearCaliperFloor(c, center, exit, playerRadius) &&
            !spineContact(exit, exit, from, to, radius) && spinesWhileLive.every(spine =>
              segmentCircle(exit, exit, spine[4], c.radius + playerRadius + 12) === null &&
              spine.every((q, i) => i === 0 || !spineContact(exit, exit, spine[i - 1], q, spineRadius + 12))));
        if (refuge) return { from, to, radius, refuge };
      }
    }
  }
}
