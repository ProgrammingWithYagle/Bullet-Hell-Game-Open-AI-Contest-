import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { isMothPass, type MothCue } from '../shared/choir-of-moths.ts';
import { flockAt, mothBody, ribbonPoint, wingPoint } from '../shared/moth-flight.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Paint = (id: number, point: Vec, frame: number, angle: number) => void;
function stroke(g: Graphics, a: Vec, b: Vec) { g.lineBetween(a.x, a.y, b.x, b.y); }

export function drawMothCue(floor: Graphics, marks: Graphics, cue: MothCue, now: number,
  reduced: boolean, hitboxes: boolean, contrast: boolean, paint: Paint) {
  const ivory = contrast ? 0xffffff : 0xffebbd, safe = contrast ? 0xffffff : 0x99e7cd;
  if (cue.style === 'glide') {
    floor.lineStyle(2, ivory, .35);
    stroke(floor, cue.from, cue.to);
    return;
  }
  if (cue.style === 'chorus') {
    const width = 82 * (cue.until - now) / (cue.until - cue.at);
    marks.lineStyle(3, safe, .95);
    for (const s of [-1, 1]) {
      const x = cue.x + s * 66;
      marks.lineBetween(x, cue.y - 30, x, cue.y + 30)
        .lineBetween(x, cue.y - 30, x - s * 11, cue.y - 30).lineBetween(x, cue.y + 30, x - s * 11, cue.y + 30);
    }
    marks.fillStyle(safe, .94).fillRect(cue.x - width / 2, cue.y + 65, width, 4);
    return;
  }
  const sealed = cue.style === 'seal', active = now >= cue.at;
  const open = !sealed && now >= cue.opens && now < cue.closes;
  const danger = contrast ? 0xffffff : sealed ? 0xff9f89 : 0xe7be9d;
  for (const lane of cue.lanes) {
    const point = (station: number) => ribbonPoint(cue, lane.shift, station);
    const start = lane.direction === 1 ? lane.first : lane.last;
    const end = lane.direction === 1 ? lane.last : lane.first;
    // Draw the polyline through every collision sample with one stroke per lane.
    const a = point(start);
    floor.lineStyle(active ? 2 : 3, danger, active ? .35 : .77).beginPath().moveTo(a.x, a.y);
    for (let i = start + lane.direction; i !== end + lane.direction; i += lane.direction) {
      const p = point(i);
      floor.lineTo(p.x, p.y);
    }
    floor.strokePath();
    for (let i = start + 7 * lane.direction; (end - i) * lane.direction > 0; i += 28 * lane.direction) {
      const p = point(i), q = point(i - lane.direction * 2);
      floor.lineStyle(2, danger, .76);
      for (const side of [-.65, .65])
        stroke(floor, p, { x: q.x + (p.y - q.y) * side, y: q.y - (p.x - q.x) * side });
    }
  }
  const at = (u: number, v: number) => wingPoint(cue, u, v);
  for (const side of [-1, 1]) {
    const base = at(0, side * 40);
    marks.lineStyle(4, 0x14181c, .95).strokeCircle(base.x, base.y, 12);
    marks.lineStyle(2, safe, 1).strokeCircle(base.x, base.y, 12);
    if (open) {
      stroke(marks, at(side * 20, -30), at(side * 20, 30));
      for (const sign of [-1, 1]) stroke(marks, at(11 * sign, 12 * side), at(0, 24 * side));
    }
  }
  if (!open) {
    marks.lineStyle(4, 0x17151a, .96);
    stroke(marks, at(-14, 0), at(14, 0));
    marks.lineStyle(2, sealed ? danger : ivory, .96);
    stroke(marks, at(-14, 0), at(14, 0));
    if (sealed) for (const s of [-1, 1]) stroke(marks, at(-12, -12 * s), at(12, 12 * s));
  }
  const limit = sealed ? cue.at : open ? cue.closes : cue.opens;
  if (now < limit) {
    const w = 18 * (limit - now) / (limit - (open ? cue.opens : cue.marked));
    marks.lineStyle(3, open ? safe : ivory, 1);
    stroke(marks, at(-w, 18), at(w, 18));
  }
  for (const m of flockAt(cue, now - cue.at, sealed)) {
    paint(-1 - m.index, m, reduced ? 0 : Math.floor((now - cue.at) / 3) % 8, m.heading + Math.PI / 2);
    if (hitboxes || contrast) marks.lineStyle(2, danger, .98).strokeCircle(m.x, m.y, mothBody);
  }
}

export function mothFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const active = cues.filter((c): c is MothCue => c.kind === 'endless-moths' && c.until > now);
  const pass = active.find(isMothPass);
  if (active.some(c => c.style === 'chorus' && now >= c.at && (!pass || pass.marked <= c.at))) return 6;
  if (!pass) return 0;
  if (now >= pass.at) return now - pass.at < 6 ? 4 : 5;
  if (now < pass.marked + 10) return 1;
  return pass.at - now <= 14 ? 3 : 2;
}
