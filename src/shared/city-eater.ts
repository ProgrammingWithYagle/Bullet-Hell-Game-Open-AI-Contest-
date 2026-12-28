import type { SignatureContext } from './boss-director.ts';
import {
  cityExit,
  cityBands,
  cityMouth,
  cityPress,
  cityReach,
  citySizes,
  cityStreet,
  cityThreshold,
  toothBetween,
  underCityArch,
  type CityAxis,
  type CityMouth,
} from './city-floor.ts';
import { distance, segmentRect, type Rect } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import type { RaidLane, RaidProp } from './raid-director.ts';
import { serviceBeamContact } from './service-director.ts';

export const cityRules = {
  biteLanes: 2,
  escapeWidthPx: citySizes.street,
  biteWarningSeconds: 2.8,
  recoverySeconds: 4,
  temporaryWalls: 2,
  wallHealthHP: 120,
  cycleSeconds: 13,
  archHalfSize: citySizes.arch,
  raiseDistancePx: citySizes.stride,
  trapBeyondPx: citySizes.beyond,
  tongueWidthPx: 58,
  returnWidthPx: 72,
  returnGapPx: citySizes.arch * 2,
  tongueAimSeconds: 1.2,
  tongueWarningSeconds: 1.5,
  biteDamage: 22,
  tongueDamage: 19,
  crushDamage: 18,
  openingMultiplier: 1.5,
  coreTransfer: 1.5,
  trappedRecoverySeconds: 6,
} as const;
const r = cityRules;
const ticks = (s: number) => Math.round(s * HZ);
type Life = { id: number; at: number; until: number };
type Door = Vec & { owner: string; progress: number; tooth: boolean; spent: boolean };
export type CityJaw = Life & {
  kind: 'raid-jaw';
  start: number;
  axis: CityAxis;
  center: number;
  doors: Door[];
  first: number;
  second: boolean;
  together: boolean;
  crazed: boolean;
  openedAt: number;
  openUntil: number;
  cracks: number;
  swallowed: number;
};
export type CityTongue = Life & {
  kind: 'raid-tongue';
  wall: number;
  tracking: string;
  warnAt: number;
  lockAt: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  target: Vec;
  caught: number;
  returning: boolean;
};
export type CityCrush = Life & { kind: 'raid-crush'; warnAt: number; boxes: Rect[] };
export type CityCue = CityJaw | CityTongue | CityCrush;
export type CitySound =
  | 'city-draw'
  | 'city-door'
  | 'city-bite'
  | 'city-taste'
  | 'city-lock'
  | 'city-snap'
  | 'city-crack'
  | 'city-grind';
type Actor = SignatureContext['targets'][number];
const person = (p: Actor) =>
  !p.id.startsWith('retinue:') &&
  !p.id.startsWith('decoy:') &&
  (!('connected' in p) || p.connected === true) &&
  (!('status' in p) || p.status === 'active');
const xy = (v: Vec) => ({ x: v.x, y: v.y });
const feet = (p: Actor) => ('radius' in p && typeof p.radius === 'number' ? p.radius : citySizes.feet);
const other = (axis: CityAxis) => (axis === 'x' ? 'y' : 'x');
const field = (c: SignatureContext) => c.bounds ?? { x: 0, y: 0, width: 1600, height: 1000 };
type Course = {
  jaw: CityJaw;
  lanes: RaidLane[];
  walls: RaidProp[];
  core: RaidProp;
  tongues: CityTongue[];
  presses: CityCrush[];
  phase: number;
  brutal: boolean;
  scale: number;
  order: number;
  lastTick: number;
  sounds: Set<CitySound>;
};

