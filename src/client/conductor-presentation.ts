import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { keyBox, keyPoint, stampRadius } from '../shared/conductor-floor.ts';
import { countStamps, conductorRules, type ConductorCue } from '../shared/zero-hour-conductor.ts';
import type { Vec } from '../shared/protocol.ts';
import { HZ } from '../shared/protocol.ts';

type Pen = Phaser.GameObjects.Graphics;
const tau = 2 * Math.PI,
  ink = 0x151627;
const beat = Math.round(conductorRules.period * HZ);
function line(p: Pen, a: Vec, b: Vec) {
  p.lineBetween(a.x, a.y, b.x, b.y);
}
function dial(p: Pen, center: Vec, r: number, elapsed: number, color: number) {
  const a = -Math.PI / 2;
  p.lineStyle(6, ink, 0.86).strokeCircle(center.x, center.y, r);
  const turn = Math.min(1, Math.max(0, elapsed));
  if (turn > 0)
    p.lineStyle(3.5, color, 1)
      .beginPath()
      .arc(center.x, center.y, r, a, a + tau * turn)
      .strokePath();
}
function notch(p: Pen, center: Vec, d: number, color: number) {
  for (const side of [-1, 1]) {
    const a = { x: center.x - d, y: center.y - d * side },
      b = { x: center.x + d, y: center.y + d * side };
    line(p.lineStyle(6, ink, 0.88), a, b);
    line(p.lineStyle(3, color, 1), a, b);
  }
}
function pointNext(p: Pen, a: Vec, b: Vec, color: number) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x),
    x = Math.cos(angle),
    y = Math.sin(angle);
  const at = (r: number, t = 0) => ({ x: a.x + r * x - t * y, y: a.y + r * y + t * x });
  const tip = at(52);
  for (const width of [7, 3]) {
    p.lineStyle(width, width === 7 ? ink : color, 1);
    line(p, at(34), tip);
    line(p, at(42, 9), tip);
    line(p, at(42, -9), tip);
  }
}
export function drawConductorCue(
  h: Pen,
  f: Pen,
  q: ConductorCue,
  now: number,
  reduced: boolean,
  hitboxes: boolean,
  contrast: boolean,
  boss?: Vec,
) {
  if (now < q.at || now >= q.until) return;
  const light = contrast ? 0xffffff : 0xffdf9c,
    safe = contrast ? 0x82fffe : 0x92f1d4,
    harm = contrast ? 0xffad52 : 0xf5796e;
  if (q.kind === 'endless-ovation') {
    if (!boss) return;
    const r = 68,
      x = boss.x,
      y = boss.y;
    dial(h, boss, r, (q.until - now) / (q.until - q.at), safe);
    for (let i = 0; i < (q.perfect ? 4 : 3); i++) {
      const u = x + 16 * (i - (q.perfect ? 1.5 : 1));
      f.fillStyle(ink, 1)
        .fillCircle(u, y - r, 8)
        .fillStyle(light, 1)
        .fillCircle(u, y - r, 5);
    }
    return;
  }
  if (q.kind === 'endless-spotlight') {
    const { center: p, radius: r } = q;
    const live = now >= q.strike;
    h.fillStyle(harm, live ? 0.35 : 0.17).fillCircle(p.x, p.y, r);
    h.lineStyle(6, ink, 0.9).strokeCircle(p.x, p.y, r);
    h.lineStyle(contrast ? 4 : 2, harm, 1).strokeCircle(p.x, p.y, r);
    if (!live) dial(f, p, r + 5, (now - q.at) / (q.strike - q.at), light);
    if (hitboxes) f.lineStyle(1, 0xffffff, 0.95).strokeCircle(p.x, p.y, r + 9);
    notch(f, p, Math.min(9, r * 0.54), harm);
    return;
  }
  const { stage: s, order, index } = q;
  const done = index >= order.length;
  if (!done) {
    const step = order[index],
      strike = q.first + beat * index,
      start = index ? strike - beat : q.at;
    const progress = Math.min(1, (now - start) / (strike - start));
    for (let i = 0; i < 4; i++) {
      const shelter = i === step.lane,
        b = keyBox(s, i);
      const color = shelter ? safe : harm;
      h.fillStyle(color, shelter ? 0.12 : reduced ? 0.21 : 0.11 + 0.18 * progress).fillRect(
        b.x,
        b.y,
        b.width,
        b.height,
      );
      h.lineStyle(5, ink, 0.92).strokeRect(b.x, b.y, b.width, b.height);
      h.lineStyle(contrast ? 3 : 2, color, 1).strokeRect(b.x + 1, b.y + 1, b.width - 2, b.height - 2);
      if (!shelter) {
        for (const sign of [-1, 1]) notch(f, keyPoint(s, i, sign * (s.span - 16)), 7, harm);
        if (hitboxes)
          h.lineStyle(1, 0xffffff, 0.95).strokeRect(b.x - 9, b.y - 9, b.width + 18, b.height + 18);
      }
    }
    const a = step.center;
    h.fillStyle(ink, 0.52).fillCircle(a.x, a.y, stampRadius);
    f.lineStyle(7, ink, 0.94).strokeCircle(a.x, a.y, stampRadius);
    f.lineStyle(contrast ? 4 : 3, safe, 1).strokeCircle(a.x, a.y, stampRadius);
    dial(f, a, stampRadius + 7, progress, light);
    if (order[index + 1]) pointNext(f, a, order[index + 1].center, light);
  }
  // Four sockets at the foot of the podium. A check records a hit and a cross records a miss.
  if (!done || countStamps(q.mask) < conductorRules.need) {
    const anchor = now >= q.arrive && boss ? boss : q.landing;
    for (let i = 0; i < 4; i++) {
      const p = { x: anchor.x + 21 * (i - 1.5), y: anchor.y + 40 };
      f.fillStyle(ink, 1).fillCircle(p.x, p.y, 9);
      if (q.mask & (1 << i)) {
        f.lineStyle(3, safe, 1)
          .lineBetween(p.x - 5, p.y, p.x - 1, p.y + 4)
          .lineBetween(p.x - 1, p.y + 4, p.x + 5, p.y - 4);
      } else if (i < index) notch(f, p, 4, harm);
      else
        f.lineStyle(i === index ? 3 : 1.5, i === index ? light : 0xffffff, 0.96).strokeCircle(
          p.x,
          p.y,
          i === index ? 7 : 5,
        );
    }
  }
  if (now < q.arrive) {
    h.lineStyle(3, light, 0.94).strokeCircle(q.landing.x, q.landing.y, 58);
    line(h.lineStyle(2, light, 0.68), q.landing, q.finish);
    h.lineStyle(2, light, 0.94).strokeCircle(q.finish.x, q.finish.y, 6);
  }
}

export function conductorFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  let frame = 0;
  for (const q of cues) {
    if (!('until' in q) || now >= q.until || !('at' in q) || now < q.at) continue;
    if (q.kind === 'endless-ovation') return 6;
    if (q.kind === 'endless-count' || q.kind === 'endless-spotlight') {
      if (q.kind === 'endless-count' && q.index && now - (q.first + (q.index - 1) * beat) < 5) {
        frame = 4;
        continue;
      }
      const t = q.kind === 'endless-count' ? q.first + Math.min(3, q.index) * beat : q.strike;
      frame = now >= t ? (now - t < 5 ? 4 : 5) : t - now < 9 ? 3 : t - now < 22 ? 2 : 1;
    }
  }
  return frame;
}
