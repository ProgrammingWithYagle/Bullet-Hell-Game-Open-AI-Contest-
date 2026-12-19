import type Phaser from 'phaser';
import type { GardenCue } from '../shared/plague-gardener.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const warning = 0xebd78b, strike = 0xe8996f, safe = 0xb1ebc6, dark = 0x1d2e25;

function arrow(g: Graphics, from: Vec, to: Vec) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.lineStyle(3, safe, .95).lineBetween(from.x, from.y, to.x, to.y);
  for (const turn of [-.6, .6]) {
    g.lineBetween(to.x, to.y, to.x - 11 * Math.cos(angle + turn), to.y - 11 * Math.sin(angle + turn));
  }
}

function cross(g: Graphics, x: number, y: number, radius: number) {
  g.lineBetween(x - radius, y, x + radius, y).lineBetween(x, y - radius, x, y + radius);
}

export function drawGardenCue(g: Graphics, front: Graphics, cue: GardenCue, now: number, hitboxes: boolean) {
  if (now < ('bornAt' in cue ? cue.bornAt : cue.at) || now >= cue.until) return;
  if (cue.kind === 'service-garden-root') {
    const color = cue.health > 0 ? warning : safe;
    g.lineStyle(2, color, .9).strokeCircle(cue.x, cue.y, cue.radius);
    for (let n = 0; n <= cue.index; n++) g.fillStyle(color, .95).fillCircle(cue.x - cue.index * 4 + n * 8, cue.y + cue.radius + 8, 2.7);
    if (cue.health > 0) {
      front.fillStyle(dark, .91).fillRect(cue.x - 24, cue.y - 37, 48, 6);
      front.fillStyle(color, 1).fillRect(cue.x - 24, cue.y - 37, 48 * cue.health / cue.maxHealth, 6);
    }
  } else if (cue.kind === 'service-garden-vine') {
    const { x1, y1, x2, y2, width } = cue, x = (x1 + x2) / 2, y = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy);
    const nx = -dy / length * width / 2, ny = dx / length * width / 2;
    const cut = cue.cutAt > 0 && now >= cue.cutAt, live = now >= cue.at && !cut;
    const ink = cut ? safe : live ? strike : warning;
    g.lineStyle(width, ink, live ? .65 : cut ? .25 : .16).lineBetween(x1, y1, x2, y2);
    g.lineStyle(2.5, ink, 1).lineBetween(x1 - nx, y1 - ny, x2 - nx, y2 - ny)
      .lineBetween(x1 + nx, y1 + ny, x2 + nx, y2 + ny)
      .strokeCircle(x1, y1, width / 2).strokeCircle(x2, y2, width / 2);
    if (cut) {
      for (const portion of [.24, .5, .76]) {
        g.lineStyle(3, safe, .97);
        cross(g, x1 + dx * portion, y1 + dy * portion, 7);
      }
    } else if (!live) {
      const projection = ((cue.escape.x - x1) * dx + (cue.escape.y - y1) * dy) / (length * length);
      arrow(g, { x: x1 + dx * projection, y: y1 + dy * projection }, cue.escape);
      for (const fraction of cue.style === 'row' ? [] : cue.style === 'fork' ? [.5] : [.37, .63])
        g.fillStyle(ink, 1).fillCircle(x1 + dx * fraction, y1 + dy * fraction, 4);
    }
    if (hitboxes) g.lineStyle(1, 0xffffff, .7).lineBetween(x1, y1, x2, y2).fillCircle(x, y, 2);
  } else if (cue.kind === 'service-garden-spore') {
    const live = now >= cue.at, ink = live ? strike : warning;
    g.fillStyle(ink, live ? .3 : .08).fillCircle(cue.x, cue.y, cue.radius);
    g.lineStyle(3.5, ink, 1).strokeCircle(cue.x, cue.y, cue.radius);
    for (let i = 0; i < 4; i++) {
      const x = cue.x + Math.cos(Math.PI * i / 2) * (cue.radius - 12);
      const y = cue.y + Math.sin(Math.PI * i / 2) * (cue.radius - 12);
      g.fillStyle(ink, 1).fillCircle(x, y, 3.5);
    }
    if (!live) arrow(g, cue, cue.escape);
  } else if (cue.kind === 'service-garden-bloom') {
    g.lineStyle(3, safe, .97).strokeCircle(cue.x, cue.y, 77);
    for (const dy of [-85, -94]) g.lineStyle(4, safe, 1).lineBetween(cue.x - 12, cue.y + dy, cue.x, cue.y + dy + 8)
      .lineBetween(cue.x, cue.y + dy + 8, cue.x + 12, cue.y + dy);
  }
}

export function gardenFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const garden = cues.filter((cue): cue is GardenCue => cue.kind.startsWith('service-garden-'));
  const hit = garden.find(cue => (cue.kind === 'service-garden-vine' && (!cue.cutAt || now < cue.cutAt) ||
    cue.kind === 'service-garden-spore') && now >= cue.at - 15 && now <= cue.at + 6);
  if (hit) return now >= hit.at ? (now - hit.at < 4 ? 5 : 6) : hit.at - now <= 7 ? 4 : 3;
  const stride = garden.find(cue => cue.kind === 'service-garden-walk' && cue.at <= now && now < cue.until);
  if (stride) return [0, 1, 7, 1][Math.floor((now - stride.at) / 5) % 4];
  return garden.some(cue => cue.kind === 'service-garden-bloom' && cue.at <= now && now < cue.until) ? 6 : 0;
}