export class CityEater {
  private mouth?: CityMouth;
  private course?: Course;
  private serial = 0;
  reset(encounter: boolean) {
    this.course = undefined;
    if (encounter) {
      this.mouth = undefined;
      this.serial = 0;
    }
  }
  get busy() {
    return !!this.course;
  }
  get releaseAt() {
    const g = this.course;
    if (!g) return 0;
    const releases = [g.jaw.at, ...g.tongues.map((t) => t.at), ...g.presses.map((p) => p.at)].filter(
      (at) => at >= g.lastTick,
    );
    return releases.length ? Math.min(...releases) : 0;
  }
  prepare(c: SignatureContext) {
    if (this.mouth) return;
    const eye = c.targets.find(person) ?? c.targets[0] ?? c.boss;
    this.mouth = cityMouth(c, eye);
    if (c.relocateBoss) c.relocateBoss(this.mouth.body);
    else Object.assign(c.boss, this.mouth.body);
  }
  cues(now: number) {
    const g = this.course;
    if (!g || now >= g.jaw.until) return [];
    const values: (CityCue | RaidProp | RaidLane)[] = [
      g.jaw,
      ...g.lanes.filter((l) => now < l.until),
      ...g.walls.filter((w) => w.health > 0),
      ...g.tongues.filter((t) => now < t.until),
      ...g.presses.filter((p) => now < p.until),
    ];
    if (g.core.active && now < g.jaw.openUntil) values.push(g.core);
    return values;
  }
  weakPoints(now: number) {
    const g = this.course;
    if (!g || now >= g.jaw.until) return [];
    const points = g.walls.filter((p) => p.health > 0);
    if (g.core.active && now < g.jaw.openUntil) points.push(g.core);
    return points;
  }
  bodyMultiplier(now: number) {
    return this.course && now < this.course.jaw.openUntil ? r.openingMultiplier : 1;
  }
  begin(c: SignatureContext, eye: Vec) {
    this.prepare(c);
    const mouth = this.mouth!,
      start = c.tick,
      at = start + ticks(r.biteWarningSeconds);
    const order = this.serial++,
      first = order % 2,
      axis = c.phase > 0 && (order + c.phase) % 2 ? 'y' : 'x';
    const center = cityStreet(c, eye, axis, first ? 1 : -1),
      b = field(c);
    const participants = c.targets.filter(person);
    const jaw: CityJaw = {
      kind: 'raid-jaw',
      id: c.id(),
      start,
      at,
      until: start + ticks(r.cycleSeconds),
      axis,
      center,
      first,
      second: c.brutal || c.phase >= 1,
      together: c.brutal && c.phase >= 2,
      crazed: c.variant === 'crazed',
      openUntil: 0,
      openedAt: 0,
      cracks: 0,
      swallowed: 0,
      doors: participants.map((p) => ({
        ...cityThreshold(c, p),
        owner: p.id,
        progress: 0,
        tooth: false,
        spent: false,
      })),
    };
    const low = b[axis],
      high = low + (axis === 'x' ? b.width : b.height);
    const lanes = [0, 1].map((index): RaidLane => {
      const edge = center + ((index ? 1 : -1) * r.escapeWidthPx) / 2,
        end = index ? high : low,
        mid = (edge + end) / 2;
      return {
        kind: 'raid-lane',
        style: 'bite',
        id: c.id(),
        warnAt: start,
        at,
        until: at + 1,
        index,
        x1: axis === 'x' ? mid : b.x,
        y1: axis === 'y' ? mid : b.y,
        x2: axis === 'x' ? mid : b.x + b.width,
        y2: axis === 'y' ? mid : b.y + b.height,
        width: Math.abs(edge - end),
        damage: r.biteDamage,
        disabled: false,
        forceX: 0,
        forceY: 0,
        dependencies: [],
      };
    });
    const part = (q: Vec, index: number, role: 'core' | 'wall', hp: number): RaidProp => ({
      kind: 'raid-prop',
      role,
      index,
      id: c.id(),
      ...xy(q),
      oldX: q.x,
      oldY: q.y,
      at: start,
      until: jaw.until,
      radius: citySizes[role],
      active: role === 'wall',
      health: role === 'wall' ? hp : 0,
      maxHealth: hp,
      interrupt: 0,
      maximumInterrupt: 0,
    });
    const wallHP = r.wallHealthHP * (c.brutal ? 2 : 1) * (1 + 0.2 * Math.max(0, participants.length - 1));
    const walls = mouth.walls.map((q, i) => part(q, i, 'wall', wallHP));
    this.course = {
      jaw,
      walls,
      core: part(mouth.core, 0, 'core', c.bossMaximumHealth ?? 3000),
      lanes,
      tongues: [],
      presses: [],
      phase: c.phase,
      brutal: c.brutal,
      scale: c.damageScale,
      order,
      lastTick: start - 1,
      sounds: new Set(),
    };
    c.cueSound?.('city-draw');
    return start + ticks(r.cycleSeconds);
  }

