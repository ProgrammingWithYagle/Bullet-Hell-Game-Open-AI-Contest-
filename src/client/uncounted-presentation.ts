import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import { distance, clamp } from '../shared/geometry.ts';
import { direction, offset } from '../shared/uncounted-floor.ts';
import { seam, type Pen, type Outline } from '../shared/paper-cutout.ts';
import {
  paperRules as r,
  handPoint,
  rescued,
  sheltered,
  paperWave,
  type Page,
  type Hand,
} from '../shared/uncounted.ts';

type G = Phaser.GameObjects.Graphics;
type Reader = Vec & { pen?: Pen };
const ink = 0x101b26,
  paper = 0xffefce,
  amber = 0xffca71,
  green = 0x6eedc3,
  red = 0xff7664,
  lilac = 0xeabaff;
const pi = Math.PI,
  tau = pi * 2;
export function pageFrame(cues: readonly BossCue[], t: number, reduced: boolean) {
  const q = cues.find((c): c is Page => c.kind === 'endless-page' && c.start <= t && t < c.until);
  if (!q) return 0;
  if (t < q.at) return reduced ? 2 : t < q.at - 20 ? 1 : 2;
  if (t < q.arrive) return 3;
  if (
    t < q.arrive + 12 ||
    q.hands.some((h) => t >= h.at && t < h.at + 9 && (!h.second || !q.trapped))
  )
    return 4;
  if (t < q.bell) return 5;
  return q.repeat && t >= q.repeat - 15 && t < q.repeat + 8 ? 4 : 6;
}
function line(g: G, p: Vec, q: Vec, width: number, color: number, alpha = 1) {
  g.lineStyle(width, color, alpha).lineBetween(p.x, p.y, q.x, q.y);
}
function rim(g: G, p: Vec, radius: number, color: number, w = 2.4) {
  g.lineStyle(w + 3, ink, 0.88).strokeCircle(p.x, p.y, radius);
  g.lineStyle(w, color, 1).strokeCircle(p.x, p.y, radius);
}
function arc(
  g: G,
  p: Vec,
  d: number,
  angle: number,
  span: number,
  width: number,
  color: number,
  alpha = 1,
) {
  if (span > 0)
    g.lineStyle(width, color, alpha)
      .beginPath()
      .arc(p.x, p.y, d, angle, angle + span)
      .strokePath();
}
function tip(g: G, p: Vec, a: number, c: number, size = 10) {
  for (const side of [1, -1]) {
    const q = offset(p, a + side * 2.35, size);
    line(g, q, p, 6, ink);
    line(g, q, p, 2.7, c);
  }
}
function track(g: G, points: Outline, closed: boolean, c: number, w = 3) {
  for (let i = closed ? 0 : 1; i < points.length; i++) {
    const a = points[(i + points.length - 1) % points.length],
      b = points[i];
    line(g, a, b, w + 3, ink, 0.85);
    line(g, a, b, w, c);
  }
}
function sheet(g: G, points: Outline, c: number, a: number) {
  if (points.length < 3) return;
  const start = points[0];
  g.fillStyle(c, a).beginPath().moveTo(start.x, start.y);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
  g.lineTo(start.x, start.y).fillPath();
}
// Scan each row of the actual footprint so that narrow waists and concave
// notches have the same hatching as the point-in-polygon test.
function hatch(g: G, points: Outline, c: number) {
  const rows = points.map((p) => p.y);
  for (let y = Math.min(...rows) + 4; y < Math.max(...rows); y += 9) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i],
        b = points[(i + 1) % points.length];
      if (a.y > y !== b.y > y) xs.push(a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y));
    }
    xs.sort((a, b) => a - b);
    for (let j = 1; j < xs.length; j += 2) line(g, { x: xs[j - 1], y }, { x: xs[j], y }, 2, c, 0.82);
  }
}
function figure(g: G, p: Vec, saved: boolean, light: number) {
  const c = saved ? light : paper;
  rim(g, p, 8, c, 1.6);
  const body = [
    [-9, -1],
    [-6, -16],
    [0, -19],
    [6, -16],
    [9, -1],
    [0, -4],
  ].map(([x, y]) => ({ x: p.x + x, y: p.y + y }));
  sheet(g, body, c, 0.98);
  track(g, body, true, ink, 1);
  g.fillStyle(ink)
    .fillCircle(p.x, p.y - 25, 9)
    .fillStyle(c)
    .fillCircle(p.x, p.y - 25, 6.5);
  for (const side of [-1, 1]) {
    const hand = { x: p.x + side * 15, y: p.y - (saved ? 23 : 7) };
    const shoulder = { x: p.x + side * 4, y: p.y - 14 };
    line(g, shoulder, hand, 6, ink);
    line(g, shoulder, hand, 3, c);
  }
  if (saved) tip(g, { x: p.x + 13, y: p.y - 30 }, pi * 0.49, light, 7);
}
function stroke(g: G, f: G, h: Hand, t: number, reduced: boolean, hot: number, boxes: boolean) {
  const d = h.at - t;
  if (d > 62 || d < -7) return;
  const a = direction(h.from, h.to),
    half = r.hand / 2,
    c = d > 0 ? amber : hot;
  const across = (p: Vec, k: number) => offset(p, a + pi / 2, k);
  const length = distance(h.from, h.to);
  const at = (x: number, y = 0) => across(offset(h.from, a, x), y);
  const slab = [at(0, half), at(length, half), at(length, -half), at(0, -half)];
  sheet(g, slab, c, d > 0 ? 0.085 : 0.37);
  arc(g, h.from, half / 2, a + pi / 2, pi, half, c, d > 0 ? 0.085 : 0.37);
  for (const side of [-1, 1]) {
    const x = side * half;
    line(g, at(0, x), at(length, x), boxes ? 3 : 1.7, c, 0.93);
    for (let k = 15; k < length - 25; k += 53)
      line(g, at(k, x), at(k + 7, x - side * 7), 1.8, c, 0.73);
  }
  arc(g, h.from, half, a + pi / 2, pi, boxes ? 3 : 1.7, c);
  const nib = handPoint(h, t);
  if (d <= 15) line(g, h.from, nib, 6, hot, 0.74);
  if (d < 0) return;
  // Keep the pointed cuff visible on narrow screens even when the outer
  // end of the announced stroke extends beyond a wall or camera edge.
  tip(g, at(length - 112), a, c, 13);
  const palm = reduced ? at(length - 157) : nib;
  const finger = (x: number, y: number) => across(offset(palm, a, x), y);
  const glove = [
    [-28, -9],
    [-10, -12],
    [1, -9],
    [12, -2],
    [4, 11],
    [-11, 12],
    [-28, 8],
    [-21, 0],
  ].map(([x, y]) => finger(x, y));
  sheet(f, glove, paper, 1);
  track(f, glove, true, ink, 1.7);
  for (const [x, y] of [
    [19, -7],
    [11, -1],
    [8, 4],
    [5, 9],
    [3, -14],
  ]) {
    const first = finger(-5, y * 0.52),
      end = finger(x, y);
    line(f, first, end, 7, ink);
    line(f, first, end, 3.6, paper);
  }
  line(f, finger(-15, -10), finger(-15, 10), 5, ink);
  line(f, finger(-15, -10), finger(-15, 10), 2, c);
}
function bell(g: G, q: Page, t: number, hot: number, light: number, boxes: boolean) {
  if (t < q.bell - 38) return;
  const w = paperWave(q, t),
    a = w.gapAngle,
    span = tau - w.gap,
    radius = w.radius,
    at = a + w.gap / 2;
  arc(g, w, radius, at, span, w.width + 3, ink, 0.62);
  arc(g, w, radius, at, span, w.width, t < q.bell ? amber : hot, 0.51);
  for (const side of [-1, 1]) {
    arc(g, w, radius + (side * w.width) / 2, at, span, boxes ? 2.8 : 1.7, t < q.bell ? paper : hot);
    const edge = a + (side * w.gap) / 2;
    line(g, offset(w, edge, radius - 9), offset(w, edge, radius + 9), 3, light);
  }
  tip(g, offset(w, a, radius), w.back ? a + pi : a, light, 12);
  if (t < q.bell) line(g, offset(w, a, 45), q.left, 2, light, 0.85);
  if (q.reverse && t < q.reverse) {
    const target = q.returnAngle;
    for (const d of [53, 70, 87]) tip(g, offset(w, target, d), target + pi, lilac, 8);
  }
}
export function drawPage(
  h: G,
  f: G,
  q: Page,
  t: number,
  reduced: boolean,
  boxes: boolean,
  contrast: boolean,
  label: (id: number, n: number, x: number, y: number) => void,
  feet?: Reader,
) {
  if (t < q.start || t >= q.until) return;
  const light = contrast ? 0xffffff : green,
    hot = contrast ? 0xffae4c : red,
    n = rescued(q);
  const pressing = !!q.repeat && t >= q.start + r.down && t <= q.repeat + 5;
  const open = t < q.start + r.down;
  if (t < q.arrive) {
    rim(h, q.landing, 58, lilac);
    for (let i = 0; i < 4; i++)
      tip(h, offset(q.landing, (pi * i) / 2, 48), (pi * i) / 2 + pi, lilac, 10);
    arc(h, q.landing, 51, -pi / 2, (tau * (q.arrive - t)) / r.arrive, 4, lilac);
  }
  if (q.last && t < q.arrive) {
    sheet(h, q.last, light, 0.24);
    track(h, q.last, true, light, 2);
  }
  for (const m of q.prints) {
    if (m.copy && q.trapped) continue;
    const echo = pressing && !n && !m.copy;
    const at = echo ? q.repeat : m.at,
      dt = at - t;
    if (dt < -7) continue;
    const c = dt <= 0 ? hot : m.copy ? lilac : amber;
    h.fillStyle(c, dt > 0 ? 0.12 : 0.45).fillCircle(m.x, m.y, r.stamp);
    rim(h, m, r.stamp, c, boxes ? 3.8 : 2.4);
    if (m.copy || echo) rim(h, m, r.stamp - 6, c, 1.4);
    arc(
      h,
      m,
      r.stamp + 4,
      -pi / 2,
      tau * clamp(dt / (at - (echo ? q.start + r.down : m.copy ? q.arrive : q.start)), 0, 1),
      3,
      c,
    );
    label(-10000 - m.index - Number(m.copy) * 4, m.index + 1, m.x, m.y - 29);
  }
  for (const hand of q.hands)
    if (!hand.second || !q.trapped) stroke(h, f, hand, t, reduced, hot, boxes);
  bell(h, q, t, hot, light, boxes);
  for (const cut of q.cuts) {
    const warning = pressing && t <= q.repeat,
      color = warning ? hot : light;
    sheet(h, cut.points, ink, 0.59);
    sheet(h, cut.points, color, warning ? 0.39 : 0.25);
    if (warning) hatch(h, cut.points, color);
    track(h, cut.points, true, color);
    if (warning) {
      const p = cut.saved === 2 ? q.right : q.left;
      arc(f, p, 19, -pi / 2, (tau * (q.repeat - t)) / (q.repeat - q.start - r.down), 3, color);
      for (const z of [-1, 1])
        tip(f, offset(p, q.angle + (z * pi) / 2, 29), q.angle + (z * pi) / 2, color);
    }
  }
  for (const [i, p] of q.figures.entries()) {
    const safe = !!(n & (1 << i));
    if (!safe && !open) continue;
    if (!safe) {
      for (let j = 0; j < 8; j++) arc(h, p, 30, (pi * j) / 4, 0.4, 2, paper, 0.82);
      arc(h, p, 35, -pi / 2, (tau * (q.start + r.down - t)) / r.down, 2, amber);
    }
    // Don't paint another person over the survivor's feet or body.
    figure(feet && distance(feet, p) < 40 ? h : f, p, safe, light);
  }
  if (q.blot && open) {
    const c = q.trapped ? light : lilac;
    const jewel = Array.from({ length: 4 }, (_, i) => offset(q.center, (pi * i) / 2, 13));
    sheet(f, jewel, ink, 1);
    track(f, jewel, true, c, 2.5);
    if (q.trapped) line(f, offset(q.center, pi * 0.75, 19), offset(q.center, -pi * 0.25, 19), 4, c);
    else f.fillStyle(c, 1).fillCircle(q.center.x, q.center.y, 3.5);
  }
  if (!open) {
    const base = { x: q.landing.x - 36, y: q.landing.y + 45 };
    line(h, base, offset(base, 0, 72), 9, ink);
    line(h, base, offset(base, 0, (72 * (q.until - t)) / (q.until - q.start - r.down)), 5, light);
  }
  if (!feet) return;
  const pen = feet.pen;
  if (open && pen?.page === q.id && pen.points.length) {
    const start = pen.points[0],
      near = distance(start, feet) <= seam;
    track(f, pen.points, false, paper, 3);
    line(f, pen.points.at(-1)!, feet, 2, paper, 0.82);
    if (near && pen.points.length >= 4) line(f, feet, start, 2, light, 0.78);
    rim(f, start, near ? 9 : 7, near ? light : amber);
    if (boxes) rim(h, start, seam, light, 1);
  }
  if (sheltered(q, feet)) rim(f, feet, 15, pressing && t <= q.repeat ? hot : light);
}
