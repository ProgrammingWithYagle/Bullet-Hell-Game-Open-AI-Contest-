import type Phaser from 'phaser';
import type { JudgeCue } from '../shared/vesper-judge.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const warning = 0xeac492, struck = 0xf09783, passage = 0xb0ebd1;

function chevron(g: Graphics, from: Vec, to: Vec, color: number, reach: number) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.lineStyle(3, color, 1);
  for (const turn of [-.55, .55]) g.lineBetween(to.x, to.y, to.x - reach * Math.cos(angle + turn), to.y - reach * Math.sin(angle + turn));
}

export function drawJudgeCue(g: Graphics, front: Graphics, cue: JudgeCue, now: number, hitboxes: boolean) {
  if (now >= cue.until || cue.kind === 'service-judge-walk') return;
  if (cue.kind === 'service-judge-open') {
    if (now < cue.at) return;
    g.lineStyle(3, passage, .94).strokeCircle(cue.x, cue.y, 76);
    for (const y of [cue.y - 83, cue.y - 94]) chevron(front, { x: cue.x, y: y - 15 }, { x: cue.x, y }, passage, 13);
    return;
  }
  if (now < cue.bornAt) return;
  const active = now >= cue.at, ink = active ? struck : warning;
  const [first, ...corners] = cue.outline;
  if (!first) return;
  g.fillStyle(ink, active ? .39 : .13).lineStyle(active ? 5 : 2.5, ink, .97);
  g.beginPath().moveTo(first.x, first.y);
  for (const corner of corners) g.lineTo(corner.x, corner.y);
  g.closePath().fillPath().strokePath();
  const { from, to, width } = cue.escape;
  if (!active) {
    const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
    const nx = -dy * width / (2 * length), ny = dx * width / (2 * length);
    g.lineStyle(2.2, passage, .9).lineBetween(from.x + nx, from.y + ny, to.x + nx, to.y + ny)
      .lineBetween(from.x - nx, from.y - ny, to.x - nx, to.y - ny).strokeCircle(to.x, to.y, width / 2);
    for (const step of [.38, .66, .92]) chevron(g, from, { x: from.x + dx * step, y: from.y + dy * step }, passage, 12);
    g.lineStyle(2, 0xeeddb8, .95).strokeCircle(cue.origin.x, cue.origin.y, 65);
  }
  if (hitboxes) g.fillStyle(0xffffff, .75).fillCircle(cue.line.x, cue.line.y, 3);
}

export function judgeFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const marks = cues.filter((cue): cue is JudgeCue => cue.kind.startsWith('service-judge-'));
  const cast = marks.find(cue => cue.kind === 'service-judge-verdict' && cue.bornAt <= now && now < cue.until);
  if (cast) return now < cast.at ? now + 10 < cast.at ? 3 : 4 : now < cast.at + 7 ? 5 : 6;
  const walk = marks.find(cue => cue.kind === 'service-judge-walk' && cue.at <= now && now < cue.until);
  if (walk) return [0, 1, 2, 1][Math.floor((now - walk.at) / 6) % 4];
  return marks.some(cue => cue.kind === 'service-judge-open' && cue.at <= now && now < cue.until) ? 6 : 0;
}