  private crack(g: Course, wall: RaidProp, now: number, trapped: boolean) {
    wall.health = 0;
    wall.active = false;
    const j = g.jaw;
    j.cracks++;
    if (trapped) j.swallowed++;
    j.openedAt = now;
    j.openUntil = Math.max(j.openUntil, now + ticks(trapped ? r.trappedRecoverySeconds : r.recoverySeconds));
    j.until = Math.max(j.until, j.openUntil);
    // A late spring can extend the heart but cannot grant another attack.
    for (const w of g.walls) w.until = j.until;
    Object.assign(g.core, { active: true, at: now, until: j.openUntil, health: g.core.maxHealth });
    g.sounds.add('city-crack');
    g.tongues = g.tongues.filter((t) => t.wall !== wall.index);
  }
  hit(id: number, amount: number, now: number) {
    const g = this.course,
      p = this.weakPoints(now).find((q) => q.id === id);
    if (!g || !p || !Number.isFinite(amount)) return 0;
    const dealt = Math.min(p.health, Math.max(0, amount));
    p.health -= dealt;
    if (p.role === 'wall' && !p.health) this.crack(g, p, now, false);
    return dealt;
  }
  private bite(c: SignatureContext, g: Course) {
    const j = g.jaw;
    const builders = new Map(c.targets.filter(person).map((p) => [p.id, p]));
    for (const door of j.doors) {
      const p = builders.get(door.owner);
      if (p && door.progress < 1 && c.tick < j.at) {
        door.progress = Math.min(1, distance(p, door) / r.raiseDistancePx);
        if (door.progress === 1) g.sounds.add('city-door');
      }
    }
    if (c.tick !== j.at) return;
    g.sounds.add('city-bite');
    for (const p of c.targets) {
      const shelter = j.doors.find((d) => d.progress === 1 && underCityArch(p, d, feet(p)));
      if (shelter && person(p)) shelter.tooth = true;
      // One closing instant. The whole footprint must fit into a void.
      if (!shelter && Math.abs(p[j.axis] - j.center) + feet(p) >= r.escapeWidthPx / 2)
        c.damage(p.id, r.biteDamage * g.scale, 'direct');
    }
    j.doors = j.doors.filter((d) => d.tooth);
  }
  private offer(c: SignatureContext, g: Course, index: number) {
    const wall = g.walls[index];
    if (!wall.health) return;
    const targets = c.aimTargets ?? c.targets;
    if (!targets.length) return;
    const target = targets[(g.order + (index === g.jaw.first ? 0 : 1)) % targets.length];
    const lockAt = c.tick + ticks(r.tongueAimSeconds),
      at = lockAt + ticks(r.tongueWarningSeconds);
    g.tongues.push({
      kind: 'raid-tongue',
      id: c.id(),
      wall: index,
      tracking: target.id,
      warnAt: c.tick,
      lockAt,
      at,
      until: at + 8,
      x1: wall.x,
      y1: wall.y,
      x2: target.x,
      y2: target.y,
      width: r.tongueWidthPx,
      target: xy(target),
      caught: -1,
      returning: false,
    });
    g.sounds.add('city-taste');
  }
  private lash(c: SignatureContext, g: Course, t: CityTongue) {
    const source = g.walls[t.wall],
      now = c.tick;
    if (!source.health) return;
    if (!t.returning && now <= t.lockAt) {
      const target = (c.aimTargets ?? c.targets).find((p) => p.id === t.tracking);
      if (target) t.target = xy(target);
      const end = cityReach(source, t.target, c);
      t.x2 = end.x;
      t.y2 = end.y;
      // Resolve simultaneous tethers in cast order. A spent or already
      // reserved tooth can never give two promises of protection.
      t.caught = g.jaw.doors.findIndex(
        (d, i) =>
          d.tooth &&
          !d.spent &&
          toothBetween(source, t.target, d) &&
          !g.tongues.some(
            (other) =>
              other !== t &&
              other.caught === i &&
              (other.lockAt < t.lockAt || (other.lockAt === t.lockAt && other.id < t.id)),
          ),
      );
      if (now === t.lockAt) g.sounds.add('city-lock');
    }
    if (now !== t.at) return;
    if (t.caught >= 0) {
      g.jaw.doors[t.caught].spent = true;
      this.crack(g, source, now, true);
      return;
    }
    g.sounds.add('city-snap');
    const bands = cityBands(t);
    for (const p of c.targets)
      if (bands.some((b) => serviceBeamContact({ x: p.oldX, y: p.oldY }, p, b, feet(p))))
        c.damage(p.id, r.tongueDamage * g.scale, 'direct');
    // The two margins fold back on the old axis, never tracking the dodge.
    // Both lips share one damage budget and one breakable root.
    if (g.jaw.crazed && !t.returning) {
      const at = now + ticks(r.tongueWarningSeconds);
      t.until = now;
      g.tongues.push({
        ...t,
        id: c.id(),
        returning: true,
        width: r.returnWidthPx,
        tracking: '',
        warnAt: now,
        lockAt: now,
        at,
        until: at + 8,
        x1: t.x2,
        y1: t.y2,
        x2: t.x1,
        y2: t.y1,
      });
      g.sounds.add('city-lock');
    }
  }
  private press(c: SignatureContext, g: Course, reply: boolean) {
    const targets = c.aimTargets ?? c.targets;
    if (!targets.length) return;
    const j = g.jaw,
      p = targets[g.order % targets.length],
      axis = reply ? j.axis : other(j.axis);
    const street = !reply && g.phase >= (g.brutal ? 1 : 2) ? j.center : undefined;
    const boxes = cityPress(c, c.targets.filter(person), p, axis, reply ? 150 : 182, street);
    if (!boxes.length) return;
    const at = c.tick + ticks(1.8);
    g.presses.push({ kind: 'raid-crush', id: c.id(), warnAt: c.tick, at, until: at + 8, boxes });
    g.sounds.add('city-grind');
  }
  private lockWidths(c: SignatureContext, g: Course) {
    const locking = g.tongues.filter((t) => t.lockAt === c.tick && t.caught < 0);
    if (!locking.length) return;
    // Fit the lips at the first tick of their own warning. The axis stays
    // locked and the final footprint does not change after publication.
    for (const width of [locking[0].returning ? r.returnWidthPx : r.tongueWidthPx, 40, 26, 14]) {
      for (const t of locking) t.width = width;
      const bands = locking.flatMap(cityBands);
      if (
        c.targets
          .filter(person)
          .every((p) => cityExit(c, p, (q) => bands.every((t) => !serviceBeamContact(q, q, t, 17))))
      )
        return;
    }
    // In a completely sealed corner drop the unsafe warning before it appears.
    g.tongues = g.tongues.filter((t) => !locking.includes(t));
  }

