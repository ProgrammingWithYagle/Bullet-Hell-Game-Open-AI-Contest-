import type Phaser from 'phaser';
import { abbessArcIsClear, ringRadius, type AbbessFloor, type AbbessRing } from '../shared/abbess-floor.ts';
import type { AbbessCue } from '../shared/red-abbess.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const mercy = 0xb5ead8, vigil = 0xebd5a0, ember = 0xee9b81, warn = 0xe9be9a;

function arrow(g: Graphics, a: Vec, b: Vec, ink: number, size = 9) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  g.lineStyle(2.5, ink, .95);
  for (const turn of [-.6, .6]) g.lineBetween(b.x, b.y, b.x - size * Math.cos(angle + turn), b.y - size * Math.sin(angle + turn));
}

function arc(g: Graphics, cue: AbbessRing, floor: AbbessFloor, radius: number, active: boolean) {
  const count = Math.max(24, Math.ceil(2 * Math.PI * radius / 18));
  let previous: Vec | undefined;
  for (let i = 0; i <= count; i++) {
    const angle = i * 2 * Math.PI / count;
    const point = { x: cue.x + radius * Math.cos(angle), y: cue.y + radius * Math.sin(angle) };
    if (!abbessArcIsClear(floor, cue, point, cue.width / 2)) { previous = undefined; continue; }
    if (previous && (active || i % 3 !== 0)) g.lineBetween(previous.x, previous.y, point.x, point.y);
    previous = point;
  }
}

export function drawAbbessCue(g: Graphics, front: Graphics, cue: AbbessCue, floor: AbbessFloor, now: number, hitboxes: boolean) {
  if (now >= cue.until || cue.kind === 'service-abbess-walk') return;
  if (cue.kind === 'service-abbess-refuge') {
    const { x, y, radius } = cue, ink = cue.role === 'mercy' ? mercy : vigil;
    if (now < cue.lockedAt && Math.hypot(x - cue.to.x, y - cue.to.y) > 12) {
      g.lineStyle(2, ink, .6).lineBetween(x, y, cue.to.x, cue.to.y);
      g.strokeCircle(cue.to.x, cue.to.y, radius);
      arrow(g, cue, cue.to, ink);
    }
    g.fillStyle(ink, .12).fillCircle(x, y, radius);
    g.lineStyle(3, ink, 1).strokeCircle(x, y, radius);
    if (cue.role === 'vigil') {
      g.lineStyle(1.4, ink, .86).strokeCircle(x, y, radius - 6);
      if (cue.progress > 0) g.lineStyle(5.5, cue.progress >= cue.required ? mercy : vigil, 1)
        .beginPath().arc(x, y, radius + 4, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * cue.progress / cue.required).strokePath();
    }
    return;
  }
  if (cue.kind === 'service-abbess-open') {
    if (now < cue.at) return;
    g.lineStyle(3, mercy, 1).strokeCircle(cue.x, cue.y, 77);
    for (const offset of [-87, -97]) arrow(front, { x: cue.x, y: cue.y + offset - 20 }, { x: cue.x, y: cue.y + offset }, mercy, 14);
    return;
  }
  if (now < cue.bornAt) return;
  const active = now >= cue.at, radius = ringRadius(cue, now);
  if (active) {
    g.lineStyle(cue.width, ember, .60);
    arc(g, cue, floor, radius, true);
    g.lineStyle(hitboxes ? 2 : 3, warn, .97);
    arc(g, cue, floor, radius, true);
    return;
  }
  g.lineStyle(2.3, warn, .84);
  arc(g, cue, floor, radius, false);
  g.lineStyle(2.3, warn, .39);
  arc(g, cue, floor, cue.end, false);
  const direction = cue.inner ? -1 : 1;
  for (const part of [.33, .63, .90]) {
    const forecast = cue.start + (cue.end - cue.start) * part;
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8, x = Math.cos(angle), y = Math.sin(angle);
      const rim = { x: cue.x + x * forecast, y: cue.y + y * forecast };
      const tail = { x: rim.x - direction * x * 15, y: rim.y - direction * y * 15 };
      if (abbessArcIsClear(floor, cue, rim, cue.width / 2) && abbessArcIsClear(floor, cue, tail, cue.width / 2)) arrow(g, tail, rim, warn);
    }
  }
}

export function abbessFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const marks = cues.filter((cue): cue is AbbessCue => cue.kind.startsWith('service-abbess-'));
  const wave = marks.find(cue => cue.kind === 'service-abbess-wave' && now >= cue.bornAt && now < cue.at + 10);
  if (wave) return now >= wave.at ? now < wave.at + 4 ? 5 : 6 : now + 10 < wave.at ? 3 : 4;
  const stride = marks.find(cue => cue.kind === 'service-abbess-walk' && cue.at <= now && now < cue.until);
  if (stride) return [1, 2, 1, 7][Math.floor((now - stride.at) / 6) % 4];
  return marks.some(cue => cue.kind === 'service-abbess-open' && cue.at <= now && now < cue.until) ? 6 : 0;
}
