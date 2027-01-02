import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { RaidCue, RaidPad } from '../shared/raid-director.ts';
import {
  saintRules as r,
  type Mask,
  type SaintState,
  type Sail,
  type Opening,
} from '../shared/last-breath-saint.ts';
import { offset, bearing, sailContact } from '../shared/saint-floor.ts';
import { clamp, distance } from '../shared/geometry.ts';
import { HZ, type Vec } from '../shared/protocol.ts';

type Pen = Phaser.GameObjects.Graphics;
type Timer = (id: number, x: number, y: number, remaining: number) => void;
const ink = 0x101b25,
  linen = 0xf9e9c7,
  mint = 0x81f3d1,
  red = 0xff9878,
  gold = 0xffcf78;
const turn = Math.PI * 2;
function line(h: Pen, a: Vec, b: Vec, width: number, tint: number, alpha = 1) {
  h.lineStyle(width, tint, alpha).lineBetween(a.x, a.y, b.x, b.y);
}
function arc(
  h: Pen,
  p: Vec,
  d: number,
  start: number,
  sweep: number,
  width: number,
  tint: number,
  alpha = 1,
) {
  if (Math.abs(sweep) < 0.001) return;
  h.lineStyle(width, tint, alpha)
    .beginPath()
    .arc(p.x, p.y, d, start, start + sweep, sweep < 0)
    .strokePath();
}
function stroke(h: Pen, p: Vec, d: number, width: number, tint: number) {
  h.lineStyle(width + 3, ink, 0.85).strokeCircle(p.x, p.y, d);
  h.lineStyle(width, tint, 0.95).strokeCircle(p.x, p.y, d);
}
function arrow(h: Pen, p: Vec, a: number, d: number, tint: number) {
  const tip = offset(p, a, d * 0.42);
  for (const side of [-1, 1]) {
    const foot = offset(p, a + side * 2.34, d);
    line(h, foot, tip, 6, ink);
    line(h, foot, tip, 2.6, tint);
  }
}
function diamond(h: Pen, p: Vec, d: number, tint: number, on: boolean) {
  const { x, y } = p;
  for (const size of [d + 2, d, d - 2]) {
    if (size < 0.5) continue;
    h.fillStyle(size > d || (!on && size < d) ? ink : tint, 1)
      .fillTriangle(x - size, y, x, y - size, x + size, y)
      .fillTriangle(x - size, y, x, y + size, x + size, y);
  }
}
function dial(h: Pen, p: Vec, d: number, fraction: number, tint: number) {
  stroke(h, p, d, 1.4, tint);
  arc(h, p, d, -Math.PI / 2, turn * clamp(fraction, 0, 1), 4, tint);
}
export function saintFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  const m = cues.find((q): q is Mask => q.kind === 'raid-mask' && now < q.until);
  const open = cues.find((q): q is Opening => q.kind === 'raid-airway' && now < q.until);
  if (open && now - open.at < 12) return 6;
  if (m && now < m.release) {
    if (reduced) return 2;
    return now - m.at < r.warn ? 1 : m.release - now > 26 ? 2 : 3;
  }
  const wave = cues.find(
    (q): q is SaintState =>
      q.kind === 'raid-state' && q.style === 'exhale' && now >= q.at && now < q.at + 12,
  );
  if (wave) return 4;
  if (cues.some((q) => q.kind === 'raid-sail' && q.state === 'flying' && now < q.land)) return 5;
  if (open) return reduced || open.vented || open.until - now > 20 ? 7 : 6;
  if (m && m.gaspAt && !m.rescued && now >= m.gaspAt && now < m.closeAt) return 3;
  return m && now < m.release + 3 * r.wave ? 5 : 0;
}
function pump(h: Pen, p: RaidPad, m: Mask, now: number, draw: boolean, bright: boolean) {
  const tint = bright ? 0xffffff : mint;
  h.fillStyle(tint, bright ? 0.15 : 0.075).fillCircle(p.x, p.y, p.radius);
  stroke(h, p, p.radius, bright ? 4 : 2.5, tint);
  for (let i = 0; i < 12; i++) {
    const a = (turn * i) / 12;
    line(h, offset(p, a, p.radius - 11), offset(p, a, p.radius - 3), 2, tint);
  }
  // Spool and its free end. The little pennant is a suggested direction.
  h.fillStyle(ink, 0.94).fillCircle(p.x, p.y, 21);
  dial(h, p, 19, (m.release - now) / (m.release - m.at), linen);
  for (const d of [-8, 8]) line(h, { x: p.x - 9, y: p.y + d }, { x: p.x + 9, y: p.y + d }, 3, tint);
  for (const d of [-4, 0, 4])
    line(h, { x: p.x - 6, y: p.y + d + 1 }, { x: p.x + 6, y: p.y + d - 1 }, 2, tint);
  if (p.tip && draw) {
    const a = bearing(p, p.tip);
    for (let i = 31; i < r.draw - 12; i += 16)
      line(h, offset(p, a, i), offset(p, a, i + 8), 3, linen);
    arrow(h, offset(p, a, r.draw - 16), a, 10, tint);
    diamond(h, offset(p, a, r.draw), 8, linen, false);
  }
}
function airway(
  h: Pen,
  f: Pen,
  o: Opening,
  now: number,
  local: string,
  bright: boolean,
  reduced: boolean,
) {
  const tint = bright ? 0xffffff : mint,
    grip = o.grips.find((q) => q.owner === local);
  if (o.vented) {
    if (now - o.vented <= 18) {
      const d = reduced ? 106 : 74 + 3 * (now - o.vented);
      for (let i = 0; i < 12; i++) arrow(h, offset(o, (i * turn) / 12, d), (i * turn) / 12, 9, tint);
    }
    dial(h, o, 76, (o.until - now) / (o.until - o.at), gold);
    return;
  }
  // The two brass rims are the real limits of the turning annulus.
  h.lineStyle(r.gripOuter - r.gripInner, tint, 0.075).strokeCircle(
    o.x,
    o.y,
    (r.gripOuter + r.gripInner) / 2,
  );
  stroke(h, o, r.gripInner, 2, tint);
  dial(h, o, r.gripOuter, (o.until - now) / (o.until - o.at), gold);
  for (let n = 0; n < 16; n++) {
    const a = (n * turn) / 16;
    line(h, offset(o, a, 138), offset(o, a, n % 4 ? 132 : 124), n % 4 ? 1.5 : 4, linen);
  }
  const base = grip ? grip.angle - grip.turn : -Math.PI / 2,
    sign = grip?.turn ? Math.sign(grip.turn) : 0;
  for (const side of [-1, 1]) {
    if (sign && side !== sign) continue;
    arc(h, o, 105, base, side * r.twist, 6, ink);
    arc(h, o, 105, base, side * r.twist, 2.2, linen);
    arrow(h, offset(o, base + side * r.twist, 105), base + side * Math.PI, 12, gold);
    diamond(f, offset(o, base + side * r.twist, 127), 8, gold, false);
  }
  if (grip) {
    arc(f, o, 105, base, grip.turn, 6, tint);
    line(f, offset(o, grip.angle, 70), offset(o, grip.angle, 118), 3, tint);
    diamond(f, offset(o, grip.angle, 127), 7, tint, true);
  }
}
function sail(
  h: Pen,
  f: Pen,
  s: Sail,
  m: Mask,
  now: number,
  local: boolean,
  bright: boolean,
  reduced: boolean,
  crowd: boolean,
) {
  const face = bearing(s, s.end),
    len = distance(s, s.end),
    mid = offset(s, face, len / 2);
  const pinned = s.state !== 'drawing',
    flying = s.state === 'flying',
    tint = bright ? 0xffffff : local ? linen : mint;
  if (!pinned && !local) return;
  const axle = (along: number, across: number) =>
    offset(offset(s, face, along), face + Math.PI / 2, across);
  const alpha = crowd && !local ? 0.14 : 1;
  if (!pinned) {
    const goal = offset(s, face, r.draw);
    stroke(h, s, r.draw, 1.5, gold);
    line(h, s, s.end, 8, ink);
    line(h, s, s.end, 4, tint);
    line(h, s.end, goal, 1.8, gold);
    arrow(f, goal, face, 11, gold);
    return;
  }
  // Cloth stays inside the round caps of the intercepting shape.
  const flash = s.lastCatch > 0 && now - s.lastCatch < 7 && !reduced;
  line(h, s, s.end, 2 * r.sheet, ink, 0.65 * alpha);
  for (const p of [s, s.end]) h.fillStyle(ink, 0.65 * alpha).fillCircle(p.x, p.y, r.sheet);
  line(h, s, s.end, 2 * r.sheet, tint, (flash ? 0.52 : 0.22) * alpha);
  for (const p of [s, s.end])
    h.fillStyle(tint, (flash ? 0.52 : 0.22) * alpha).fillCircle(p.x, p.y, r.sheet);
  for (const side of [-1, 1])
    line(h, axle(0, side * r.sheet), axle(len, side * r.sheet), local ? 3 : 2, tint, 0.93 * alpha);
  arc(h, s, r.sheet, face + Math.PI / 2, Math.PI, 2, tint, alpha);
  arc(h, s.end, r.sheet, face - Math.PI / 2, Math.PI, 2, tint, alpha);
  if (!local && crowd) return;
  for (let i = 0; i < 6; i++) {
    const wave = reduced ? 0 : Math.sin((now - s.at) * 0.12 + i) * 2;
    const crest = axle(i * 24 + 12, 5 + wave);
    line(h, axle(i * 24, -14), crest, 2, tint, 0.68);
    line(h, crest, axle(i * 24 + 24, -14), 2, tint, 0.68);
  }
  for (const p of [s, s.end]) diamond(h, p, 9, tint, !flying);
  if (!local) return;
  const take = m.crazed ? 2 : 3;
  for (let i = 0; i < take; i++)
    diamond(f, { x: mid.x + 18 * (i - (take - 1) / 2), y: mid.y }, 7, gold, i < s.charge);
  if (flying || (s.charge && now <= m.lastSend)) {
    const a = bearing(mid, m);
    if (!flying)
      for (let d = 66; d < distance(mid, m) - 72; d += 18)
        line(h, offset(mid, a, d), offset(mid, a, d + 8), 2, gold, 0.65);
    arrow(f, offset(mid, a, 36), a, 10, gold);
    if (flying || m.crazed) arrow(f, offset(mid, a, 48), a, 10, gold);
  }
}
function breaths(
  h: Pen,
  waves: SaintState[],
  m: Mask,
  now: number,
  bright: boolean,
  reduced: boolean,
) {
  const warn = bright ? 0xfff8b3 : red,
    forward = waves.filter((w) => now < w.at);
  const next = forward[0];
  if (next) {
    for (const w of forward) {
      const d = 82 + w.index * 11;
      arc(h, w, d, w.gap + r.gap / 2, turn - r.gap, 6, ink, 0.88);
      arc(
        h,
        w,
        d,
        w.gap + r.gap / 2,
        turn - r.gap,
        w === next ? 3 : 2,
        w === next ? warn : linen,
        w === next ? 1 : 0.5,
      );
      if (w.reverse)
        for (const side of [-1, 1]) {
          const a = w.gap + side * (r.gap / 2 + 0.14);
          arrow(h, offset(m, a, d), a + Math.PI, 6, warn);
        }
    }
    for (const side of [-1, 1]) {
      const a = next.gap + (side * r.gap) / 2;
      line(h, offset(m, a, 76), offset(m, a, 225), 2, mint, 0.72);
    }
    arrow(h, offset(m, next.gap, 125), next.gap, 12, mint);
    if (now >= m.release - r.inhale) {
      const fraction = clamp(1 - (next.at - now) / (next.index ? r.wave : r.inhale), 0, 1);
      arc(h, m, 72, -Math.PI / 2, turn * fraction, 4, warn);
    }
  }
  if (now < m.release) {
    const inward = now >= m.at + r.warn;
    for (let n = 0; n < 9; n++) {
      const a = (n * turn) / 9;
      if (next && Math.cos(a - next.gap) > 0.74) continue;
      const d = 154 + (reduced || !inward ? 0 : 24 * (1 - ((now - m.at) % 28) / 28));
      arrow(h, offset(m, a, d), a + Math.PI, 8, linen);
      if (inward) arrow(h, offset(m, a, d + 14), a + Math.PI, 8, linen);
    }
  }
  // Double chevrons mark the turn radius before the first bead turns.
  // Follow the returning front without drawing phantom beads behind walls.
  for (const w of waves) {
    if (!w.reverse || now < w.halt - 36 || now >= w.returnAt) continue;
    const d = (Math.min(w.halt - w.at, w.returnAt - now) * r.speed) / HZ;
    if (d < 62) continue;
    for (let i = 0; i < 7; i++) {
      const a = w.gap + r.gap / 2 + ((turn - r.gap) * (i + 0.5)) / 7;
      arrow(h, offset(w, a, d), a + Math.PI, 7, warn);
      arrow(h, offset(w, a, d + 12), a + Math.PI, 7, warn);
    }
  }
}
// A ring around a survivor could read as immunity. Mark just the feet
// and use the same round caps as the pull test. The view rounds positions
// to quarter pixels, so leave a small margin at the edge.
export function saintFooting(cloth: readonly Sail[], feet: Vec, local: string, now: number) {
  let back: Vec | undefined;
  for (const s of cloth) {
    if (s.state !== 'rigged' || now < s.at || now >= s.until) continue;
    if (sailContact(feet, feet, s, s.end, r.sheet - 9.25) === 0) return 'under' as const;
    if (s.owner === local && !s.charge && distance(feet, s.end) <= 72)
      back = { x: (s.x + s.end.x) / 2, y: (s.y + s.end.y) / 2 };
  }
  return back;
}
export function drawSaint(
  h: Pen,
  f: Pen,
  cues: readonly RaidCue[],
  now: number,
  local: string,
  feet: Vec | undefined,
  bright: boolean,
  reduced: boolean,
  timer: Timer,
) {
  const m = cues.find((q): q is Mask => q.kind === 'raid-mask' && now < q.until);
  const o = cues.find((q): q is Opening => q.kind === 'raid-airway' && now < q.until);
  if (m) {
    const waves = cues.filter(
      (q): q is SaintState => q.kind === 'raid-state' && q.style === 'exhale' && now < q.until,
    );
    breaths(h, waves, m, now, bright, reduced);
    const cloth = cues.filter((q): q is Sail => q.kind === 'raid-sail' && now < q.until);
    const mine = cloth.find((s) => s.owner === local);
    for (const p of cues)
      if (p.kind === 'raid-pad' && p.style === 'shelter' && now < p.until)
        pump(h, p, m, now, !mine || (mine.state === 'drawing' && p.index === mine.pad), bright);
    for (const s of cloth)
      if (s !== mine) sail(h, f, s, m, now, false, bright, reduced, cloth.length > 5);
    if (mine) sail(h, f, mine, m, now, true, bright, reduced, false);
    if (feet && cloth.length) {
      const mark = saintFooting(cloth, feet, local, now);
      if (mark === 'under') {
        for (const a of [0, Math.PI]) {
          arc(f, feet, 15, a - 0.55, 1.1, 6, ink);
          arc(f, feet, 15, a - 0.55, 1.1, 2.5, bright ? 0xffffff : mint);
        }
      } else if (mark && now < m.release) {
        const a = bearing(feet, mark);
        arrow(f, offset(feet, a, 24), a, 9, bright ? 0xffffff : gold);
      }
    }
    const gasp = !!m.gaspAt && now >= m.gaspAt && now < m.closeAt;
    const lung = m.lungs.find((q) => q.owner === local);
    if (now < m.release || gasp) {
      const end = gasp ? m.closeAt : m.release;
      const left = end - now;
      if (lung && feet) {
        const fill = gasp ? lung.gasp / r.gaspAir : lung.air / r.air;
        const on = fill >= 1;
        const pos = { x: clamp(feet.x, 37, 1563), y: feet.y > 962 ? feet.y - 76 : feet.y + 27 };
        const tint = bright ? 0xffffff : on ? mint : gold;
        line(f, { x: pos.x - 25, y: pos.y }, { x: pos.x + 25, y: pos.y }, 10, ink);
        line(f, { x: pos.x - 23, y: pos.y }, { x: pos.x - 23 + 46 * fill, y: pos.y }, 5, tint);
        for (const side of [-1, 1]) {
          const x = pos.x + side * 31;
          diamond(f, { x, y: pos.y }, 5, tint, on);
        }
      }
      if (gasp && !m.rescued) {
        stroke(f, m, 69, 2, red);
        arc(f, m, 69, -Math.PI / 2, (turn * left) / (m.closeAt - m.gaspAt), 5, gold);
      }
      if (!gasp || !m.rescued) timer(m.id, m.x, m.y + 74, left);
    }
  }
  if (o) {
    airway(h, f, o, now, local, bright, reduced);
    timer(o.id, o.x + 62, o.y - 65, o.until - now);
  }
}
