import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { isTaxerPrint, type TaxerCue } from '../shared/memory-taxer.ts';
import { HZ, type Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Label = (id: number, value: number, x: number, y: number) => void;

function brackets(g: Graphics, { x, y }: Vec, r: number, tint: number) {
  g.lineStyle(3, tint, .9);
  for (const side of [-1, 1]) {
    const edge = x + side * r, tip = edge - side * 7;
    g.lineBetween(edge, y - r, edge, y + r)
      .lineBetween(edge, y - r, tip, y - r)
      .lineBetween(edge, y + r, tip, y + r);
  }
}

function portraitShape(g: Graphics, { x, y }: Vec, page: number) {
  const mark = 7;
  if (page === 0) g.strokeCircle(x, y, mark);
  else if (page === 1) g.strokeRect(x - mark, y - mark, mark * 2, mark * 2);
  else g.strokeTriangle(x, y - mark - 1, x - mark - 1, y + mark, x + mark + 1, y + mark);
}

export function drawTaxerCue(floor: Graphics, marks: Graphics, cue: TaxerCue, now: number, contrast: boolean, label: Label) {
  const safe = contrast ? 0xffffff : 0xa3dfbb;
  if (cue.style === 'walk') {
    const { from, to } = cue;
    floor.lineStyle(2, contrast ? 0xffffff : 0xc7c4a4, .43).lineBetween(from.x, from.y, to.x, to.y)
      .strokeRect(to.x - 7, to.y - 7, 14, 14);
    return;
  }
  if (cue.style === 'opening') {
    const remaining = (cue.until - now) / (cue.until - cue.at);
    brackets(marks, cue, 64, safe);
    marks.fillStyle(safe, .8).fillRect(cue.x - 31, cue.y + 72, 62 * remaining, 3);
    return;
  }
  const live = cue.at <= now;
  const danger = contrast ? 0xffffff : live ? 0xf99579 : cue.style === 'recount' || cue.style === 'blank' ? 0xe1a6dd : 0xe8ce87;
  brackets(marks, cue.exit, 11, safe);
  if (cue.style === 'blank') {
    floor.fillStyle(danger, live ? .28 : .09).fillCircle(cue.x, cue.y, cue.radius);
    marks.lineStyle(3, danger, .9).strokeCircle(cue.x, cue.y, cue.radius)
      .lineBetween(cue.x - 11, cue.y - 11, cue.x + 11, cue.y + 11)
      .lineBetween(cue.x + 11, cue.y - 11, cue.x - 11, cue.y + 11);
    if (!live) label(cue.id, Math.ceil((cue.at - now) / HZ), cue.x, cue.y - cue.radius - 13);
    return;
  }
  const { from, to, width } = cue;
  floor.lineStyle(width, danger, live ? .27 : .10).lineBetween(from.x, from.y, to.x, to.y)
    .fillStyle(danger, live ? .27 : .10).fillCircle(from.x, from.y, width / 2).fillCircle(to.x, to.y, width / 2);
  const dx = to.x - from.x, dy = to.y - from.y, span = Math.hypot(dx, dy);
  const nx = -dy / span * width / 2, ny = dx / span * width / 2;
  const beat = cue.style === 'entry' ? span : cue.style === 'turn' ? 31 : 17;
  marks.lineStyle(live ? 3 : 2, danger, .86);
  for (const side of [-1, 1]) for (let length = 0; length < span; length += beat) {
    const start = length / span, end = Math.min(span, length + beat * (cue.style === 'entry' ? 1 : .62)) / span;
    marks.lineBetween(from.x + dx * start + nx * side, from.y + dy * start + ny * side,
      from.x + dx * end + nx * side, from.y + dy * end + ny * side);
  }
  for (const portrait of cue.portraits) {
    const { x, y, radius, id, page } = portrait;
    const requested = now >= cue.readAt && cue.requested === page;
    const tint = requested ? safe : contrast ? 0xffffff : 0xe9dcb8;
    floor.fillStyle(tint, requested ? .19 : .04).fillCircle(x, y, radius);
    marks.lineStyle(requested ? 3 : 2, tint, .95).strokeCircle(x, y, radius);
    portraitShape(marks, portrait, page);
    if (requested) brackets(marks, portrait, radius + 5, safe);
    label(id, page + 1, x, y + radius + 13);
    if (requested && !live) label(cue.id, Math.ceil((cue.at - now) / HZ), x, y - radius - 15);
  }
}

export function taxerFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const active = cues.filter((cue): cue is TaxerCue => cue.kind === 'endless-taxer' && now < cue.until);
  const pressing = active.find(cue => isTaxerPrint(cue) || cue.style === 'blank');
  if (pressing) {
    if (now >= pressing.at) return now - pressing.at < 6 ? 4 : 5;
    return pressing.at - now <= 15 || pressing.style === 'blank' ? 3 : 2;
  }
  if (active.some(cue => cue.style === 'opening')) return 6;
  if (active.some(cue => cue.style === 'walk')) return Math.floor(now / 6) % 2;
  return 0;
}
