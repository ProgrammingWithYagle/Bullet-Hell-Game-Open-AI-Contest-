import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { LeviathanCue } from '../shared/ossuary-leviathan.ts';
import { HZ, type Vec } from '../shared/protocol.ts';
import type { RaidProp } from '../shared/raid-director.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Label = (id: number, x: number, y: number, value: number) => void;
type Spine = Extract<LeviathanCue, { style: 'spine' }>;
type Strike = Extract<LeviathanCue, { warnAt: number }>;

export function leviathanPose(cues: readonly BossCue[], now: number, reduced: boolean) {
  const spine = cues.find((cue): cue is Spine => cue.kind === 'raid-leviathan' && cue.style === 'spine');
  const head = spine?.points.at(-1);
  const flip = !!spine && !!head && spine.next.x < head.x;
  if (reduced || !spine) return { frame: 0, flip };
  const active = cues.find((cue): cue is LeviathanCue => cue.kind === 'raid-leviathan' && cue.style !== 'spine' &&
    now >= cue.at && now < cue.until && !('cancelled' in cue && cue.cancelled));
  if (active) return { frame: active.style === 'opening' ? 6 : 4, flip };
  const warning = cues.find((cue): cue is Strike => cue.kind === 'raid-leviathan' && 'warnAt' in cue &&
    !cue.cancelled && now >= cue.warnAt && now < cue.at);
  if (warning) return { frame: warning.at - now <= 12 ? 5 : 2, flip };
  return { frame: spine.speed > 0 ? Math.floor(now / 7) % 2 : 0, flip };
}

function capsule(graphics: Graphics, a: Vec, b: Vec, radius: number, color: number, alpha: number) {
  graphics.lineStyle(radius * 2, color, alpha).lineBetween(a.x, a.y, b.x, b.y);
  graphics.fillStyle(color, alpha).fillCircle(a.x, a.y, radius).fillCircle(b.x, b.y, radius);
}

function cross(graphics: Graphics, x: number, y: number, size: number) {
  graphics.lineBetween(x - size, y - size, x + size, y + size).lineBetween(x - size, y + size, x + size, y - size);
}

function drawSpine(g: Graphics, cue: Spine, now: number, contrast: boolean, hitboxes: boolean) {
  const live = now >= cue.dangerAt && now < cue.dangerUntil;
  const waiting = now < cue.dangerAt;
  const edge = contrast ? 0xffffff : live ? 0xe8a992 : waiting ? 0xe8ce92 : 0x9baead;
  const center = cue.points[4], head = cue.points.at(-1)!;
  if (live || waiting || hitboxes) {
    g.lineStyle(hitboxes ? 3 : 2, edge, live || hitboxes ? .9 : .6).strokeCircle(center.x, center.y, cue.centerRadius);
    for (const [i, p] of cue.points.entries()) {
      if (!i) continue;
      capsule(g, cue.points[i - 1], p, cue.bodyRadius, edge, live ? .12 : .04);
    }
  }
  g.lineStyle(live ? 4 : 2, edge, live ? .88 : .55).beginPath().moveTo(cue.points[0].x, cue.points[0].y);
  for (const point of cue.points.slice(1)) g.lineTo(point.x, point.y);
  g.strokePath();
  const direction = Math.atan2(cue.next.y - head.y, cue.next.x - head.x);
  const x = Math.cos(direction), y = Math.sin(direction);
  for (const n of [8, 18]) {
    const a = head.x + x * n, b = head.y + y * n;
    g.lineBetween(a - x * 10 + y * 7, b - y * 10 - x * 7, a, b)
      .lineBetween(a, b, a - x * 10 - y * 7, b - y * 10 + x * 7);
  }
}

export function drawLeviathan(g: Graphics, edge: Graphics, cue: LeviathanCue, now: number, contrast: boolean, hitboxes: boolean, label: Label) {
  if (cue.style === 'spine') { drawSpine(g, cue, now, contrast, hitboxes); return; }
  if (cue.style === 'opening') {
    const tint = contrast ? 0xffffff : 0x94e7bc;
    edge.lineStyle(3, tint, .93).strokeCircle(cue.x, cue.y, cue.radius + 6).strokeCircle(cue.x, cue.y, cue.radius + 12);
    label(cue.id, cue.x, cue.y - cue.radius - 25, Math.ceil((cue.until - now) / HZ));
    return;
  }
  const { from, to, radius, refuge, style } = cue;
  const x = (from.x + to.x) / 2, y = (from.y + to.y) / 2;
  if (cue.cancelled) {
    edge.lineStyle(3, contrast ? 0xffffff : 0xbfe7cb, .75);
    cross(edge, x, y, 9);
    return;
  }
  const live = now >= cue.at;
  const tint = contrast ? 0xffffff : style === 'tail' ? 0xe5a6ff : live ? 0xffab8b : 0xf6de9b;
  capsule(g, from, to, radius, tint, live ? .32 : .1);
  const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy);
  edge.lineStyle(live ? 4 : 2, tint, .92);
  for (let at = 0; at < length; at += 19) {
    const start = at / length, end = Math.min(at + 12, length) / length;
    edge.lineBetween(from.x + dx * start, from.y + dy * start, from.x + dx * end, from.y + dy * end);
  }
  if (style === 'tail' || style === 'reply') {
    for (const offset of style === 'tail' ? [-10, 10] : [0]) {
      const a = x + dx * offset / length, b = y + dy * offset / length;
      edge.beginPath().moveTo(a, b - 8).lineTo(a + 7, b).lineTo(a, b + 8).lineTo(a - 7, b).closePath().strokePath();
    }
  }
  edge.lineStyle(3, contrast ? 0xffffff : 0xa6ecc7, .95)
    .lineBetween(refuge.x - 15, refuge.y - 12, refuge.x - 15, refuge.y + 12)
    .lineBetween(refuge.x + 15, refuge.y - 12, refuge.x + 15, refuge.y + 12)
    .strokeCircle(refuge.x, refuge.y, 4);
  if (!live) label(cue.id, refuge.x, refuge.y - 24, Math.ceil((cue.at - now) / HZ));
}

export function drawLeviathanRib(g: Graphics, cue: RaidProp, now: number, contrast: boolean, label: Label) {
  const r = cue.radius;
  const tone = contrast ? 0xffffff : cue.health <= 0 ? 0x9bd9c2 : cue.active ? 0xffd885 : 0xb2b7a9;
  g.lineStyle(cue.active ? 4 : 2, tone, cue.active || cue.health <= 0 ? .96 : now < cue.at ? .5 : .28);
  if (cue.health <= 0) cross(g, cue.x, cue.y, 9);
  else {
    g.strokeCircle(cue.x, cue.y, r);
    if (cue.active) {
      g.beginPath().arc(cue.x, cue.y, r + 6, -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * cue.health / cue.maxHealth).strokePath();
    }
  }
  label(cue.id, cue.x, cue.y + r + 12, cue.index + 1);
}
