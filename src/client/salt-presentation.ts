import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { Vec } from '../shared/protocol.ts';
import type { SaltBar } from '../shared/salt-floor.ts';
import { saltRules, type SaltCue } from '../shared/salt-patriarch.ts';

type Pen = Phaser.GameObjects.Graphics;
const ink = 0x100e22,
  ivory = 0xfff2d8,
  jade = 0x76f4ce,
  gold = 0xffce64,
  hot = 0xff6a53;
const tau = 2 * Math.PI;
const line = (g: Pen, a: Vec, b: Vec) => g.lineBetween(a.x, a.y, b.x, b.y);
const along = (p: Vec, a: number, d: number) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
const tween = (a: Vec, b: Vec, f: number) => ({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });

function dial(g: Pen, p: Vec, r: number, t: number, tone: number) {
  g.lineStyle(6, ink, 0.96).strokeCircle(p.x, p.y, r);
  g.lineStyle(3.5, tone, 1)
    .beginPath()
    .arc(p.x, p.y, r, -tau / 4, -tau / 4 + tau * Math.min(0.99999, Math.max(0, t)))
    .strokePath();
}
function cleave(f: Pen, p: Vec, d: number, tone: number) {
  for (const s of [-1, 1]) {
    const tail = along(p, d + Math.PI + s * 0.65, 11);
    line(f.lineStyle(5.5, ink, 1), tail, p);
    line(f.lineStyle(2.5, tone, 1), tail, p);
  }
}
function diamond(g: Pen, p: Vec, r: number, tone: number, solid: boolean) {
  const path = () =>
    g
      .beginPath()
      .moveTo(p.x, p.y - r)
      .lineTo(p.x + r * 0.72, p.y)
      .lineTo(p.x, p.y + r)
      .lineTo(p.x - r * 0.72, p.y)
      .lineTo(p.x, p.y - r);
  g.fillStyle(solid ? tone : ink, 1);
  path().fillPath();
  g.lineStyle(2, solid ? ink : tone, 1);
  path().strokePath();
}

// Treat the round tips as part of the damaging shape. On the warning the
// inset stroke grows along the floor. On contact the whole bar fills in.
function trace(
  h: Pen,
  bar: SaltBar,
  t: number,
  live: boolean,
  tone: number,
  hitboxes: boolean,
  contrast: boolean,
) {
  const { a, b, width } = bar,
    r = width / 2;
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const paint = (w: number, color: number, alpha: number) => {
    line(h.lineStyle(w, color, alpha), a, b);
    h.fillStyle(color, alpha)
      .fillCircle(a.x, a.y, w / 2)
      .fillCircle(b.x, b.y, w / 2);
  };
  paint(width + 3, ink, 0.64);
  paint(width, tone, live ? 0.87 : contrast ? 0.48 : 0.31);
  const middle = tween(a, b, 0.5);
  for (const tip of [a, b])
    line(h.lineStyle(live ? 4 : 2.5, live ? ink : ivory, 0.96), middle, tween(middle, tip, t));
  if (hitboxes || contrast) {
    for (const sign of [1, -1]) {
      const n = angle + (sign * Math.PI) / 2;
      line(h.lineStyle(1.6, ivory, 1), along(a, n, r), along(b, n, r));
    }
    for (const [p, dir] of [
      [a, angle + Math.PI],
      [b, angle],
    ] as const)
      h.beginPath()
        .arc(p.x, p.y, r, dir - Math.PI / 2, dir + Math.PI / 2)
        .strokePath();
  }
  for (const p of [a, b]) diamond(h, p, r * 0.63, ivory, live);
}

