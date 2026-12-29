import type { SignatureContext } from './boss-director.ts';
import type { RaidPad } from './raid-director.ts';
import { distance } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { bearing, offset, saintSize, saintStation, sailContact, type Chapel } from './saint-floor.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';

const ticks = (s: number) => Math.round(HZ * s);
export const saintRules = {
  ...saintSize,
  cycle: ticks(14),
  warn: ticks(1.8),
  inhale: ticks(3),
  wave: ticks(1.2),
  pull: 45,
  air: 120,
  gaspAir: 96,
  gasp: ticks(8),
  close: ticks(10.8),
  flight: ticks(1),
  opening: 1.6,
  gripInner: 62,
  gripOuter: 140,
  twist: Math.PI / 2,
  ventPerWave: 0.006,
  speed: 90,
  damage: 13,
  miss: 20,
  turn: ticks(3.2),
  pause: ticks(0.4),
};
const r = saintRules;
type Life = { id: number; at: number; until: number };
export type SaintState = Life &
  Vec & {
    kind: 'raid-state';
    style: 'breath' | 'exhale';
    index: number;
    emitted: boolean;
    gap: number;
    count: number;
    halt: number;
    reverse: number;
    returnAt: number;
  };
export type Lung = { owner: string; air: number; gasp: number };
export type Mask = Life &
  Vec & {
    kind: 'raid-mask';
    release: number;
    gaspAt: number;
    closeAt: number;
    lastSend: number;
    lungs: Lung[];
    rescued: boolean;
    crazed: boolean;
    openUntil: number;
    openedAt: number;
  };
export type Sail = Life &
  Vec & {
    kind: 'raid-sail';
    owner: string;
    end: Vec;
    pad: number;
    state: 'drawing' | 'rigged' | 'flying';
    charge: number;
    caught: number;
    lastCatch: number;
    sent: number;
    land: number;
  };
export type Grip = { owner: string; angle: number; turn: number };
export type Opening = Life &
  Vec & {
    kind: 'raid-airway';
    course: number;
    charge: number;
    grips: Grip[];
    vented: number;
  };
export type SaintCue = SaintState | Mask | Sail | Opening;
export type SaintSound =
  | 'saint-inhale'
  | 'saint-pull'
  | 'saint-wave'
  | 'saint-rig'
  | 'saint-catch'
  | 'saint-send'
  | 'saint-open'
  | 'saint-turn'
  | 'saint-gasp'
  | 'saint-air'
  | 'saint-vent';
type Bead = { wave: SaintState; vx: number; vy: number };
type Sheet = { sail: Sail; bits: number; dx: number; dy: number };
type Catch = { time: number; sheets: Sheet[]; wave: number };
type Course = {
  mask: Mask;
  breath: SaintState;
  pads: RaidPad[];
  waves: SaintState[];
  sheets: Sheet[];
  last: number;
  held: Set<string>;
  beads: Map<number, Bead>;
  sounds: Set<SaintSound>;
  lost: Set<string>;
  vented: number;
};
const person = (p: { id: string; connected?: boolean }) =>
  !p.id.startsWith('retinue:') && p.connected !== false;
const position = ({ x, y }: Vec) => ({ x, y });
const tau = 2 * Math.PI;

// Put an actual bead on both pulley lines. Replacing the nearest unused
// heading keeps the telegraphed open arc empty without adding any shots.
export function saintHeadings(w: SaintState, pads: readonly Vec[]) {
  const start = w.gap + r.gap / 2,
    stride = (tau - r.gap) / w.count;
  const headings = Array.from(
    { length: w.count },
    (_, i) => start + (i + [0.5, 0.78, 0.22][w.index]) * stride,
  );
  const used = new Set<number>();
  for (const p of pads) {
    const aim = start + ((((bearing(w, p) - start) % tau) + tau) % tau);
    if (aim > start + tau - r.gap) continue;
    let near = -1,
      d = Infinity;
    headings.forEach((angle, i) => {
      if (!used.has(i) && Math.abs(angle - aim) < d) {
        near = i;
        d = Math.abs(angle - aim);
      }
    });
    if (near !== -1) {
      headings[near] = aim;
      used.add(near);
    }
  }
  return headings;
}

