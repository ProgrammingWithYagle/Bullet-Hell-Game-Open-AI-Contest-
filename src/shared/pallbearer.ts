import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp } from './district-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import { coffinContact, coffinLane, coffinRay, coffinShape, coffinSpot, facingCoffin, legalCoffinPose,
  legalCoffinTurn, legalPallbearerRoute, pallbearerRoute, turnCoffin } from './pallbearer-floor.ts';
import { HZ, type Vec } from './protocol.ts';

type Life = { id: number; at: number; until: number };
type Walk = Life & { kind: 'district-coffin-walk'; from: Vec; to: Vec };
type Charge = Life & { kind: 'district-coffin-charge'; from: Vec; to: Vec; radius: number; bornAt: number; damage: number;
  exits: { from: Vec; to: Vec }[] };
type Ray = ReturnType<typeof coffinRay> & { shadow?: Vec };
type Fan = Life & Vec & { kind: 'district-coffin-fan'; bornAt: number; rays: Ray[]; speed: number; damage: number };
type Opening = Life & Vec & { kind: 'district-coffin-open'; earned: boolean; multiplier: number };
type Turn = Life & { kind: 'district-coffin-turn'; from: number; to: number };
export type PallbearerCue = Walk | Charge | Fan | Opening | Turn;
export type PallbearerSound = 'pallbearer-call' | 'pallbearer-charge' | 'pallbearer-fan' | 'pallbearer-cover' | 'pallbearer-open';
type Beat = 'walk' | 'charge' | 'fan';
type Route = NonNullable<ReturnType<typeof pallbearerRoute>>;
type Movement = Walk | Charge;
export const pallbearerRules = {
  marchSpeed: 75, chargeSpeed: 313, advancedSpeed: 387, warningSeconds: 1.62, swiftWarningSeconds: 1.46,
  fanWarningSeconds: 1.26, fanSpeed: 166, fanReach: 416, fanRadius: 5,
  recoverySeconds: 1.55, flankSeconds: 2.38, recoveryMultiplier: 1.14, flankMultiplier: 1.34, advancedFlankMultiplier: 1.43,
} as const;
const ticks = (seconds: number) => Math.ceil(HZ * seconds);
const center = ({ x, y }: Vec) => ({ x, y });
const lerp = (a: Vec, b: Vec, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const human = (p: SignatureContext['targets'][number]) => !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') &&
  (!('connected' in p) || p.connected === true);

export class Pallbearer {
  private cover: DistrictProp | undefined;
  private heading = Math.PI / 2;
  private movement: Movement | undefined;
  private turn: Turn | undefined;
  private action: { route: Route; beat: 'walk' | 'charge' } | undefined;
  private fan: Fan | undefined;
  private opening: Opening | undefined;
  private queue: Beat[] = [];
  private targets = new Set<string>();
  private sidesteps = new Set<string>();
  private hits = new Set<string>();
  private castTarget: string | undefined;
  private cycle = 0;
  private advance = 0;
  private lastCoverSound = -Infinity;
  nextSignatureAt = 0;
  releaseAt = 0;

  reset(encounter: boolean) {
    if (encounter) { this.cover = undefined; this.cycle = 0; this.lastCoverSound = -Infinity; }
    this.movement = this.turn = this.action = this.fan = this.opening = undefined;
    this.queue = [];
    this.targets.clear();
    this.sidesteps.clear();
    this.hits.clear();
    this.advance = this.nextSignatureAt = this.releaseAt = 0;
  }

  private get carrying() { return !!this.cover && this.cover.health > 0; }
  busy(now: number) { return this.advance > now || Boolean(this.turn || this.movement || this.fan || this.opening || this.queue.length); }
  cues(): (DistrictProp | PallbearerCue)[] {
    const cues: (DistrictProp | PallbearerCue)[] = [];
    if (this.cover) cues.push(this.cover);
    if (this.turn) cues.push(this.turn);
    if (this.movement) cues.push(this.movement);
    if (this.fan) cues.push(this.fan);
    if (this.opening) cues.push(this.opening);
    return structuredClone(cues);
  }

  weakPoints() { return this.carrying && this.cover ? [this.cover] : []; }
  hit(id: number, damage: number) {
    if (!this.cover || this.cover.id !== id || !this.carrying) return 0;
    const actual = Math.min(this.cover.health, Math.max(0, damage));
    this.cover.health -= actual;
    return actual;
  }

  coverContact(from: Vec, to: Vec, radius: number) {
    return this.carrying && this.cover ? coffinContact(from, to, this.cover, radius) : null;
  }

  coverSound(now: number) {
    if (now - this.lastCoverSound < 6) return false;
    this.lastCoverSound = now;
    return true;
  }

  bodyMultiplier(source: Vec | undefined, boss: Vec, now: number) {
    const opening = this.opening;
    if (opening && now >= opening.at && now < opening.until) return opening.multiplier;
    const raised = this.carrying && this.cover && source && Math.abs(turnCoffin(this.heading, facingCoffin(boss, source))) < coffinShape.frontHalfAngle;
    return raised ? coffinShape.frontResistance : 1;
  }

  prepare(c: SignatureContext) {
    if (this.cover) return;
    const target = c.targets.find(human);
    const toward = target ? facingCoffin(c.boss, target) : Math.PI / 2;
    for (const offset of [0, .26, -.26, .52, -.52, .79, -.79, 1.05, -1.05, 1.57, -1.57, 2.09, -2.09, 2.62, -2.62, Math.PI]) {
      const angle = toward + offset;
      if (!legalCoffinPose(c, c.boss, angle)) continue;
      this.heading = angle;
      const p = coffinSpot(c.boss, angle), { depth, span, health } = coffinShape;
      this.cover = { kind: 'district-prop', role: 'coffin', id: c.id(), ...p, oldX: p.x, oldY: p.y, oldAngle: angle,
        angle, width: depth, height: span, radius: Math.hypot(depth, span) / 2,
        health, maxHealth: health, at: c.tick, until: 1e12, index: 0, speed: pallbearerRules.marchSpeed };
      return;
    }
  }

  cast(c: SignatureContext, target: Vec) {
    if (this.busy(c.tick)) return;
    this.prepare(c);
    this.cycle++;
    this.castTarget = 'id' in target && typeof target.id === 'string' ? target.id : undefined;
    this.queue = c.variant === 'crazed'
      ? c.phase >= 1 ? ['walk', 'charge', 'charge', 'fan'] : ['walk', 'fan', 'charge']
      : c.brutal || c.phase >= 1 || this.cycle % 2 === 0
        ? ['walk', 'charge', 'fan'] : ['walk', 'charge'];
    this.nextSignatureAt = c.tick + ticks(5.6);
    this.begin(c);
  }

  private target(c: SignatureContext) {
    const actors = c.targets.filter(human);
    return actors.find(p => p.id === this.castTarget) ?? actors[(this.cycle - 1) % actors.length];
  }

  private begin(c: SignatureContext) {
    this.advance = 0;
    const beat = this.queue.shift(), target = this.target(c);
    if (!beat || !target) {
      this.queue = [];
      this.nextSignatureAt = Math.max(this.nextSignatureAt, c.tick + ticks(.55));
      return;
    }
    if (beat === 'fan') { this.warnFan(c, target); return; }
    const route = pallbearerRoute(c, target, this.heading, this.carrying, beat === 'charge', this.cycle % 2 ? 1 : -1);
    if (!route) {
      if (beat === 'charge' && !this.queue.includes('fan')) this.queue.push('fan');
      this.advance = c.tick + ticks(.26);
      return;
    }
    const turn = turnCoffin(this.heading, route.angle);
    if (this.carrying && Math.abs(turn) > .015) {
      this.turn = { kind: 'district-coffin-turn', id: c.id(), from: this.heading, to: this.heading + turn,
        at: c.tick, until: c.tick + Math.max(2, ticks(Math.abs(turn) / 3.4)) };
      this.action = { route, beat };
      return;
    }
    this.startRoute(c, route, beat);
  }

  private updateCover(c: SignatureContext) {
    if (!this.cover) return;
    this.cover.oldX = this.cover.x;
    this.cover.oldY = this.cover.y;
    this.cover.oldAngle = this.cover.angle;
    this.cover.angle = this.heading;
    Object.assign(this.cover, coffinSpot(c.boss, this.heading));
  }

  private startRoute(c: SignatureContext, route: Route, beat: 'walk' | 'charge') {
    if (!legalPallbearerRoute(c, c.boss, route.to, route.angle, this.carrying)) {
      this.advance = c.tick + ticks(.26);
      return;
    }
    this.heading = route.angle;
    const from = center(c.boss), to = route.to, id = c.id(), now = c.tick;
    if (beat === 'walk') {
      const speed = pallbearerRules.marchSpeed * Math.min(1.18, c.movementSpeedScale ?? 1);
      this.movement = { kind: 'district-coffin-walk', from, to, id, at: now, until: now + Math.max(1, ticks(distance(from, to) / speed)) };
    } else {
      const speed = c.brutal ? pallbearerRules.advancedSpeed : pallbearerRules.chargeSpeed;
      const at = now + ticks(c.brutal ? pallbearerRules.swiftWarningSeconds : pallbearerRules.warningSeconds);
      this.movement = { kind: 'district-coffin-charge', from, to, id, bornAt: now, at,
        until: at + Math.max(1, ticks(distance(from, to) / speed)), radius: c.radius,
        exits: route.exits ?? [], damage: (c.brutal ? 21 : 18) * c.damageScale };
      this.targets = new Set(c.targets.filter(actor => human(actor) && segmentCircle(from, to, actor, c.radius + 9) !== null).map(actor => actor.id));
      this.sidesteps.clear();
      this.hits.clear();
      this.releaseAt = at;
      c.cueSound?.('pallbearer-call');
    }
  }

  private warnFan(c: SignatureContext, target: Vec) {
    const at = c.tick + ticks(pallbearerRules.fanWarningSeconds), count = (c.brutal ? 7 : 5) + (c.phase >= 2 ? 2 : 0);
    const direction = this.carrying ? this.heading : facingCoffin(c.boss, target), origin = center(c.boss);
    const rays: Ray[] = Array.from({ length: count }, (_, index) => {
      const arc = c.variant === 'crazed' ? 2.06 : 1.84;
      const angle = direction + arc * (index / (count - 1) - .5);
      const ray = coffinRay(c, origin, angle, pallbearerRules.fanReach, pallbearerRules.fanRadius);
      const t = this.coverContact(origin, ray.to, ray.radius);
      return t === null ? ray : { ...ray, shadow: lerp(origin, ray.to, t) };
    }).filter(ray => ray.range >= 42);
    if (!rays.length) { this.advance = c.tick + ticks(.30); return; }
    const speed = pallbearerRules.fanSpeed * (c.brutal ? 1.14 : 1);
    this.fan = { kind: 'district-coffin-fan', id: c.id(), ...origin, at, bornAt: c.tick,
      until: at + ticks(Math.max(...rays.map(ray => ray.range)) / speed), rays, speed, damage: (c.brutal ? 12 : 10) * c.damageScale };
    this.releaseAt = at;
    c.cueSound?.('pallbearer-call');
  }

  private move(c: SignatureContext, lane: Movement) {
    const now = c.tick, charge = lane.kind === 'district-coffin-charge';
    if (charge && now < lane.at) {
      const length = distance(lane.from, lane.to);
      for (const p of c.targets) {
        if (!human(p) || !this.targets.has(p.id)) continue;
        const point = coffinLane(p, lane.from, lane.to);
        if (point.x >= 0 && point.x <= length && Math.abs(point.y) >= lane.radius + 10) this.sidesteps.add(p.id);
        if (segmentCircle(lane.from, lane.to, p, lane.radius + 9) !== null) this.sidesteps.delete(p.id);
      }
      return;
    }
    if (now < lane.at) return;
    const from = center(c.boss), to = lerp(lane.from, lane.to, Math.min(1, (now - lane.at + 1) / (lane.until - lane.at)));
    const legal = legalPallbearerRoute(c, from, to, this.heading, this.carrying);
    if (legal) Object.assign(c.boss, to);
    if (charge && legal) {
      if (now === lane.at) c.cueSound?.('pallbearer-charge');
      for (const p of c.targets) {
        if (this.hits.has(p.id) || segmentCircle({ x: p.oldX - from.x, y: p.oldY - from.y },
          { x: p.x - to.x, y: p.y - to.y }, { x: 0, y: 0 }, lane.radius + 9) === null) continue;
        this.hits.add(p.id);
        this.sidesteps.delete(p.id);
        c.damage(p.id, lane.damage, 'direct');
      }
    }
    if (legal && now + 1 < lane.until) return;
    this.movement = undefined;
    if (!charge) { this.advance = now + ticks(.18); return; }
    const earned = c.targets.some(p => human(p) && this.sidesteps.has(p.id));
    const { flankSeconds, recoverySeconds, flankMultiplier, advancedFlankMultiplier, recoveryMultiplier } = pallbearerRules;
    const until = now + ticks(earned ? flankSeconds : recoverySeconds);
    this.opening = { kind: 'district-coffin-open', id: c.id(), ...center(c.boss), at: now, until, earned,
      multiplier: earned ? c.brutal ? advancedFlankMultiplier : flankMultiplier : recoveryMultiplier };
    this.advance = until + ticks(.25);
    if (earned) c.cueSound?.('pallbearer-open');
  }

  step(c: SignatureContext) {
    if (c.paused) return;
    const now = c.tick;
    const turn = this.turn, fan = this.fan;
    if (turn) {
      const u = Math.min(1, (now - turn.at + 1) / (turn.until - turn.at));
      const angle = turn.from + (turn.to - turn.from) * u;
      const legal = !this.carrying || legalCoffinTurn(c, c.boss, this.heading, angle);
      if (legal) this.heading = angle;
      if (!legal || now + 1 >= turn.until) {
        const action = this.action;
        this.turn = this.action = undefined;
        if (legal && action) this.startRoute(c, action.route, action.beat);
        else this.advance = now + ticks(.3);
      }
    } else if (this.movement) this.move(c, this.movement);
    else if (fan) {
      if (now === fan.at) {
        c.cueSound?.('pallbearer-fan');
        for (const ray of fan.rays) {
          const range = coffinRay(c, fan, ray.angle, ray.range + 1.25, ray.radius).range;
          if (range > 1) c.emitHostile?.(fan, ray.angle, fan.speed, fan.damage, ray.radius, range);
        }
      }
      if (now >= fan.until) { this.fan = undefined; this.advance = now + ticks(.30); }
    } else {
      if (this.opening && now >= this.opening.until) this.opening = undefined;
      if (this.advance && now >= this.advance) this.begin(c);
    }
    if (!this.cover) this.prepare(c);
    this.updateCover(c);
  }
}
