import type { SignatureContext } from './boss-director.ts';
import { clamp, distance } from './geometry.ts';
import { angleTo, clearMothBody, flockAt, flyway, mothGlide, spot, walker, wingContact, wingCoordinates,
  type Flight } from './moth-flight.ts';
import { HZ, type Vec } from './protocol.ts';

export type MothSound = 'moths-inhale' | 'moths-flight' | 'moths-part' | 'moths-chorus' | 'moths-seal';
type Phrase = 'verse' | 'canon' | 'counter' | 'seal';
type Span = { kind: 'endless-moths'; id: number; at: number; until: number };
type Glide = Span & { style: 'glide'; from: Vec; to: Vec };
export type MothPass = Span & Flight & { style: Phrase; opens: number; closes: number; marked: number };
type Chorus = Span & Vec & { style: 'chorus'; count: number; multiplier: number };
export type MothCue = Glide | MothPass | Chorus;
export const isMothPass = (cue: MothCue): cue is MothPass => cue.style !== 'glide' && cue.style !== 'chorus';
type Actor = SignatureContext['targets'][number];
type Verse = { order: Phrase[]; index: number; chain: number; phase: number; side: number;
  target: string; axis: number; nextAt: number };
type Crossing = { side: number; last: Vec };
type Wave = { cue: MothPass; damage: number; hit: Set<string>; tracks: Map<string, Crossing>; earned: boolean };
const kind = 'endless-moths' as const;
const ticks = (seconds: number) => Math.ceil(seconds * HZ);
const eligible = (a: Actor) => !a.id.startsWith('retinue:') && !a.id.startsWith('decoy:') &&
  (!('connected' in a) || a.connected === true) && (!('status' in a) || a.status === 'active');

export const mothRules = { warning: 1.5, counterWarning: 1.7, rest: 1.1, reply: .48,
  openingSeconds: 3.4, bonus: [1.45, 1.58, 1.7], damage: 16, sealDamage: 20, phaseDamage: 1.5 } as const;

export class ChoirOfMoths {
  private serial = 0;
  private verse?: Verse;
  private wave?: Wave;
  private glide?: Glide;
  private chorus?: Chorus;
  nextSignatureAt = 0;

  reset(encounter: boolean) {
    this.verse = this.wave = this.glide = this.chorus = undefined;
    if (encounter) this.serial = 0;
    this.nextSignatureAt = 0;
  }

  get busy() { return !!this.verse; }

  multiplier(now: number) {
    return this.chorus && this.chorus.at <= now && now < this.chorus.until ? this.chorus.multiplier : 1;
  }

  cues(now: number) {
    return structuredClone([this.glide, this.wave?.cue, this.chorus]
      .filter((cue): cue is MothCue => !!cue && now < cue.until));
  }

  prepare(c: SignatureContext) {
    const lead = c.targets.find(eligible);
    if (!lead || clearMothBody(c, c.boss, c.boss)) return;
    const floor = mothGlide(c, lead, 1);
    if (floor) c.relocateBoss?.(floor);
  }

  cast(c: SignatureContext, selected: Vec) {
    if (this.busy) return;
    const actors = c.targets.filter(eligible);
    const target = actors.find(p => p === selected) ?? actors[0];
    if (!target) { this.nextSignatureAt = c.tick + ticks(.75); return; }
    const side = this.serial++ % 2 ? -1 : 1;
    const form = c.variant ?? (c.brutal ? 'brutal' : 'normal');
    const order: Phrase[] = ['verse'];
    if (c.phase >= 2) order.push('canon');
    if (form !== 'normal') order.push('counter');
    if (form === 'crazed') order.push('seal');
    const axis = angleTo(c.boss, target) + side * (c.phase % 2 ? .73 : Math.PI / 2);
    this.verse = { order, index: 0, chain: 0, phase: c.phase, side, target: target.id, axis, nextAt: c.tick };
    this.sing(c, this.verse);
  }

