import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { Rect } from '../shared/geometry.ts';
import { HZ } from '../shared/protocol.ts';
import { districtRules as rules, type EndlessProp, type WalkingCue } from '../shared/walking-district.ts';

type Pen = Phaser.GameObjects.Graphics;
type Art = (id: number, key: string, x: number, y: number, w: number, height: number) => void;
const ink = 0x161c26,
  light = 0xffe2a8;
const tau = 2 * Math.PI;
function dial(p: Pen, x: number, y: number, r: number, t: number, color: number) {
  p.lineStyle(7, ink, 0.95).strokeCircle(x, y, r);
  p.lineStyle(1, color, 0.65).strokeCircle(x, y, r);
  if (t > 0)
    p.lineStyle(4, color, 1)
      .beginPath()
      .arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.min(1, t) * tau)
      .strokePath();
}
// A pointed gable, twin flat windows, or the District's bell.
// Repeat the same seal at the source and on its paving strike.
function seal(p: Pen, x: number, y: number, owner: number, color: number) {
  p.fillStyle(ink, 1).fillCircle(x, y, 13);
  p.lineStyle(2, color, 1).strokeCircle(x, y, 12);
  if (owner === 1)
    p.lineStyle(3, color, 1)
      .lineBetween(x - 7, y + 2, x, y - 5)
      .lineBetween(x, y - 5, x + 7, y + 2)
      .lineBetween(x - 5, y + 5, x + 5, y + 5);
  else if (owner === 2)
    p.fillStyle(color, 1)
      .fillRect(x - 6, y - 5, 4, 11)
      .fillRect(x + 2, y - 5, 4, 11);
  else
    p.fillStyle(color, 1)
      .fillCircle(x, y - 2, 5)
      .fillRect(x - 5, y - 2, 10, 5)
      .fillRect(x - 7, y + 2, 14, 2)
      .fillCircle(x, y + 6, 1.6);
}
function cornerStones(p: Pen, box: Rect, t: number) {
  const { x, y, width: w, height: h } = box;
  for (const dx of [-1, 1])
    for (const dy of [-1, 1]) {
      const u = dx < 0 ? x : x + w,
        v = dy < 0 ? y : y + h;
      p.lineBetween(u - (dx * w * t) / 2, v, u, v).lineBetween(u, v, u, v - (dy * h * t) / 2);
    }
}
function strike(
  h: Pen,
  f: Pen,
  b: Rect,
  t: number,
  hit: boolean,
  contrast: boolean,
  reduced: boolean,
  reserveSeal: boolean,
  other?: Rect,
) {
  const { x, y, width: w, height: d } = b;
  const harm = contrast ? 0xffa31f : 0xff7463;
  h.fillStyle(0x561e2b, 0.57).fillRect(x, y, w, d);
  h.fillStyle(harm, reduced ? 0.19 : 0.07 + 0.26 * t).fillRect(x, y, w, d);
  const vertical = d > w,
    span = Math.max(w, d),
    across = Math.min(w, d);
  // Even a street cut short by cover needs its source and a distinct danger mark.
  const start = reserveSeal ? Math.min(32, span / 2) : 0;
  function crosses(from: number, to: number) {
    const space = to - from;
    if (space < 28) return false;
    const count = Math.max(1, Math.floor(space / 42)),
      a = Math.min(8, across * 0.23, space * 0.24);
    for (let i = 0; i < count; i++) {
      const u = (from + ((i + 0.5) * space) / count) / span;
      const cx = x + w * (vertical ? 0.5 : u),
        cy = y + d * (vertical ? u : 0.5);
      for (const size of [6, 3])
        f.lineStyle(size, size === 6 ? ink : harm, 1)
          .lineBetween(cx - a, cy - a, cx + a, cy + a)
          .lineBetween(cx - a, cy + a, cx + a, cy - a);
    }
    return true;
  }
  if (other) {
    // Only one arm paints inside the intersection.
    const edge = vertical ? other.y - y : other.x - x;
    const lo = Math.max(start, edge),
      hi = Math.min(span, edge + (vertical ? other.height : other.width));
    const left = crosses(start, lo),
      right = crosses(hi, span);
    if (reserveSeal && !crosses(lo, hi) && !left && !right) crosses(start, span);
  } else crosses(start, span);
  f.lineStyle(6, ink, 0.91).strokeRect(x, y, w, d);
  f.lineStyle(contrast ? 4 : 2, harm, 0.95).strokeRect(x, y, w, d);
  f.lineStyle(contrast ? 4 : 3, contrast ? 0xffffff : light, 1);
  cornerStones(f, b, t);
  if (hit) f.lineStyle(1, 0xffffff, 0.92).strokeRect(x - 9, y - 9, w + 18, d + 18);
}
function prop(art: Art, p: EndlessProp) {
  // Align the visible artwork inside the transparent 256 px cells.
  const id = p.role === 'core' ? 2 : p.index;
  const [x, y, s] = [
    [149.5, 156, 0.69],
    [150, 156.5, 0.71],
    [137.5, 147, 0.37],
  ][id];
  art(p.id, 'endless-prop-' + id, p.x + (128 - x) * s, p.y + (128 - y) * s, 256 * s, 256 * s);
}
function road(h: Pen, p: EndlessProp, now: number, color: number) {
  if (now >= p.settles) return;
  const horizontal = p.endY === p.startY,
    dx = Math.sign(p.endX - p.startX),
    dy = Math.sign(p.endY - p.startY);
  const x = p.endX,
    y = p.endY,
    r = (horizontal ? p.width : p.height) / 2,
    z = (horizontal ? p.height : p.width) / 2;
  const gap = Math.hypot(x - p.x, y - p.y);
  h.lineStyle(2, color, 0.45).strokeRect(x - p.width / 2, y - p.height / 2, p.width, p.height);
  for (const side of [-1, 1]) {
    const a = dy * (z - 5) * side,
      b = dx * (z - 5) * side;
    h.lineStyle(2, color, 0.58).lineBetween(p.x + a, p.y + b, x + a, y + b);
  }
  if (gap < 28) return;
  const u = x + dx * (r - 12),
    v = y + dy * (r - 12);
  for (const width of [7, 3])
    for (const side of [-1, 1]) {
      h.lineStyle(width, width === 7 ? ink : color, 1).lineBetween(
        u,
        v,
        u - dx * 11 + side * dy * 11,
        v - dy * 11 + side * dx * 11,
      );
    }
}
export function drawStreet(
  h: Pen,
  f: Pen,
  p: WalkingCue,
  now: number,
  reduced: boolean,
  hit: boolean,
  contrast: boolean,
  art: Art,
) {
  if (now >= p.until) return;
  const safe = contrast ? 0x79ffff : 0x8defcc,
    roof = contrast ? 0xffffff : light;
  if (p.kind === 'endless-paving') {
    if (now < p.at) return;
    const t = Math.min(1, (now - p.at) / (p.strike - p.at));
    for (const [i, box] of p.boxes.entries())
      strike(h, f, box, t, hit, contrast, reduced, i === 0, p.boxes[1 - i]);
    const b = p.boxes[0],
      vertical = b.height > b.width,
      edge = Math.min(16, Math.max(b.width, b.height) / 4);
    seal(f, b.x + (vertical ? b.width / 2 : edge), b.y + (vertical ? edge : b.height / 2), p.source, roof);
    return;
  }
  if (p.kind === 'endless-march') {
    if (now < p.at || now >= p.at + rules.open * HZ) return;
    const { landing: a, finish: b } = p;
    if (now < p.arrive) dial(h, a.x, a.y, 58, (now - p.at) / (p.arrive - p.at), roof);
    const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 20);
    for (let i = 1; i <= n; i++)
      h.fillStyle(roof, 0.63).fillCircle(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, 2.4);
    return;
  }
  if (p.health <= 0) return;
  const { x, y, width: w, height: d } = p,
    active = now >= p.at;
  if (p.role === 'block') {
    road(h, p, now, roof);
    const b = { x: x - w / 2, y: y - d / 2, width: w, height: d };
    h.fillStyle(ink, active ? 0.68 : 0.18).fillRect(b.x, b.y, w, d);
    h.lineStyle(6, ink, 0.75).strokeRect(b.x, b.y, w, d);
    h.lineStyle(contrast ? 3 : 2, roof, active ? 1 : 0.55).strokeRect(b.x, b.y, w, d);
    if (active) {
      prop(art, p);
      const v = y - d / 2 + 10;
      f.fillStyle(ink, 1).fillRect(x - 42, v - 5, 84, 10);
      f.fillStyle(safe, 1).fillRect(x - 40, v - 3, (80 * p.health) / p.maxHealth, 6);
      seal(f, x - 54, v, p.index + 1, roof);
    } else {
      const t = 1 - (p.at - now) / (rules.warning * HZ);
      f.lineStyle(4, roof, 1);
      cornerStones(f, b, Math.max(0, t));
      seal(f, x, y, p.index + 1, roof);
    }
    if (hit && active) f.lineStyle(1, 0xffffff, 1).strokeRect(b.x, b.y, w, d);
    return;
  }
  if (active) {
    h.fillStyle(ink, 0.93).fillCircle(x, y, p.radius);
    prop(art, p);
    dial(f, x, y, p.radius, (p.until - now) / (p.until - p.at), safe);
    if (hit) f.lineStyle(1, 0xffffff, 1).strokeCircle(x, y, p.radius);
    // Keep the target identifiable when a survivor stands on the sprite.
    seal(f, x + p.radius, y - p.radius, 0, safe);
  } else {
    dial(h, x, y, 21, 1 - (p.at - now) / (rules.open * HZ), roof);
    seal(h, x, y, 0, roof);
  }
  const r = active ? p.radius : 21;
  for (let i = 0; i < 2; i++) {
    const u = x + (i ? 9 : -9),
      v = y + r + 9;
    f.fillStyle(ink, 1).fillCircle(u, v, 7);
    if (i < p.index) f.fillStyle(safe, 1).fillCircle(u, v, 5);
    else f.lineStyle(1, roof, 1).strokeCircle(u, v, 4);
  }
}
export function walkingFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  let frame = 0;
  for (const p of cues) {
    if (p.kind === 'endless-paving' && now >= p.at && now < p.until)
      return now >= p.strike ? 4 : p.strike - now <= 9 ? 3 : p.strike - now <= 21 ? 2 : 1;
    if (p.kind === 'endless-prop' && p.role === 'core' && now < p.until)
      frame = now >= p.at ? 6 : now < p.at - (rules.open - rules.warning) * HZ ? 1 : 5;
  }
  return frame;
}
