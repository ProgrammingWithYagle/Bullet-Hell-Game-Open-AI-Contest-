import type Phaser from 'phaser';
import type { DistrictProp } from '../shared/district-director.ts';
import { alongCoffin, coffinShape, facingCoffin } from '../shared/pallbearer-floor.ts';
import type { PallbearerCue } from '../shared/pallbearer.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const oak = 0xd9c8a3, warned = 0xf0c080, impact = 0xe18d7a, passage = 0xb4e9d0;
const line = (g: Graphics, a: Vec, b: Vec) => g.lineBetween(a.x, a.y, b.x, b.y);
function arrow(g: Graphics, from: Vec, to: Vec, color: number) {
  const angle = facingCoffin(from, to);
  g.lineStyle(2.8, color, .96);
  for (const turn of [-.57, .57]) line(g, to, alongCoffin(to, angle + Math.PI + turn, 13));
}

export function drawPallbearerCue(
  g: Graphics, foreground: Graphics, cue: PallbearerCue | DistrictProp, now: number, coffinIntact: boolean, coffinRaised: boolean,
) {
  if (now >= cue.until || cue.kind === 'district-coffin-turn' || cue.kind === 'district-coffin-walk') return;
  if (cue.kind === 'district-prop') {
    if (cue.role !== 'coffin' || cue.health <= 0) return;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([front, side]) =>
      alongCoffin(alongCoffin(cue, cue.angle, front * cue.width / 2), cue.angle + Math.PI / 2, side * cue.height / 2));
    g.lineStyle(2, oak, .88).beginPath().moveTo(corners[0].x, corners[0].y);
    for (const corner of corners.slice(1)) g.lineTo(corner.x, corner.y);
    g.closePath().strokePath();
    if (coffinRaised) {
      const boss = alongCoffin(cue, cue.angle, -coffinShape.offset);
      g.lineStyle(2.6, oak, .92).beginPath().arc(boss.x, boss.y, 65, cue.angle - coffinShape.frontHalfAngle,
        cue.angle + coffinShape.frontHalfAngle).strokePath();
    }
    return;
  }
  if (cue.kind === 'district-coffin-open') {
    if (now < cue.at) return;
    g.lineStyle(3, cue.earned ? passage : oak, .93).strokeCircle(cue.x, cue.y, 68);
    if (cue.earned) {
      for (const height of [79, 90]) arrow(foreground, { x: cue.x, y: cue.y - height - 13 }, { x: cue.x, y: cue.y - height }, passage);
    }
    return;
  }
  if (now < cue.bornAt) return;
  const active = now >= cue.at, color = active ? impact : warned;
  if (cue.kind === 'district-coffin-fan') {
    if (active && now > cue.at + 7) return;
    for (const ray of cue.rays) {
      const shadow = coffinIntact ? ray.shadow : undefined;
      if (shadow) {
        line(g.lineStyle(2, oak, .28), shadow, ray.to);
        g.lineStyle(2.5, passage, .96).strokeCircle(shadow.x, shadow.y, 7);
      }
      line(g.lineStyle(active ? 4 : 2.4, color, .93), cue, shadow ?? ray.to);
    }
    return;
  }
  const radius = cue.radius, angle = facingCoffin(cue.from, cue.to);
  const normal = (p: Vec, side: number) => alongCoffin(p, angle + Math.PI / 2, radius * side);
  const alpha = active ? .23 : .13;
  line(g.lineStyle(radius * 2, color, alpha), cue.from, cue.to);
  g.fillStyle(color, alpha).fillCircle(cue.from.x, cue.from.y, radius).fillCircle(cue.to.x, cue.to.y, radius);
  g.lineStyle(2.5, color, .92);
  for (const side of [-1, 1]) line(g, normal(cue.from, side), normal(cue.to, side));
  g.beginPath().arc(cue.to.x, cue.to.y, radius, angle - Math.PI / 2, angle + Math.PI / 2).strokePath();
  g.beginPath().arc(cue.from.x, cue.from.y, radius, angle + Math.PI / 2, angle + Math.PI * 1.5).strokePath();
  arrow(g, cue.from, cue.to, color);
  if (!active) for (const exit of cue.exits) {
    line(g.lineStyle(2, passage, .88), exit.from, exit.to);
    arrow(g, exit.from, exit.to, passage);
  }
}

export function pallbearerFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const active = cues.filter((cue): cue is PallbearerCue => cue.kind.startsWith('district-coffin-'))
    .find(cue => now < cue.until);
  if (!active) return 0;
  if (active.kind === 'district-coffin-walk' || active.kind === 'district-coffin-turn') return [0, 1, 2, 1][Math.floor(Math.max(0, now - active.at) / 6) % 4];
  if (active.kind === 'district-coffin-open') return 6;
  return now < active.at ? now + 9 < active.at ? 3 : 4 : now < active.at + 9 ? 5 : 6;
}
