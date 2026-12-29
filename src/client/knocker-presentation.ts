import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import { clamp, distance } from '../shared/geometry.ts';
import {
  atBrace,
  boltPosition,
  canWedge,
  canSlam,
  doorBonus,
  doorHandle,
  doorRules as r,
  doorStrike,
  leafAt,
  type Door,
  type Deadbolt,
} from '../shared/last-knocker.ts';
import {
  alongDoor as offset,
  doorAngle,
  leafArc,
  wedgeFits,
  wedgeBand,
} from '../shared/knocker-floor.ts';

type Pen = Phaser.GameObjects.Graphics;
const ink = 0x101923,
  iron = 0x304454,
  brass = 0xffce79,
  green = 0x7df0c9,
  hot = 0xff8366,
  ivory = 0xffefcf;
const pi = Math.PI,
  turn = 2 * pi;

export function knockerFrame(cues: readonly BossCue[], t: number, reduced: boolean) {
  const s = cues.find(
    (c): c is Door =>
      c.kind === 'endless-state' && c.style === 'knock' && t >= c.start && t < c.until,
  );
  if (!s) return 0;
  if (t < s.at) return reduced ? 2 : s.progress;
  if (s.kick) return 6;
  if (s.close && t >= s.close) return t < s.shut ? 5 : 0;
  if (t >= s.open) return 6;
  return reduced || t < s.at + 8 ? 4 : 5;
}
function line(h: Pen, p: Vec, q: Vec, w: number, color: number, a = 1) {
  h.lineStyle(w, color, a).lineBetween(p.x, p.y, q.x, q.y);
}
function arc(
  h: Pen,
  p: Vec,
  d: number,
  start: number,
  sweep: number,
  w: number,
  color: number,
  a = 1,
) {
  if (Math.abs(sweep) < 0.001) return;
  h.lineStyle(w, color, a)
    .beginPath()
    .arc(p.x, p.y, d, start, start + sweep, sweep < 0)
    .strokePath();
}
function stroke(h: Pen, p: Vec, d: number, w: number, c: number) {
  h.lineStyle(w + 3, ink, 0.9).strokeCircle(p.x, p.y, d);
  h.lineStyle(w, c, 1).strokeCircle(p.x, p.y, d);
}
function arrow(h: Pen, p: Vec, a: number, d: number, c: number) {
  const tip = offset(p, a, d * 0.5);
  for (const side of [-1, 1]) {
    const foot = offset(p, a + side * 2.4, d);
    line(h, foot, tip, 6, ink);
    line(h, foot, tip, 2.7, c);
  }
}
function studs(h: Pen, p: Vec, a: number, size: number, c: number) {
  const q = offset(p, a, size),
    lo = offset(p, a + pi / 2, size * 0.65),
    hi = offset(p, a - pi / 2, size * 0.65);
  h.fillStyle(c, 1).fillTriangle(lo.x, lo.y, q.x, q.y, hi.x, hi.y);
}
function fan(h: Pen, s: Door, start: number, sweep: number, c: number, a: number, w: number) {
  const d = s.radius;
  const p = offset(s, start, d),
    q = offset(s, start + sweep, d);
  h.fillStyle(c, a)
    .beginPath()
    .moveTo(s.x, s.y)
    .lineTo(p.x, p.y)
    .arc(s.x, s.y, d, start, start + sweep, sweep < 0)
    .lineTo(s.x, s.y)
    .fillPath();
  line(h, s, p, w, c, 0.85);
  line(h, s, q, w, c, 0.85);
  arc(h, s, d, start, sweep, w, c, 0.9);
}

