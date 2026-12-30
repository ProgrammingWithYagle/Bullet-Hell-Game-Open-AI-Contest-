import type { Vec } from './protocol.ts';
import { distance, segmentCircle } from './geometry.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';

export type Outline = Vec[];
export type Pen = {
  page: number;
  points: Outline;
  issue?: 'short' | 'empty' | 'torn' | 'blot';
};
export type Draft = Pen & { last: Vec; travel: number; until: number };
export const seam = 58;
export const print = (p: Vec) => ({ x: Math.round(p.x), y: Math.round(p.y) });

/** Feet determine cover. A point on the visible rim is sheltered. Rescuing
 * a figure needs enough room inside the loop for its whole base. */
export function enclosed(points: Outline, p: Vec, margin = 0) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[j],
      b = points[i];
    if (segmentCircle(a, b, p, margin || 1.5) !== null) return !margin;
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((p.y - a.y) * (b.x - a.x)) / (b.y - a.y))
      inside = !inside;
  }
  return inside;
}

const side = (a: Vec, b: Vec, p: Vec) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
function crosses(a: Vec, b: Vec, c: Vec, d: Vec) {
  return (
    Math.max(a.x, b.x) >= Math.min(c.x, d.x) &&
    Math.max(c.x, d.x) >= Math.min(a.x, b.x) &&
    Math.max(a.y, b.y) >= Math.min(c.y, d.y) &&
    Math.max(c.y, d.y) >= Math.min(a.y, b.y) &&
    side(a, b, c) * side(a, b, d) <= 0 &&
    side(c, d, a) * side(c, d, b) <= 0
  );
}

function singleLoop(points: Outline) {
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 2; j < points.length; j++) {
      if (!i && j === points.length - 1) continue;
      if (crosses(points[i], points[i + 1], points[j], points[(j + 1) % points.length])) return false;
    }
  }
  return true;
}

export function lift(d: Draft, t: number, issue: NonNullable<Pen['issue']>) {
  d.issue = issue;
  d.until = t + 24;
  d.points = [];
}

export function begin(page: number, p: Vec): Draft {
  const last = print(p);
  return { page, points: [last], travel: 0, last, until: 0 };
}

/** Sample motion on the simulation clock. The client sends only normal
 * movement and Interact. It never supplies points or a capture claim. */
export function trace(c: SignatureContext, d: Draft, p: Vec, held: boolean, center: Vec) {
  const here = print(p),
    tail = d.points[d.points.length - 1];
  if (distance(here, d.last) > 46 || distance(here, center) > 176) return lift(d, c.tick, 'torn');
  d.last = here;
  const delta = distance(tail, here),
    remaining = distance(here, d.points[0]);
  if (delta >= 9 || (!held && delta >= 2)) {
    if (d.points.length >= 64 || !clearCaliperFloor(c, tail, here, 7.5))
      return lift(d, c.tick, 'torn');
    d.points.push(here);
    d.travel += delta;
  }
  if (held && (remaining > 22 || d.travel < 94)) return;
  if (remaining > seam || d.travel < 82 || d.points.length < 4) return lift(d, c.tick, 'short');
  if (distance(d.points.at(-1)!, d.points[0]) < 6) d.points.pop();
  if (!clearCaliperFloor(c, d.points.at(-1)!, d.points[0], 7.5) || !singleLoop(d.points))
    return lift(d, c.tick, 'torn');
  return d.points;
}