export function drawSaltCue(
  h: Pen,
  f: Pen,
  q: SaltCue,
  now: number,
  reduced: boolean,
  hitboxes: boolean,
  contrast: boolean,
  boss: Vec,
) {
  if (now < q.at || now >= q.until) return;
  const safe = contrast ? 0x78ffec : jade,
    light = contrast ? 0xffffff : ivory,
    warning = contrast ? 0xff5478 : hot;
  if (q.kind === 'district-salt-open') {
    dial(f, boss, 64, (q.until - now) / (q.until - q.at), gold);
    for (const angle of [0, 1, 2, 3].map((i) => ((i + 0.5) * tau) / 4))
      cleave(f, along(boss, angle, 53), angle + Math.PI, gold);
    if (now - q.at < 18) {
      const r = reduced ? 24 : 18 + (now - q.at) * 1.25;
      for (const sign of [-1, 1]) diamond(h, { x: q.pad.x + sign * r, y: q.pad.y }, 7, gold, true);
      h.lineStyle(4, gold, 1)
        .beginPath()
        .moveTo(q.pad.x - 11, q.pad.y)
        .lineTo(q.pad.x - 3, q.pad.y + 8)
        .lineTo(q.pad.x + 12, q.pad.y - 9)
        .strokePath();
    }
    return;
  }
  if (q.kind === 'district-salt-pillar') {
    if (now < q.arrive) {
      dial(h, q.landing, 24, (q.arrive - now) / (q.arrive - q.at), light);
      diamond(h, q.landing, 15, light, false);
    }
    // Show where the body reforms and where its stride will end.
    const start = now < q.arrive ? q.landing : boss;
    const n = Math.ceil(Math.hypot(start.x - q.end.x, start.y - q.end.y) / 19);
    for (let i = 1; i <= n; i++) diamond(h, tween(start, q.end, i / n), i === n ? 6 : 3, light, false);
    return;
  }
  const live = now >= q.strike;
  const k = Math.min(1, (now - q.at) / (q.strike - q.at));
  const flash = q.kind === 'district-salt-crystal' && live;
  for (const b of q.bars) trace(h, b, k, live, flash ? light : warning, hitboxes, contrast);
  if (q.kind === 'district-salt-crystal') {
    const p = q.center;
    if (!live) dial(f, p, 26, 1 - k, warning);
    for (const s of [-1, 1]) {
      const a = { x: p.x - 9, y: p.y - 9 * s },
        b = { x: p.x + 9, y: p.y + 9 * s };
      line(f.lineStyle(6, ink, 1), a, b);
      line(f.lineStyle(3, light, 1), a, b);
    }
    return;
  }
  // The stripes are the actual two thresholds. The arrows face both ways.
  const angle = q.axis === 'x' ? 0 : tau / 4;
  for (const p of q.pads) {
    const span = saltRules.halfPad;
    const spot = (x: number, y: number) =>
      q.axis === 'x' ? { x: p.x + x, y: p.y + y } : { x: p.x + y, y: p.y + x };
    line(h.lineStyle(44, safe, 0.13), spot(0, -span), spot(0, span));
    for (const sign of [-1, 1]) {
      const a = spot(sign * saltRules.across, -span),
        b = spot(sign * saltRules.across, span);
      line(h.lineStyle(5, ink, 0.9), a, b);
      line(h.lineStyle(contrast ? 3 : 2, safe, 1), a, b);
      for (const side of [-1, 1])
        cleave(f, spot(sign * 32, side * 46), angle + (sign < 0 ? Math.PI : 0), safe);
    }
    for (const side of [-1, 1]) {
      const pivot = spot(0, side * 76);
      if (!live) dial(h, pivot, 14, 1 - k, light);
      else h.fillStyle(ink, 0.9).fillCircle(pivot.x, pivot.y, 14);
      for (let i = 0; i < 3; i++) diamond(h, spot(0, side * 76 + 7 * (i - 1)), 4, safe, i < q.step);
    }
  }
}
export function saltFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  let frame = 0;
  for (const q of cues) {
    if (!('until' in q) || now >= q.until) continue;
    if (q.kind === 'district-salt-open') return 6;
    if (q.kind === 'district-salt-gates' || q.kind === 'district-salt-crystal') {
      if (now < q.strike) return q.strike - now <= 10 ? 3 : q.strike - now <= 24 ? 2 : 1;
      frame = now - q.strike < 6 ? 4 : 5;
    }
  }
  return frame;
}