  step(c: SignatureContext) {
    const g = this.course;
    if (!g || g.lastTick === c.tick) return;
    const now = c.tick,
      j = g.jaw;
    if (now >= j.until) {
      this.course = undefined;
      return;
    }
    g.lastTick = now;
    if (g.core.active && now >= j.openUntil) g.core.active = false;
    if (now <= j.at) this.bite(c, g);
    const age = now - j.start;
    if (age === ticks(3)) this.offer(c, g, j.first);
    if (j.second && age === ticks(j.together ? 3 : j.crazed ? 6 : g.brutal ? 4.4 : 5.8))
      this.offer(c, g, 1 - j.first);
    g.tongues = g.tongues.filter((t) => now < t.until);
    for (const t of [...g.tongues]) this.lash(c, g, t);
    this.lockWidths(c, g);
    if (age === ticks(j.crazed && !j.together ? 10.2 : g.brutal ? 7.2 : 9)) this.press(c, g, false);
    if (g.brutal && g.phase >= 3 && age === ticks(9.5)) this.press(c, g, true);
    g.presses = g.presses.filter((q) => now < q.until);
    for (const q of g.presses)
      if (now === q.at) {
        g.sounds.add('city-bite');
        for (const p of c.targets)
          if (q.boxes.some((b) => segmentRect({ x: p.oldX, y: p.oldY }, p, b, feet(p))))
            c.damage(p.id, r.crushDamage * g.scale, 'direct');
      }
    for (const sound of g.sounds) c.cueSound?.(sound);
    g.sounds.clear();
  }
}