// Paint only the usable stop band. The first legal angle varies with
// distance because the leaf also has to miss the setter's feet.
function slots(h: Pen, s: Door, on: boolean, light: number) {
  const part = (d: number, k: number) => offset(s, doorAngle(s, k), d);
  const a = 78,
    b = 0.8 * s.radius,
    tint = on ? light : 0xaebcc3;
  const band = (d: number) => wedgeBand(s, d);
  const first = part(a, band(a).min);
  h.fillStyle(tint, on ? 0.16 : 0.065)
    .beginPath()
    .moveTo(first.x, first.y);
  for (let i = 1; i <= 8; i++) {
    const d = a + ((b - a) * i) / 8,
      p = part(d, band(d).min);
    h.lineTo(p.x, p.y);
  }
  const top = band(b),
    bottom = band(a),
    q = part(a, bottom.max);
  h.arc(s.x, s.y, b, doorAngle(s, top.min), doorAngle(s, top.max), s.direction < 0)
    .lineTo(q.x, q.y)
    .arc(s.x, s.y, a, doorAngle(s, bottom.max), doorAngle(s, bottom.min), s.direction > 0)
    .fillPath();
  for (const d of [a, b]) {
    const { min, max } = band(d);
    arc(h, s, d, doorAngle(s, min), (max - min) * s.direction * s.span, 2, tint, on ? 0.97 : 0.58);
  }
  const mid = (a + b) / 2,
    { min, max } = band(mid);
  const n = mid * (max - min) * s.span < 51 ? 1 : 3;
  for (let i = 0; i < n; i++) {
    const k = min + ((max - min) * (i + 0.5)) / n,
      a = doorAngle(s, k);
    const p = offset(s, a, mid),
      z = 5 + (s.chain ? 1 - k : k) * 8;
    studs(h, p, a + (s.direction * pi) / 2, z + 3, ink);
    studs(h, p, a + (s.direction * pi) / 2, z, tint);
  }
}
function rail(
  h: Pen,
  f: Pen,
  b: Deadbolt,
  t: number,
  light: number,
  alert: number,
  hitboxes: boolean,
) {
  const home = b.back && t >= b.until;
  if (home ? t >= b.back + r.boltTravel : t >= b.until) return;
  const from = home ? b.to : b.from,
    to = home ? b.from : b.to;
  const moving = t >= (home ? b.back : b.at),
    d = distance(from, to);
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  const tint = moving ? alert : light;
  line(h, from, to, 2 * r.boltRadius, ink, 0.32);
  for (const side of [-1, 1]) {
    const z = a + (side * pi) / 2;
    line(h, offset(from, z, r.boltRadius), offset(to, z, r.boltRadius), 1.7, tint, 0.93);
  }
  for (let i = 20; i < d; i += 39) line(h, offset(from, a, i), offset(from, a, i + 15), 3, tint, 0.8);
  for (const i of [54, d - 56]) {
    arrow(f, offset(from, a, i), a, 9, tint);
    if (b.back && !home) arrow(f, offset(from, a, i + 24), a + pi, 7, brass);
  }
  const p = boltPosition(b, t);
  f.fillStyle(moving ? alert : iron, 0.9).fillCircle(p.x, p.y, r.boltRadius);
  stroke(f, p, r.boltRadius, 2, moving ? ivory : light);
  arrow(f, p, a, 10, moving ? ivory : light);
  if (hitboxes && moving) {
    const front = boltPosition(b, t - 1);
    line(f, front, p, 2 * r.boltRadius, alert, 0.2);
    f.lineStyle(1, alert, 0.88).strokeCircle(front.x, front.y, r.boltRadius);
  }
}
function panel(h: Pen, s: Door, a: number, tint: number) {
  const point = (d: number, side = 0) => offset(offset(s, a, d), a + pi / 2, side);
  const width = (d: number) => 0.085 * d;
  const end = s.radius - r.reach,
    p = point(end);
  // A dark oak leaf, two fielded panels, nail heads and a brass pull.
  for (const [color, k] of [
    [ink, 1.14],
    [0x97513b, 0.96],
    [0x522f2b, 0.77],
  ]) {
    const l = point(end, -width(end) * k),
      u = point(end, width(end) * k);
    h.fillStyle(color, 1).fillTriangle(s.x, s.y, l.x, l.y, u.x, u.y);
  }
  for (const [x, y] of [
    [0.22, 0.53],
    [0.58, 0.87],
  ]) {
    const i = end * x,
      j = end * y;
    for (const side of [-1, 1])
      line(h, point(i, side * width(i) * 0.65), point(j, side * width(j) * 0.65), 1.6, brass, 0.88);
    for (const d of [i, j])
      line(h, point(d, -width(d) * 0.75), point(d, width(d) * 0.75), 2.5, brass);
  }
  for (const d of [0.19, 0.555, 0.91]) {
    const q = point(end * d);
    h.fillStyle(tint, 1).fillCircle(q.x, q.y, 2);
  }
  h.fillStyle(ink, 0.94).fillCircle(p.x, p.y, 9);
  stroke(h, p, 8, 3, tint);
}
function runner(
  h: Pen,
  f: Pen,
  s: Door,
  active: boolean,
  t: number,
  light: number,
  hitboxes: boolean,
) {
  const a = doorAngle(s, s.stop),
    handle = doorHandle(s),
    d = s.radius - r.reach;
  const inner = offset(s, a, r.hand),
    target = s.chain ? inner : handle,
    from = s.chain ? handle : inner;
  const tint = active ? light : brass;
  if (active) {
    line(h, inner, handle, r.runWidth * 2, light, 0.12);
    if (hitboxes)
      for (const z of [-1, 1]) {
        const q = a + (z * pi) / 2;
        line(h, offset(inner, q, r.runWidth), offset(handle, q, r.runWidth), 1, light);
      }
  }
  if (s.chain)
    for (let i = r.hand; i < d - 6; i += 11) {
      const q = offset(s, a, i);
      stroke(h, q, 4, 1.6, tint);
    }
  const len = distance(from, target),
    dir = a + (s.chain ? pi : 0);
  if (active && s.tug > 0) line(h, from, offset(from, dir, len * s.tug), 4, light, 0.95);
  const outside = offset(from, a - s.direction * pi / 2, 24);
  for (let i = 20; i <= len - 14; i += 32) arrow(h, offset(outside, dir, i), dir, 10, tint);
  stroke(h, from, 9, 2, tint);
  stroke(f, target, 13, 3, tint);
  if (active)
    arc(
      f,
      target,
      18,
      -pi / 2,
      turn *
        clamp(
          (s.at + r.swing - 1 + r.kickTime - t) / (s.at + r.swing - 1 + r.kickTime - s.open),
          0,
          1,
        ),
      3,
      light,
    );
}
type Count = (id: number, n: number, x: number, y: number) => void;
export function drawDoor(
  h: Pen,
  f: Pen,
  s: Door,
  t: number,
  reduced: boolean,
  hitboxes: boolean,
  bright: boolean,
  label: Count,
  feet?: Vec,
) {
  if (t < s.start || t >= s.until) return;
  const light = bright ? 0xffffff : green,
    alert = bright ? 0xff6942 : hot;
  const hit = doorStrike(s, t),
    before = t < s.at,
    early = t < s.open,
    ready = canSlam(s, t);
  const a = doorAngle(s, leafAt(s, t));
  const back = s.close > 0 && t >= s.close,
    closed = back && t >= s.shut;
  const end = doorAngle(s, s.stop),
    swing = s.direction * s.span * s.stop;
  const edge = doorAngle(s, 0) - (s.direction * leafArc) / 2;
  if (!s.kick && !closed && (early || s.close)) {
    const warning = back ? alert : early ? 0xf29d79 : brass;
    fan(h, s, edge, swing + s.direction * leafArc, warning, before ? 0.085 : 0.052, 1.7);
    const direction = early ? 1 : -1;
    for (const k of [0.24, 0.53, 0.83]) {
      if (s.span * s.stop * s.radius < 130 && k !== 0.53) continue;
      const b = doorAngle(s, s.stop * k);
      arrow(h, offset(s, b, s.radius - 7), b + (s.direction * direction * pi) / 2, 10, warning);
    }
  }
  if (!s.wedge && t < s.lock) slots(h, s, canWedge(s, t), light);
  if (early) {
    const here = feet && atBrace(s, feet);
    line(h, s, s.rear, 8, ink, 0.8);
    line(h, s, s.rear, 2, light, 0.8);
    stroke(f, s.rear, r.braceRadius, here ? 4 : 2, light);
    arc(f, s.rear, r.braceRadius + 5, -pi / 2, (turn * (s.open - t)) / (s.open - s.start), 3, brass);
    const axis = s.angle + pi / 2,
      mid = offset(s.rear, s.angle, -8);
    line(h, offset(mid, axis, -16), offset(mid, axis, 16), 4, light);
    for (const k of [-1, 1]) {
      const p = offset(mid, axis, 16 * k);
      line(h, p, offset(p, s.angle, 14), 4, light);
    }
  }
  if (hit) fan(h, s, hit.aim - hit.arc / 2, hit.arc, alert, 0.37, hitboxes ? 4 : 2.6);
  if (!closed && (!s.kick || (!reduced && t - s.kick < 9))) panel(h, s, a, hit ? alert : brass);
  if (before) {
    // The old location and the destination carry the same three rivets.
    const from = { x: s.endX, y: s.endY };
    for (const p of distance(from, s) > 76 ? [from, s] : [s]) {
      stroke(h, p, 35, 2, brass);
      for (let i = 0; i < 3; i++) {
        const q = offset(p, pi / 2 + (i - 1) * 0.53, 35);
        f.fillStyle(ink, 0.95).fillCircle(q.x, q.y, 6);
        if (i < s.progress) f.fillStyle(brass, 1).fillCircle(q.x, q.y, 4);
        else stroke(f, q, 4, 1.2, brass);
      }
    }
    arc(f, s, 41, -pi / 2, (turn * (s.at - t)) / r.tell, 3, brass);
    label(s.id, s.progress, s.x, s.y - 55);
    if (s.chain && !s.wedge)
      for (let i = 0; i < 4; i++)
        stroke(f, offset(s, doorAngle(s, 0), s.radius - 26 - i * 11), 4, 1.8, ivory);
    if (canWedge(s, t) && feet && wedgeFits(s, feet)) stroke(f, feet, 15, 2.6, light);
  }
  if (s.wedge && !s.kick && !back) {
    const p = s.wedge;
    studs(h, p, end - (s.direction * pi) / 2, 17, ink);
    studs(h, p, end - (s.direction * pi) / 2, 13, brass);
    arc(h, p, 16, -pi / 2, turn * s.force, 3, brass);
    if (early || ready) runner(h, f, s, ready, t, light, hitboxes);
  }
  if (!s.kick) for (const b of s.bolts) rail(h, f, b, t, brass, alert, hitboxes);
  const damage = doorBonus(s, t);
  if (damage > 1) {
    const stop = s.kick ? s.until : s.close || s.until;
    const left = (stop - t) / (stop - (s.kick || s.open));
    const base = { x: s.x - 37, y: s.y + 44 };
    line(h, base, { x: base.x + 74, y: base.y }, 9, ink);
    line(h, base, { x: base.x + 74 * left, y: base.y }, 5, light);
    if (s.braced || s.kick) {
      const d = s.kick ? 11 : 0;
      for (const x of d ? [-d, d] : [0]) arrow(h, { x: s.x + x, y: s.y + 59 }, -pi / 2, 10, light);
    }
  }
}
