import type Phaser from 'phaser';
import type { ChoirCue, ChoirVoice } from '../shared/grave-choir.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Note = Extract<ChoirCue, { kind: 'service-choir-note' }>;
const tones = [0xf0ce91, 0xafd9ee, 0xe6b7e5];
const white = 0xf8eece, safe = 0xb4edd7, hot = 0xf2997c, ink = 0x182125;

function belongs(cue: { kind: string }): cue is ChoirCue { return cue.kind.startsWith('service-choir-'); }

function currentNote(cues: readonly { kind: string }[], id: number, now: number) {
  return cues.find((cue): cue is Note => belongs(cue) && cue.kind === 'service-choir-note' && cue.voiceId === id && now < cue.until);
}

function chevron(g: Graphics, from: Vec, to: Vec, ink: number, size = 10) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  for (const turn of [-.59, .59]) g.lineStyle(2.5, ink, .98)
    .lineBetween(to.x, to.y, to.x - size * Math.cos(angle + turn), to.y - size * Math.sin(angle + turn));
}

export function choirFrame(voice: ChoirVoice, cues: readonly { kind: string }[], now: number, reduced: boolean) {
  if (voice.health <= 0) return 7;
  if (reduced) return 0;
  const note = currentNote(cues, voice.id, now);
  if (note) return note.cutAt || now >= note.at + 7 ? 6 : now >= note.at ? 5 : note.at - now <= 9 ? 4 : 2;
  if (voice.moveUntil > now) return [0, 1, 3, 1][Math.floor(now / 6) % 4];
  return 0;
}

export function drawChoirCue(g: Graphics, front: Graphics, cue: ChoirCue, cues: readonly { kind: string }[], now: number, hitboxes: boolean) {
  if (now >= cue.until) return;
  if (cue.kind === 'service-choir-voice') {
    const { x, y, radius, health, maxHealth } = cue;
    const color = tones[cue.index];
    const note = currentNote(cues, cue.id, now);
    if (health > 0) {
      g.lineStyle(2, color, .94).strokeCircle(x, y, radius + 2);
      for (let dot = 0; dot <= cue.index; dot++) g.fillStyle(color, .99).fillCircle(x + (dot - cue.index / 2) * 8, y + radius + 9, 2.8);
      front.fillStyle(ink, .96).fillRect(x - 26, y - radius - 18, 52, 6);
      front.fillStyle(color, 1).fillRect(x - 26, y - radius - 18, 52 * health / maxHealth, 6);
      if (note && now < note.at && !note.cutAt) {
        const top = y - radius - 34;
        front.lineStyle(note.lead ? 2 : 1.2, white, 1).strokeRect(x - 26, top, 52, 8);
        front.fillStyle(white, 1).fillRect(x - 25, top + 2, 50 * note.interrupted / note.threshold, 4);
        if (note.lead) chevron(front, { x, y: top - 16 }, { x, y: top - 4 }, white, 9);
      }
    }
    if (hitboxes) g.lineStyle(1.2, white, .8).strokeCircle(x, y, radius);
    return;
  }
  if (cue.kind === 'service-choir-silence') {
    for (const voice of cues.filter(belongs)) {
      if (voice.kind !== 'service-choir-voice' || voice.health <= 0 || !cue.choir.includes(voice.id)) continue;
      g.lineStyle(3, safe, .98).strokeCircle(voice.x, voice.y, voice.radius + 13);
      for (const dy of [-80, -90]) chevron(front, { x: voice.x, y: voice.y + dy - 16 }, { x: voice.x, y: voice.y + dy }, safe, 12);
    }
    return;
  }
  if (now < cue.bornAt) return;
  const cut = cue.cutAt > 0, harm = now >= cue.at && !cut, color = cut ? safe : harm ? hot : tones[cue.index];
  for (const ray of cue.rays) {
    const { x1, y1, x2, y2, width } = ray;
    const dx = x2 - x1, dy = y2 - y1, length = Math.hypot(dx, dy);
    const nx = -dy / length * width / 2, ny = dx / length * width / 2;
    g.lineStyle(width, color, harm ? .59 : .16).lineBetween(x1, y1, x2, y2);
    g.lineStyle(2.2, color, .96).lineBetween(x1 + nx, y1 + ny, x2 + nx, y2 + ny)
      .lineBetween(x1 - nx, y1 - ny, x2 - nx, y2 - ny).strokeCircle(x2, y2, width / 2);
    if (cut) {
      const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
      g.lineStyle(3, safe, 1).lineBetween(x - 7, y - 7, x + 7, y + 7).lineBetween(x - 7, y + 7, x + 7, y - 7);
    }
    if (hitboxes) g.lineStyle(1, white, .7).lineBetween(x1, y1, x2, y2);
  }
  if (!harm && !cut) {
    g.lineStyle(2.5, safe, .96).strokeCircle(cue.escape.x, cue.escape.y, 11);
    const first = cue.rays[0], dx = first.x2 - first.x1, dy = first.y2 - first.y1;
    const t = Math.max(0, Math.min(1, ((cue.escape.x - first.x1) * dx + (cue.escape.y - first.y1) * dy) / (dx * dx + dy * dy)));
    chevron(g, { x: first.x1 + dx * t, y: first.y1 + dy * t }, cue.escape, safe);
  }
}