  private sing(c: SignatureContext, verse: Verse) {
    const style = verse.order[verse.index++];
    const actors = c.targets.filter(eligible);
    const lead = actors.find(a => a.id === verse.target) ?? actors[0];
    if (!style || !lead) {
      this.verse = undefined;
      this.nextSignatureAt = c.tick + ticks(mothRules.rest);
      return;
    }
    const counter = style === 'counter', seal = style === 'seal';
    const target = counter ? actors.find(a => a !== lead) ?? lead : lead;
    const turn = style === 'verse' ? 0 : style === 'canon' ? Math.PI / 2 : counter ? Math.PI : -.82;
    const bow = (8 + verse.phase * 2) * verse.side * (counter || seal ? -1 : 1);
    const path = flyway(c, target, verse.axis + turn * verse.side, bow, counter);
    if (!path) {
      verse.chain = 0;
      this.nextSignatureAt = verse.nextAt = c.tick + ticks(.72);
      return;
    }
    verse.axis = path.angle;
    const at = c.tick + ticks(counter || seal ? mothRules.counterWarning : mothRules.warning);
    const until = at + 100;
    // The second body has passed the full crossing width at +34.
    // Close before the third body can graze the far edge at +60.
    const cue: MothPass = { kind, style, id: c.id(), ...path, marked: c.tick, at, until,
      opens: seal ? 0 : at + 34, closes: seal ? 0 : at + 60 };
    const damage = ((seal ? mothRules.sealDamage : mothRules.damage) + verse.phase * mothRules.phaseDamage) * c.damageScale;
    this.wave = { cue, damage, hit: new Set(), tracks: new Map(), earned: false };
    this.nextSignatureAt = verse.nextAt = until + ticks(mothRules.reply);
    c.cueSound?.(seal ? 'moths-seal' : 'moths-inhale');
    const to = mothGlide(c, target, verse.side * (verse.index % 2 ? 1 : -1), path);
    if (to) {
      const speed = 166 * clamp(c.movementSpeedScale ?? 1, .85, 1.45);
      this.glide = { kind, style: 'glide', id: c.id(), from: spot(c.boss), to, at: c.tick + 1,
        until: c.tick + 1 + ticks(distance(c.boss, to) / speed) };
    }
  }

  private cross(c: SignatureContext, verse: Verse, wave: Wave) {
    const { cue } = wave;
    if (wave.earned || c.tick < cue.opens || c.tick >= cue.closes) return;
    const tracks = new Map<string, Crossing>();
    for (const p of c.targets) {
      if (!eligible(p) || wave.hit.has(p.id)) continue;
      const { u, v } = wingCoordinates(cue, p);
      if (Math.abs(u) > 20 || Math.abs(v) > 55) continue;
      const prior = wave.tracks.get(p.id);
      const continuous = prior && distance(prior.last, { x: p.oldX, y: p.oldY }) < .01;
      const side = Math.abs(v) >= 26 ? Math.sign(v) : 0;
      const start = continuous ? prior.side : side;
      if (!start) continue;
      if (side === -start) {
        wave.earned = true;
        const count = ++verse.chain;
        this.chorus = { kind, style: 'chorus', id: c.id(), ...spot(c.boss), count,
          multiplier: mothRules.bonus[count - 1], at: c.tick, until: c.tick + ticks(mothRules.openingSeconds) };
        c.cueSound?.('moths-chorus');
        return;
      }
      tracks.set(p.id, { side: start, last: spot(p) });
    }
    wave.tracks = tracks;
  }

  step(c: SignatureContext) {
    const verse = this.verse;
    if (!verse) return;
    const now = c.tick, glide = this.glide;
    if (glide && now >= glide.at) {
      const f = Math.min(1, (now - glide.at + 1) / (glide.until - glide.at));
      const p = { x: glide.from.x + (glide.to.x - glide.from.x) * f,
        y: glide.from.y + (glide.to.y - glide.from.y) * f };
      if (clearMothBody(c, c.boss, p)) Object.assign(c.boss, p);
      else this.glide = undefined;
      if (f >= 1) this.glide = undefined;
    }
    const wave = this.wave;
    if (wave) {
      const { cue, hit } = wave;
      if (now === cue.at) c.cueSound?.('moths-flight');
      if (now === cue.opens) c.cueSound?.('moths-part');
      if (now >= cue.until) {
        if (!wave.earned) verse.chain = 0;
        this.wave = undefined;
      } else if (now >= cue.at) {
        const flock = flockAt(cue, now - cue.at, cue.style === 'seal');
        for (const p of c.targets) {
          if (hit.has(p.id)) continue;
          const old = { x: p.oldX, y: p.oldY };
          const radius = 'radius' in p && typeof p.radius === 'number' ? p.radius : walker;
          if (flock.some(m => wingContact(old, p, m, radius))) {
            hit.add(p.id);
            c.damage(p.id, wave.damage);
          }
        }
        this.cross(c, verse, wave);
      }
    }
    if (now >= verse.nextAt) this.sing(c, verse);
  }
}
