import type Phaser from 'phaser';
import type { ForemanCue } from '../shared/cinder-foreman.ts';

type Graphics = Phaser.GameObjects.Graphics;
const heat = 0xeb9375, amber = 0xf1cc92, cold = 0xace4ce, neutral = 0xd4ceb4;

export function drawForemanCue(g: Graphics, front: Graphics, cue: ForemanCue, now: number) {
  if (now >= cue.until || cue.kind === 'district-foreman-beat' || cue.kind === 'district-foreman-walk') return;
  const { x, y } = cue;
  if (cue.kind === 'district-foreman-open') {
    if (now < cue.at) return;
    g.lineStyle(3, cold, .93).strokeCircle(x, y, 72);
    front.lineStyle(3, cold, .95).lineBetween(x - 12, y - 89, x, y - 78).lineBetween(x, y - 78, x + 12, y - 89);
    return;
  }
  if (cue.kind === 'district-foreman-valve') {
    const active = !cue.spent && now >= cue.at, ink = cue.spent ? cold : active ? amber : neutral;
    g.lineStyle(2.5, ink, .98).strokeCircle(x, y, cue.radius);
    const progress = Math.min(1, cue.progress / cue.required);
    if (active && progress > 0) front.lineStyle(4, cold, .98).beginPath().arc(x, y, cue.radius + 4,
      -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress).strokePath();
    if (cue.spent) front.lineStyle(3, cold, .98).lineBetween(x - 12, y + 2, x - 4, y + 10).lineBetween(x - 4, y + 10, x + 14, y - 10);
    return;
  }
  const active = !cue.spent && !cue.cold && cue.pulses.some(row => now >= row.at && now < row.until);
  const pending = !cue.spent && !cue.cold && (now < cue.lockAt || cue.pulses.some(row => now < row.at));
  const ink = cue.cold || cue.spent ? cold : active ? heat : pending ? amber : neutral;
  const alpha = active ? .34 : cue.cold ? .065 : pending ? .11 : .025;
  g.fillStyle(ink, alpha).fillCircle(x, y, cue.radius);
  g.lineStyle(active ? 4 : 2.4, ink, active || cue.cold || pending ? .98 : .45).strokeCircle(x, y, cue.radius);
  if (cue.cold || cue.spent) {
    g.lineStyle(3, cold, .96).lineBetween(x - 11, y, x - 3, y + 8).lineBetween(x - 3, y + 8, x + 13, y - 9);
  } else if (active || pending) {
    for (const offset of [-15, 0, 15]) {
      g.lineStyle(2.5, ink, .96).lineBetween(x + offset - 5, y + 3, x + offset, y - 4)
        .lineBetween(x + offset, y - 4, x + offset + 5, y + 3);
    }
  }
}

export function foremanFrame(cues: readonly {kind:string}[], now: number, reduced: boolean) {
  if (reduced) return 0;
  const visible = cues.filter((cue): cue is ForemanCue => cue.kind.startsWith('district-foreman-')).filter(cue => now < cue.until);
  const walk = visible.find(cue => cue.kind === 'district-foreman-walk');
  if (walk) return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/6)%4];
  if (visible.some(cue => cue.kind==='district-foreman-open')) return 6;
  if (visible.some(cue => cue.kind==='district-foreman-vent' && !cue.spent && cue.pulses.some(p=>p.at<=now&&now<p.at+8))) return 5;
  const beat = visible.find(cue => cue.kind === 'district-foreman-beat');
  return beat && now < beat.at ? now < beat.lockAt ? 3 : 4 : 0;
}
