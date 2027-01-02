import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { HZ, type Vec } from '../shared/protocol.ts';
import type { CometCue } from '../shared/red-comet.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Label = (id: number, value: number, x: number, y: number) => void;
const amber = 0xf2c47e, red = 0xf98d77, green = 0xa6e8c2, violet = 0xd3bddf;
const paper = 0xfff7e4, dark = 0x1d1c21;

function line(graphics: Graphics, from: Vec, to: Vec) {
  graphics.lineBetween(from.x, from.y, to.x, to.y);
}

function dashed(graphics: Graphics, from: Vec, to: Vec, ink: number, step: number) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  for (let n = 0; n < length; n += step) {
    const a = n / length, b = Math.min(length, n + ink) / length;
    line(graphics, { x: from.x + a * dx, y: from.y + a * dy }, { x: from.x + b * dx, y: from.y + b * dy });
  }
}

function diamond(graphics: Graphics, x: number, y: number, size: number) {
  graphics.beginPath().moveTo(x, y - size).lineTo(x + size, y).lineTo(x, y + size)
    .lineTo(x - size, y).closePath().strokePath();
}

function chevron(graphics: Graphics, x: number, y: number, angle: number) {
  for (const back of [angle + 2.5, angle - 2.5]) {
    graphics.lineBetween(x, y, x + 13 * Math.cos(back), y + 13 * Math.sin(back));
  }
}

export function drawCometCue(floor: Graphics, marks: Graphics, cue: CometCue, now: number, contrast: boolean, label: Label) {
  if (now >= cue.until) return;
  if (cue.style === 'walk') {
    floor.lineStyle(1.2, contrast ? paper : amber, .46);
    dashed(floor, cue.from, cue.to, 2, 13);
    floor.strokeCircle(cue.to.x, cue.to.y, 8);
    return;
  }
  if (cue.style === 'refuge') {
    floor.fillStyle(dark, .86).fillCircle(cue.x, cue.y, cue.radius);
    marks.lineStyle(2.1, contrast ? paper : green, 1).strokeCircle(cue.x, cue.y, cue.radius);
    chevron(marks, cue.x, cue.y - 5, -Math.PI / 2);
    chevron(marks, cue.x, cue.y + 3, -Math.PI / 2);
    return;
  }
  if (cue.style === 'dispatch') {
    const ready = now >= cue.at, color = contrast ? paper : ready ? green : amber;
    floor.fillStyle(dark, .8).fillCircle(cue.x, cue.y, cue.radius);
    marks.lineStyle(2.2, color, ready ? 1 : .62).strokeCircle(cue.x, cue.y, cue.radius);
    if (cue.earned) {
      marks.lineBetween(cue.x - 8, cue.y + 1, cue.x - 2, cue.y + 7)
        .lineBetween(cue.x - 2, cue.y + 7, cue.x + 9, cue.y - 7);
    } else if (ready) {
      diamond(marks, cue.x, cue.y, 9);
      floor.fillStyle(dark, 1).fillRect(cue.x - 17, cue.y + cue.radius + 6, 34, 5);
      marks.fillStyle(color, 1).fillRect(cue.x - 17, cue.y + cue.radius + 6, 34 * cue.held / cue.required, 5);
    } else {
      marks.strokeRect(cue.x - 5, cue.y - 2, 10, 8);
      marks.beginPath().arc(cue.x, cue.y - 2, 4, Math.PI, 2 * Math.PI).strokePath();
    }
    return;
  }
  if (cue.style === 'opening') {
    marks.lineStyle(2.8, contrast ? paper : green, 1);
    chevron(marks, cue.x, cue.y - 76, Math.PI / 2);
    chevron(marks, cue.x, cue.y - 66, Math.PI / 2);
    label(cue.id, Math.ceil((cue.until - now) / HZ), cue.x, cue.y - 104);
    return;
  }
  const { from, to, laid } = cue;
  const color = contrast ? paper : cue.style === 'reserve' ? violet : amber;
  const pending = now < cue.at && !cue.cancelled;
  const moving = !pending && !cue.cancelled && now + 1 < cue.landsAt;
  if (pending || moving) {
    const fromHere = pending ? from : laid;
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    floor.lineStyle(2 * cue.radius, color, .09);
    line(floor, fromHere, to);
    floor.fillStyle(color, .09).fillCircle(to.x, to.y, cue.radius);
    marks.lineStyle(2.2, color, now + 17 < cue.at ? .65 : .96);
    dashed(marks, fromHere, to, cue.style === 'reserve' ? 4 : 11, 21);
    chevron(marks, to.x, to.y, angle);
    diamond(marks, to.x, to.y, cue.style === 'dash' ? 12 : 16);
    label(cue.id, cue.index, to.x, to.y - 28);
  }
  if (pending || Math.hypot(laid.x - from.x, laid.y - from.y) < .01) return;
  if (now < cue.coolsAt) {
    const live = contrast ? paper : red;
    floor.lineStyle(cue.width, live, contrast ? .34 : .24);
    line(floor, from, laid);
    floor.fillStyle(live, .23).fillCircle(from.x, from.y, cue.width / 2).fillCircle(laid.x, laid.y, cue.width / 2);
    marks.lineStyle(2.1, live, .94);
    line(marks, from, laid);
  } else {
    marks.lineStyle(2, contrast ? paper : green, .73);
    dashed(marks, from, laid, 4, 13);
  }
}

export function cometFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  for (const cue of cues) {
    if (cue.kind !== 'endless-comet' || cue.until <= now) continue;
    if ((cue.style === 'dash' || cue.style === 'return' || cue.style === 'reserve') && !cue.cancelled &&
        now >= cue.at && now < cue.landsAt) return now < cue.at + 5 ? 4 : 5;
  }
  if (cues.some(cue => cue.kind === 'endless-comet' && cue.style === 'opening' && now < cue.until)) return 6;
  if (cues.some(cue => cue.kind === 'endless-comet' &&
      (cue.style === 'dash' || cue.style === 'return' || cue.style === 'reserve') && cue.at > now)) return 3;
  return 0;
}
