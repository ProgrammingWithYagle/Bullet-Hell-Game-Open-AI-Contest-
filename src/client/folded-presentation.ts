import type Phaser from 'phaser';
import type { FoldedCue } from '../shared/folded-man.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const warning = 0xf0cf94, strike = 0xf1a484, seamInk = 0xc1b7f3, safe = 0xa9edc1;

function arrow(g: Graphics, from: Vec, to: Vec) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  g.lineStyle(2.5, safe, .93).lineBetween(from.x, from.y, to.x, to.y);
  for (const turn of [-.59, .59]) {
    g.lineBetween(to.x, to.y, to.x - 11 * Math.cos(angle + turn), to.y - 11 * Math.sin(angle + turn));
  }
}

function returnLine(g: Graphics, from: Vec, to: Vec) {
  const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
  for (let start = 4; start + 1 < length; start += 18) {
    const end = Math.min(length, start + 9);
    g.lineBetween(from.x + dx * start / length, from.y + dy * start / length,
      from.x + dx * end / length, from.y + dy * end / length);
  }
}

export function drawFoldedCue(g: Graphics, cue: FoldedCue, now: number, hitboxes: boolean) {
  if (now < (cue.style === 'fan' ? cue.bornAt : cue.at) || now >= cue.until) return;
  if (cue.style === 'stride') return;
  if (cue.style === 'opening') {
    g.lineStyle(3, safe, .98).strokeCircle(cue.x, cue.y, 75);
    for (const dy of [-85, -94]) g.lineStyle(4, safe, 1)
      .lineBetween(cue.x - 12, cue.y + dy, cue.x, cue.y + dy + 8)
      .lineBetween(cue.x, cue.y + dy + 8, cue.x + 12, cue.y + dy);
    return;
  }
  const live = now >= cue.at, ink = live ? strike : warning;
  for (const { bank, end } of cue.paths) {
    const reach = bank ?? end;
    g.lineStyle(hitboxes ? 10 : 2.4, ink, hitboxes ? .35 : live ? .57 : .85)
      .lineBetween(cue.origin.x, cue.origin.y, reach.x, reach.y);
    if (bank) {
      g.lineStyle(2.7, seamInk, live ? .68 : .97);
      returnLine(g, bank, end);
      g.fillStyle(seamInk, .98).fillCircle(bank.x, bank.y, 3.4);
    }
  }
  if (cue.seam) {
    const { from, to, safe: shelter } = cue.seam;
    g.lineStyle(9, seamInk, .22).lineBetween(from.x, from.y, to.x, to.y);
    g.lineStyle(2.6, seamInk, .99).lineBetween(from.x, from.y, to.x, to.y)
      .strokeCircle(from.x, from.y, 5).strokeCircle(to.x, to.y, 5);
    g.fillStyle(safe, live ? .19 : .07).fillCircle(shelter.x, shelter.y, cue.safeRadius);
    g.lineStyle(3, safe, 1).strokeCircle(shelter.x, shelter.y, cue.safeRadius);
    const angle = Math.atan2(to.y - from.y, to.x - from.x) - Math.PI / 2;
    arrow(g, { x: shelter.x + Math.cos(angle) * (cue.safeRadius + 18),
      y: shelter.y + Math.sin(angle) * (cue.safeRadius + 18) }, shelter);
  } else {
    g.lineStyle(2.5, safe, .93).strokeCircle(cue.flank.x, cue.flank.y, 12);
  }
}

export function foldedFrame(cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const folds = cues.filter((cue): cue is FoldedCue => cue.kind === 'endless-folded');
  const fan = folds.find(cue => cue.style === 'fan' && now >= cue.bornAt && now < cue.at + 7);
  if (fan) return now < fan.at ? now + 8 < fan.at ? 3 : 4 : now < fan.at + 3 ? 5 : 6;
  const stride = folds.find(cue => cue.style === 'stride' && cue.at <= now && now < cue.until);
  if (stride) return [1, 2, 1, 7][Math.floor((now - stride.at) / 6) % 4];
  return folds.some(cue => cue.style === 'opening' && cue.at <= now && now < cue.until) ? 6 : 0;
}
