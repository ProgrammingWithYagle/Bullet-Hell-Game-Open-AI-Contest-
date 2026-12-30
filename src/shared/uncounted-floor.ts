import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { distance } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Site = Pick<SignatureContext, 'boss' | 'bounds' | 'radius' | 'hazardCircles' | 'obstacles'>;
export const offset = (q: Vec, a: number, d: number) => ({
  x: q.x + Math.cos(a) * d,
  y: q.y + Math.sin(a) * d,
});
export const direction = (a: Vec, b: Vec) => Math.atan2(b.y - a.y, b.x - a.x);
export const pageWidth = 112;
export const pageFloor = 54;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
const headings = [
  0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 11, -11, 12,
];
export type PaperSite = {
  left: Vec;
  right: Vec;
  landing: Vec;
  angle: number;
};

/** Leave room to walk a continuous outline around either figure or both,
 * with the boss close enough to reach from the page after it arrives. */
export function findPage(c: Site, eye: Vec, visit: number): PaperSite | undefined {
  const box = bossMovementBounds('uncounted', c.bounds ?? world, c.radius);
  const dry = (a: Vec, b: Vec, pad: number) => clearCaliperFloor(c, a, b, pad);
  const base = direction(eye, c.boss) + (((visit % 3) - 1) * Math.PI) / 3;
  const order = visit % 2 ? -1 : 1;
  let reserve: PaperSite | undefined;
  const floor = (left: Vec, angle: number) => {
    const right = offset(left, angle, pageWidth);
    if (!dry(left, right, pageFloor)) return;
    const middle = offset(left, angle, pageWidth / 2);
    for (const d of [108, 94, 136])
      for (const turn of [
        order * 6,
        -order * 6,
        12,
        0,
        order * 5,
        -order * 5,
        order * 7,
        -order * 7,
        order * 3,
        -order * 3,
        order * 9,
        -order * 9,
      ]) {
        const landing = offset(middle, angle + (turn * Math.PI) / 12, d);
        if (
          landing.x < box.x + 1 ||
          landing.y < box.y + 1 ||
          landing.x > box.x + box.width - 1 ||
          landing.y > box.y + box.height - 1 ||
          !dry(landing, landing, c.radius + 1.1) ||
          !dry(landing, left, 12) ||
          !dry(landing, right, 12)
        )
          continue;
        const site = { left, right, angle, landing };
        if (distance(left, landing) < 79 || distance(right, landing) < 79) continue;
        if (visit && distance(c.boss, landing) < 55) {
          reserve ??= site;
          continue;
        }
        return site;
      }
  };
  const search = (left: Vec, angle: number) => {
    if (!dry(left, left, pageFloor)) return;
    for (const step of [
      0,
      order * 6,
      -order * 6,
      order * 3,
      -order * 3,
      order * 9,
      -order * 9,
      12,
      2,
      -2,
      4,
      -4,
      8,
      -8,
      10,
      -10,
      1,
      -1,
      5,
      -5,
      7,
      -7,
      11,
      -11,
    ]) {
      const page = floor(left, angle + (step * Math.PI) / 12);
      if (page) return page;
    }
  };
  for (const dist of [117, 145, 92, 175, 200, 66, 230, 265, 310, 345, 385, 425]) {
    for (const step of headings) {
      const angle = base + (step * Math.PI) / 12;
      const left = offset(eye, angle, dist);
      if (!dry(eye, left, 8.98)) continue;
      const page = search(left, angle);
      if (page) return page;
    }
    if (dist >= 175 && reserve) return reserve;
  }
  // A long, thin aisle may require an axis-aligned sheet. Try exact
  // bearings independent of where the boss was when the call began.
  for (const along of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    for (const d of [105, 150, 215, 72])
      for (const cross of [0, 32, -32, 54, -54, 70, -70]) {
        const left = offset(offset(eye, along, d), along + Math.PI / 2, cross);
        if (!dry(eye, left, 8.98)) continue;
        const page = search(left, along);
        if (page) return page;
      }
  }
  // A right-angle passage can hide all direct views of a full sheet.
  for (const d of [68, 122, 170, 213])
    for (const step of headings) {
      const angle = base + (step * Math.PI) / 12;
      const bend = offset(eye, angle, d);
      if (!dry(eye, bend, 8.98)) continue;
      for (const turn of [6, -6, 3, -3, 9, -9])
        for (const end of [72, 124, 166]) {
          const left = offset(bend, angle + (turn * Math.PI) / 12, end);
          if (!dry(bend, left, 9)) continue;
          const page = search(left, angle + (turn * Math.PI) / 12);
          if (page) return page;
        }
      if (reserve) return reserve;
    }
  return reserve;
}
