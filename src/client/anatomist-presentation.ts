import type Phaser from 'phaser';
import type { AnatomistCue } from '../shared/anatomist-calipers.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const chalk = 0xf3dfaa;
const warning = 0xf4ab83;
const open = 0xa5e3c3;

function arrow(g: Graphics, from: Vec, to: Vec, color: number) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.lineStyle(3, color, .95).lineBetween(from.x, from.y, to.x, to.y);
  for (const tilt of [-.65, .65]) g.lineBetween(to.x, to.y, to.x - Math.cos(angle + tilt) * 10, to.y - Math.sin(angle + tilt) * 10);
}

function cross(g: Graphics, x: number, y: number, radius: number, color: number) {
  g.lineStyle(3, color, 1).lineBetween(x - radius, y - radius, x + radius, y + radius)
    .lineBetween(x + radius, y - radius, x - radius, y + radius);
}

export function drawAnatomistCue(g: Graphics, cue: AnatomistCue, now: number, hitboxes: boolean) {
  if (now >= cue.until) return;
  const active = now >= cue.at;
  if (cue.style === 'mark') {
    if (!cue.radius) { g.lineStyle(2, chalk, .9).strokeCircle(cue.x, cue.y, 13); return; }
    const locked = now >= cue.lockAt;
    g.fillStyle(active ? warning : chalk, active ? .25 : .055).fillCircle(cue.x, cue.y, cue.radius);
    g.lineStyle(active ? 5 : 3, active ? warning : chalk, .97).strokeCircle(cue.x, cue.y, cue.radius);
    if (locked) cross(g, cue.x, cue.y, 9, chalk);
    else g.lineStyle(2, chalk, 1).strokeCircle(cue.x, cue.y, 11);
    if (locked && !active && cue.exit) {
      const angle = Math.atan2(cue.exit.y - cue.y, cue.exit.x - cue.x);
      arrow(g, { x: cue.x + Math.cos(angle) * (cue.radius - 15), y: cue.y + Math.sin(angle) * (cue.radius - 15) }, cue.exit, open);
    }
    if (hitboxes) g.lineStyle(1, 0xffffff, .7).strokeCircle(cue.x, cue.y, cue.radius);
  } else if (cue.style === 'ruling') {
    const { from, to, width } = cue;
    const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
    const nx = -dy / length * width / 2, ny = dx / length * width / 2;
    const ink = active ? warning : chalk;
    g.lineStyle(width, ink, active ? .6 : .18).lineBetween(from.x, from.y, to.x, to.y);
    g.fillStyle(ink, active ? .6 : .18).fillCircle(from.x, from.y, width / 2).fillCircle(to.x, to.y, width / 2);
    g.lineStyle(2, ink, .95).lineBetween(from.x + nx, from.y + ny, to.x + nx, to.y + ny)
      .lineBetween(from.x - nx, from.y - ny, to.x - nx, to.y - ny)
      .strokeCircle(from.x, from.y, width / 2).strokeCircle(to.x, to.y, width / 2);
    if (cue.reverse) {
      for (let px = 22; px < length - 12; px += 24) {
        g.fillStyle(ink, 1).fillCircle(from.x + dx * px / length, from.y + dy * px / length, 2.5);
      }
    } else if (hitboxes) g.lineStyle(1, 0xffffff, .7).lineBetween(from.x, from.y, to.x, to.y);
    if (!active) {
      const projection = ((cue.exit.x - from.x) * dx + (cue.exit.y - from.y) * dy) / (length * length);
      arrow(g, { x: from.x + dx * projection, y: from.y + dy * projection }, cue.exit, open);
    }
  } else if (cue.style === 'fan') {
    if (active) return;
    for (const shot of cue.spokes) g.lineStyle(2, warning, .88).lineBetween(cue.x, cue.y, shot.to.x, shot.to.y);
  } else if (cue.style === 'cancelled') {
    g.lineStyle(2, open, .95).strokeCircle(cue.x, cue.y, 17);
    cross(g, cue.x, cue.y, 7, open);
  } else if (cue.style === 'exposed') {
    g.lineStyle(3, open, 1).strokeCircle(cue.x, cue.y, 71);
    for (const dy of [-84, -94]) {
      g.lineStyle(4, open, 1).lineBetween(cue.x - 12, cue.y + dy, cue.x, cue.y + dy + 9)
        .lineBetween(cue.x, cue.y + dy + 9, cue.x + 12, cue.y + dy);
    }
  }
}

export function anatomistFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const current = cues.filter((cue): cue is AnatomistCue => cue.kind === 'service-anatomist');
  const strike = current.find(cue => (cue.style === 'mark' || cue.style === 'ruling' || cue.style === 'fan') &&
    now < Math.min(cue.until, cue.at + 7) && cue.at - now <= 15);
  if (strike) return now >= strike.at ? (now - strike.at < 4 ? 5 : 6) : strike.at - now < 7 ? 4 : 3;
  const stride = current.find(cue => cue.style === 'stride' && cue.at <= now && now < cue.until);
  if (stride) return [0, 1, 7, 1][Math.floor((now - stride.at) / 5) % 4];
  return current.some(cue => cue.style === 'exposed' && cue.at <= now && now < cue.until) ? 6 : 0;
}