export class LastBreathSaint {
  private chapel?: Chapel;
  private course?: Course;
  private opening?: Opening;
  private serial = 0;
  private valveTick = -1;
  get busy() {
    return !!this.course;
  }
  get releaseAt() {
    const g = this.course;
    if (!g) return 0;
    return [g.breath.at, ...g.waves.map((w) => w.at), g.mask.gaspAt].find((at) => at >= g.last) ?? 0;
  }
  bodyMultiplier(now: number) {
    return this.opening && now < this.opening.until ? r.opening : 1;
  }
  reset(encounter: boolean) {
    this.course = undefined;
    this.opening = undefined;
    this.valveTick = -1;
    if (encounter) {
      this.chapel = undefined;
      this.serial = 0;
    }
  }
  interrupt(c: SignatureContext) {
    if (this.course) this.clear(c, this.course);
    this.reset(false);
  }
  prepare(c: SignatureContext) {
    if (this.chapel) return;
    this.chapel = saintStation(c, c.targets.find(person) ?? c.targets[0] ?? c.boss);
    if (c.relocateBoss) c.relocateBoss(this.chapel.body);
    else Object.assign(c.boss, this.chapel.body);
  }
  cues(now: number) {
    const cues: (SaintCue | RaidPad)[] = [];
    const g = this.course;
    if (g && now < g.mask.until) {
      cues.push(g.mask);
      if (now < g.breath.until) cues.push(g.breath, ...g.pads);
      for (const w of g.waves) if (now < w.until) cues.push(w);
      for (const { sail } of g.sheets) if (now < sail.until) cues.push(sail);
    }
    if (this.opening && now < this.opening.until) cues.push(this.opening);
    return cues;
  }
  begin(c: SignatureContext) {
    if (this.course) return this.course.mask.until;
    this.prepare(c);
    const { gap, pumps } = this.chapel!,
      origin = position(c.boss),
      start = c.tick,
      at = start + r.warn,
      release = at + r.inhale,
      until = start + r.cycle;
    const gasp = c.brutal || c.phase >= 2,
      crazed = c.variant === 'crazed',
      hand = this.serial++ % 2 ? 1 : -1;
    const mask: Mask = {
      kind: 'raid-mask',
      id: c.id(),
      ...origin,
      at: start,
      until,
      release,
      gaspAt: gasp ? start + r.gasp : 0,
      closeAt: gasp ? start + r.close : 0,
      rescued: false,
      crazed,
      lastSend: until - r.flight - 1,
      lungs: c.targets.filter(person).map((p) => ({ owner: p.id, air: 0, gasp: 0 })),
      openUntil: this.opening?.until ?? 0,
      openedAt: this.opening?.at ?? 0,
    };
    const breath: SaintState = {
      kind: 'raid-state',
      style: 'breath',
      id: c.id(),
      ...origin,
      at,
      until: release,
      index: 0,
      emitted: false,
      gap,
      count: 0,
      halt: 0,
      reverse: 0,
      returnAt: 0,
    };
    const pads = pumps.map(({ x, y, radius, tip }, index): RaidPad => ({
      kind: 'raid-pad',
      style: 'shelter',
      id: c.id(),
      at: start,
      until: release,
      x,
      y,
      radius,
      index,
      tip,
      disabled: false,
      progress: 0,
    }));
    const waves = [0, 1, 2].map((index): SaintState => {
      const when = release + index * r.wave;
      const back =
        (index === 1 && c.phase >= 1) ||
        (crazed && index !== 1) ||
        (c.brutal && index === 0 && c.phase >= 3);
      const halt = back ? when + r.turn : 0,
        reverse = back ? halt + (c.brutal && c.phase >= 3 ? r.pause : 0) : 0;
      const returnAt = back ? reverse + r.turn : 0;
      return {
        ...breath,
        id: c.id(),
        style: 'exhale',
        index,
        at: when,
        until: returnAt || until,
        halt,
        reverse,
        returnAt,
        gap: gap + (c.brutal && c.phase >= 2 ? (index - 1) * hand * 0.32 : 0),
        count: Math.round(16 * (c.projectileMultiplier ?? (crazed ? 7.5 : c.brutal ? 2.5 : 1))),
      };
    });
    this.course = {
      mask,
      breath,
      pads,
      waves,
      last: start,
      sheets: [],
      held: new Set(c.interactors),
      beads: new Map(),
      sounds: new Set(),
      lost: new Set(),
      vented: 0,
    };
    c.cueSound?.('saint-inhale');
    return until;
  }
  private clear(c: SignatureContext, g: Course) {
    for (const id of g.beads.keys()) c.removeHostile?.(id);
    g.beads.clear();
  }
  forgetShot(id: number) {
    this.course?.beads.delete(id);
  }
  private waves(c: SignatureContext, g: Course) {
    for (const wave of g.waves) {
      if (c.tick >= wave.at && !wave.emitted) {
        wave.emitted = true;
        g.sounds.add('saint-wave');
        for (const heading of saintHeadings(wave, g.pads)) {
          const id = c.emitHostile?.(wave, heading, r.speed, r.damage * c.damageScale, 5);
          if (typeof id === 'number')
            g.beads.set(id, {
              wave,
              vx: Math.cos(heading) * r.speed,
              vy: Math.sin(heading) * r.speed,
            });
        }
      }
      if (
        !wave.reverse ||
        (g.vented && wave.until <= g.vented) ||
        !(c.tick === wave.halt || c.tick === wave.reverse || c.tick === wave.returnAt)
      )
        continue;
      const done = c.tick === wave.returnAt;
      if (!done) g.sounds.add('saint-turn');
      for (const [id, b] of g.beads)
        if (b.wave === wave) {
          if (done) {
            c.removeHostile?.(id);
            g.beads.delete(id);
          } else {
            const sign = c.tick === wave.reverse ? -1 : 0;
            if (!c.controlShot?.(id, sign * b.vx, sign * b.vy)) g.beads.delete(id);
          }
        }
    }
  }
  private thread(c: SignatureContext, g: Course, p: Vec & { id: string }, lung: Lung) {
    let sheet = g.sheets.find((t) => t.sail.owner === p.id);
    if (!sheet) {
      const pad = g.pads.find((q) => distance(q, p) + 9 <= q.radius);
      if (!pad) return;
      lung.air = r.air;
      const sail: Sail = {
        kind: 'raid-sail',
        id: c.id(),
        owner: p.id,
        at: c.tick,
        until: g.mask.until,
        ...position(pad),
        pad: pad.index,
        end: position(p),
        state: 'drawing',
        charge: 0,
        caught: 0,
        lastCatch: 0,
        sent: 0,
        land: 0,
      };
      sheet = { sail, bits: 0, dx: 0, dy: 0 };
      g.sheets.push(sheet);
    }
    const { sail } = sheet;
    if (sail.state !== 'drawing') return;
    const d = distance(sail, p);
    sail.end = d < r.draw ? position(p) : offset(sail, bearing(sail, p), r.draw);
    if (d >= r.draw && clearCaliperFloor(c, sail, sail.end, 1)) {
      sail.state = 'rigged';
      g.sounds.add('saint-rig');
    }
  }
  private send(c: SignatureContext, g: Course, s: Sail) {
    s.state = 'flying';
    s.sent = c.tick;
    s.land = c.tick + r.flight;
    g.sounds.add('saint-send');
    if (g.mask.gaspAt && c.tick >= g.mask.gaspAt && c.tick < g.mask.closeAt) {
      g.mask.rescued = true;
      for (const lung of g.mask.lungs) lung.gasp = r.gaspAir;
      g.sounds.add('saint-air');
    }
  }
  private fly(c: SignatureContext, g: Course, t: Sheet) {
    const s = t.sail;
    if (c.tick === s.sent) return;
    const left = s.land - c.tick + 1;
    t.dx = (g.mask.x - (s.x + s.end.x) / 2) / left;
    t.dy = (g.mask.y - (s.y + s.end.y) / 2) / left;
    s.x += t.dx;
    s.end.x += t.dx;
    s.y += t.dy;
    s.end.y += t.dy;
    if (c.tick === s.land) {
      const m = g.mask;
      m.openedAt = c.tick;
      m.openUntil = Math.max(m.openUntil, c.tick + ticks(3 + s.charge));
      // Teammates can extend one opening. A second cloth cannot buy
      // another vent or erase a turn another survivor has already begun.
      if (this.opening?.course === m.id) {
        this.opening.until = m.openUntil;
        this.opening.charge = Math.max(s.charge, this.opening.charge);
      } else {
        this.opening = {
          kind: 'raid-airway',
          ...position(m),
          id: c.id(),
          course: m.id,
          at: c.tick,
          until: m.openUntil,
          grips: [],
          charge: s.charge,
          vented: g.vented,
        };
      }
      s.until = c.tick + 1;
      g.sounds.add('saint-open');
    }
  }
  private turnValve(c: SignatureContext) {
    const o = this.opening;
    if (!o || o.vented) return;
    const grips: Grip[] = [];
    for (const p of c.targets) {
      if (!person(p)) continue;
      const d = distance(p, o);
      if (d < r.gripInner || d > r.gripOuter || !clearCaliperFloor(c, o, p, 0)) continue;
      const grip = o.grips.find((q) => q.owner === p.id);
      const angle = bearing(o, p);
      // Count signed travel around the spindle. A dash across the mask,
      // a broken grip or rocking back and forth cannot buy a quarter turn.
      const old = { x: p.oldX, y: p.oldY };
      const delta = angle - (grip?.angle ?? angle);
      const good =
        grip &&
        Math.hypot(p.x - old.x, p.y - old.y) <= 40 &&
        distance(old, o) >= r.gripInner &&
        distance(old, o) <= r.gripOuter &&
        Math.abs(Math.sin((bearing(o, old) - grip.angle) / 2)) < 0.0001;
      const turn = good ? grip.turn + Math.atan2(Math.sin(delta), Math.cos(delta)) : 0;
      if (Math.abs(turn) + 1e-8 < r.twist) {
        grips.push({ owner: p.id, angle, turn });
        continue;
      }
      o.vented = c.tick;
      o.grips = [];
      const g = this.course;
      if (g?.mask.id === o.course) {
        g.vented = c.tick;
        this.clear(c, g);
        for (const w of g.waves) if (w.emitted) w.until = c.tick;
        if (g.mask.gaspAt && c.tick < g.mask.closeAt) {
          g.mask.rescued = true;
          for (const lung of g.mask.lungs) lung.gasp = r.gaspAir;
        }
      }
      c.cueSound?.('saint-vent');
      c.hurtBoss?.((c.bossMaximumHealth ?? 0) * r.ventPerWave * o.charge, p.id);
      return;
    }
    o.grips = grips;
  }
  step(c: SignatureContext) {
    if (this.opening && c.tick >= this.opening.until) this.opening = undefined;
    const g = this.course;
    // The valve remains usable for its full advertised period, even
    // when the last possible send carries over to the following inhale.
    if (this.opening && this.valveTick !== c.tick) {
      this.valveTick = c.tick;
      this.turnValve(c);
    }
    if (!g || c.tick === g.last) return;
    const m = g.mask,
      now = (g.last = c.tick);
    if (now >= m.until) {
      this.clear(c, g);
      this.course = undefined;
      return;
    }
    if (now === g.breath.at) g.sounds.add('saint-pull');
    if (now === m.gaspAt && !m.rescued) g.sounds.add('saint-gasp');
    const live = new Map(c.targets.filter(person).map((p) => [p.id, p]));
    const held = new Set(c.interactors);
    for (const lung of m.lungs) {
      const p = live.get(lung.owner);
      // Missing a warning disqualifies the subsequent check. A rigged wall
      // stays in the world for others, even when its owner disconnects.
      if (!p) {
        g.lost.add(lung.owner);
        continue;
      }
      const walked = Math.hypot(p.oldX - p.x, p.oldY - p.y);
      if (now <= m.release) {
        const involuntary = now >= g.breath.at && now < m.release ? r.pull / HZ : 0;
        lung.air = Math.min(r.air, lung.air + Math.max(0, walked - involuntary));
        if (now < m.release) this.thread(c, g, p, lung);
        if (now === m.release && lung.air < r.air && !g.lost.has(p.id))
          c.damage(p.id, r.miss * c.damageScale);
      }
      if (m.gaspAt && now >= m.gaspAt && now <= m.closeAt) {
        lung.gasp = Math.min(r.gaspAir, lung.gasp + walked);
        if (now === m.closeAt && lung.gasp < r.gaspAir && !g.lost.has(p.id))
          c.damage(p.id, r.miss * c.damageScale);
      }
    }
    g.sheets = g.sheets.filter(
      ({ sail: s }) =>
        now < s.until && (s.state !== 'drawing' || (now < m.release && live.has(s.owner))),
    );
    for (const t of g.sheets) {
      const s = t.sail;
      if (
        s.state === 'rigged' &&
        s.charge &&
        now <= m.lastSend &&
        ((m.crazed && s.charge >= 2) ||
          (live.has(s.owner) && held.has(s.owner) && !g.held.has(s.owner)))
      )
        this.send(c, g, s);
      if (s.state === 'flying') this.fly(c, g, t);
    }
    g.held = held;
    this.waves(c, g);
    for (const id of g.sounds) c.cueSound?.(id);
    g.sounds.clear();
  }
  // Return a candidate only. Commit after barriers, earlier bodies, guards
  // and formations have all had their normal chance to intercept the bead.
  contact(id: number, from: Vec, to: Vec, radius: number, before: number): Catch | undefined {
    const g = this.course;
    const b = g?.beads.get(id);
    if (!g || !b) return;
    let best: Catch | undefined;
    for (const sheet of g.sheets) {
      const { sail: s, dx, dy } = sheet;
      if (s.state === 'drawing') continue;
      const time = sailContact({ x: from.x + dx, y: from.y + dy }, to, s, s.end, r.sheet + radius);
      if (time === null || time >= before) continue;
      if (!best || time < best.time - 1e-7) best = { time, sheets: [sheet], wave: b.wave.index };
      else if (Math.abs(time - best.time) < 1e-7) best.sheets.push(sheet);
    }
    return best;
  }
  catchShot(id: number, hit: Catch) {
    const g = this.course;
    if (!g?.beads.delete(id)) return;
    for (const t of hit.sheets) {
      const s = t.sail,
        bit = 1 << hit.wave;
      s.caught++;
      s.lastCatch = g.last;
      if ((t.bits & bit) === 0) {
        t.bits |= bit;
        s.charge++;
        // The last sweep and the impact share a tick. A bead picked up at
        // that boundary still buys its full second for the entire party.
        if (s.land === g.last && this.opening) {
          this.opening.charge = Math.max(this.opening.charge, s.charge);
          this.opening.until = g.mask.openUntil = Math.max(
            this.opening.until,
            g.last + ticks(3 + s.charge),
          );
        }
        g.sounds.add('saint-catch');
      }
    }
  }
}
