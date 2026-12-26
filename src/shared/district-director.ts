import { SaltPatriarch, type SaltCue } from './salt-patriarch.ts';
import { DrownedRegent, regentRules, type RegentCue } from './drowned-regent.ts';
import { MortuaryEngine, type EngineCue, type Flywheel } from './mortuary-engine.ts';
import { LedgerLeech, type LedgerCue } from './ledger-leech.ts';
import { CrowShepherd, type CrowBird, type CrowCue } from './crow-shepherd.ts';
import { WireHarpist, type HarpCue } from './wire-harpist.ts';
import { ChalkMagistrate, type ChalkCue } from './chalk-magistrate.ts';
import { MirrorUndertaker, type MirrorCue } from './mirror-undertaker.ts';
import { BoilerTender, type BoilerCue } from './boiler-tender.ts';
import { PorcelainMourner, type PorcelainCue } from './porcelain-mourner.ts';
import { BridgeFerryman, type FerrymanCue } from './bridge-ferryman.ts';
import { IceCustodian, type FreezerCue } from './ice-custodian.ts';
import { SporeBeekeeper, type HiveCue } from './spore-beekeeper.ts';
import { InkNotary, type InkCue } from './ink-notary.ts';
import { Gravedigger, type GravediggerCue } from './gravedigger.ts';
import { WireSeamstress, type SeamCue } from './wire-seamstress.ts';
import { Clockmender, type ClockCue } from './clockmender.ts';
import { CanalDiver, type CanalCue } from './canal-diver.ts';
import { CinderForeman, type ForemanCue } from './cinder-foreman.ts';
import { Pallbearer, type PallbearerCue } from './pallbearer.ts';
import { coffinContact } from './pallbearer-floor.ts';
import { DT, type Vec } from './protocol.ts';
import { clamp, distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { ServiceAttack } from './service-director.ts';
import type { SignatureContext } from './boss-director.ts';

export const districtBossIds = [
  'pallbearer',
  'cinder-foreman',
  'canal-diver',
  'clockmender',
  'wire-seamstress',
  'gravedigger',
  'ink-notary',
  'spore-beekeeper',
  'ice-custodian',
  'bridge-ferryman',
  'porcelain-mourner',
  'boiler-tender',
  'mirror-undertaker',
  'chalk-magistrate',
  'wire-harpist',
  'crow-shepherd',
  'ledger-leech',
  'engine',
  'regent',
  'salt-patriarch',
] as const;
type Life = { id: number; at: number; until: number };
export type DistrictProp = Life &
  Vec & {
    kind: 'district-prop';
    role: 'coffin' | 'ridge' | 'anchor' | 'drone' | 'fragment' | 'core' | 'float' | 'roost';
    radius: number;
    width: number;
    height: number;
    health: number;
    maxHealth: number;
    angle: number;
    speed: number;
    index: number;
    oldX: number;
    oldY: number;
    oldAngle?: number;
    flywheel?: Flywheel;
  };
export type DistrictArea = Life &
  Vec & {
    kind: 'district-area';
    style: 'ice' | 'pit' | 'water' | 'cleanse' | 'valve' | 'seal' | 'ghost';
    width: number;
    height: number;
    radius: number;
    damage: number;
    slow: number;
    index: number;
    targetId: string;
    progress: number;
    disabled: boolean;
  };
export type DistrictState = Life &
  Vec & {
    kind: 'district-state';
    style: 'armor' | 'warp';
    progress: number;
    endX: number;
    endY: number;
    targetId: string;
    index: number;
  };
export type DistrictCue = DistrictProp | DistrictArea | DistrictState | SaltCue | RegentCue | EngineCue | LedgerCue | CrowBird | CrowCue | PallbearerCue | ForemanCue | CanalCue | ClockCue | SeamCue | GravediggerCue | InkCue | HiveCue | FreezerCue | FerrymanCue | PorcelainCue | BoilerCue | MirrorCue | ChalkCue | HarpCue;
export type TerrainStatus = { iceX: number; iceY: number; cleansedSeals: number[] };
export const freshTerrain = (): TerrainStatus => ({ iceX: 0, iceY: 0, cleansedSeals: [] });
type Context = SignatureContext & {
  emitControlled?(
    p: Vec,
    angle: number,
    speed: number,
    damage: number,
    radius: number,
  ): number | undefined;
  controlShot?(id: number, vx: number, vy: number): boolean;
  removeHostile?(id: number): void;
  relocateBoss?(point: Vec): void;
};
const rect = (p: Vec & { width: number; height: number }): Rect => ({
  x: p.x - p.width / 2,
  y: p.y - p.height / 2,
  width: p.width,
  height: p.height,
});
const inside = (p: Vec, area: DistrictArea, body = 0) =>
  area.radius > 0
    ? distance(p, area) <= Math.max(0, area.radius - body)
    : p.x >= area.x - area.width / 2 + body &&
      p.x <= area.x + area.width / 2 - body &&
      p.y >= area.y - area.height / 2 + body &&
      p.y <= area.y + area.height / 2 - body;
/** Shared terrain integration. Dodge and dry ground clear ice drift immediately. */
export function districtMovement(
  cues: readonly { kind: string }[],
  p: Vec,
  id: string,
  now: number,
  status: TerrainStatus,
  input: Vec,
  dodging: boolean,
) {
  const live = (cues as DistrictCue[]).filter((c) => now >= c.at && now < c.until);
  const seals = live.filter(
    (c): c is DistrictArea =>
      c.kind === 'district-area' && c.style === 'seal' && c.targetId === id && !c.disabled,
  );
  status.cleansedSeals = status.cleansedSeals.filter((key) => seals.some((s) => s.id === key));
  const cleansed = live.some(
    (c) => c.kind === 'district-area' && c.style === 'cleanse' && inside(p, c, 9),
  );
  if (cleansed)
    for (const seal of seals)
      if (!status.cleansedSeals.includes(seal.id)) status.cleansedSeals.push(seal.id);
  let multiplier = 1;
  if (seals.some((s) => !status.cleansedSeals.includes(s.id))) multiplier = 0.8;
  if (
    live.some(
      (c) => c.kind === 'district-area' && c.style === 'water' && !c.disabled && inside(p, c),
    )
  )
    multiplier = Math.min(multiplier, 0.8);
  if (live.some(c => c.kind === 'district-regent-tide' && now < c.floodUntil && distance(p,c) <= c.radius))
    multiplier = Math.min(multiplier, 1 - regentRules.slow);
  const icy = live.some(
    (c) => c.kind === 'district-area' && c.style === 'ice' && !c.disabled && inside(p, c),
  );
  if (icy && !dodging) {
    const approach = (n: number, target: number) => n + clamp(target - n, -80 * DT, 80 * DT);
    status.iceX = approach(status.iceX, input.x * 45);
    status.iceY = approach(status.iceY, input.y * 45);
    const length = Math.hypot(status.iceX, status.iceY);
    if (length > 45) {
      status.iceX *= 45 / length;
      status.iceY *= 45 / length;
    }
  } else {
    status.iceX = 0;
    status.iceY = 0;
  }
  return { x: status.iceX, y: status.iceY, multiplier };
}

export class DistrictDirector {
  readonly pallbearer = new Pallbearer();
  readonly foreman = new CinderForeman();
  readonly diver = new CanalDiver();
  readonly clock = new Clockmender();
  readonly seamstress = new WireSeamstress();
  readonly digger = new Gravedigger();
  readonly notary = new InkNotary();
  readonly beekeeper = new SporeBeekeeper();
  readonly custodian = new IceCustodian();
  readonly ferryman = new BridgeFerryman();
  readonly mourner = new PorcelainMourner();
  readonly boiler = new BoilerTender();
  readonly mirror = new MirrorUndertaker();
  readonly chalk = new ChalkMagistrate();
  readonly harp = new WireHarpist();
  readonly crow = new CrowShepherd();
  readonly ledger = new LedgerLeech();
  readonly engine = new MortuaryEngine();
  readonly regent = new DrownedRegent();
  readonly salt = new SaltPatriarch();
  private kind = '';
  nextSignatureAt = 0;
  handles(kind: string) {
    return districtBossIds.some((id) => id === kind);
  }
  reset(kind: string, encounter = false) {
    // A cancelled phase must remove its stopped shots rather than leaving permanent mines.
    this.pallbearer.reset(encounter || kind !== this.kind);
    this.foreman.reset(encounter || kind !== this.kind);
    this.diver.reset(encounter || kind !== this.kind);
    this.clock.reset(encounter || kind !== this.kind);
    this.seamstress.reset(encounter || kind !== this.kind);
    this.digger.reset(encounter || kind !== this.kind);
    this.notary.reset(encounter || kind !== this.kind);
    this.beekeeper.reset(encounter || kind !== this.kind);
    this.custodian.reset(encounter || kind !== this.kind);
    this.ferryman.reset(encounter || kind !== this.kind);
    this.mourner.reset(encounter || kind !== this.kind);
    this.boiler.reset(encounter || kind !== this.kind);
    this.mirror.reset(encounter || kind !== this.kind);
    this.chalk.reset(encounter || kind !== this.kind);
    this.harp.reset(encounter || kind !== this.kind);
    this.crow.reset(encounter || kind !== this.kind);
    this.ledger.reset(encounter || kind !== this.kind);
    this.engine.reset(encounter || kind !== this.kind);
    this.regent.reset(encounter || kind !== this.kind);
    this.salt.reset(encounter || kind !== this.kind);
    this.nextSignatureAt = 0;
    this.kind = kind;
  }
  cues(): DistrictCue[] {
    if (this.kind === 'pallbearer') return this.pallbearer.cues();
    if (this.kind === 'cinder-foreman') return this.foreman.cues();
    if (this.kind === 'canal-diver') return this.diver.cues();
    if (this.kind === 'clockmender') return this.clock.cues();
    if (this.kind === 'wire-seamstress') return this.seamstress.cues();
    if (this.kind === 'gravedigger') return this.digger.cues();
    if (this.kind === 'ink-notary') return this.notary.cues();
    if (this.kind === 'spore-beekeeper') return this.beekeeper.cues();
    if (this.kind === 'ice-custodian') return this.custodian.cues();
    if (this.kind === 'bridge-ferryman') return this.ferryman.cues();
    if (this.kind === 'porcelain-mourner') return this.mourner.cues();
    if (this.kind === 'boiler-tender') return this.boiler.cues();
    if (this.kind === 'mirror-undertaker') return this.mirror.cues();
    if (this.kind === 'chalk-magistrate') return this.chalk.cues();
    if (this.kind === 'wire-harpist') return this.harp.cues();
    if (this.kind === 'ledger-leech') return this.ledger.cues();
    if (this.kind === 'engine') return this.engine.cues();
    if (this.kind === 'regent') return this.regent.cues();
    if (this.kind === 'salt-patriarch') return this.salt.cues();
    return this.kind === 'crow-shepherd' ? this.crow.cues() : [];
  }
  weakPoints() {
    if (this.kind === 'engine') return this.engine.weakPoints();
    if (this.kind === 'crow-shepherd') return this.crow.weakPoints();
    if (this.kind === 'porcelain-mourner') return this.mourner.weakPoints();
    if (this.kind === 'pallbearer') return this.pallbearer.weakPoints();
    if (this.kind === 'canal-diver') return this.diver.weakPoints();
    if (this.kind === 'wire-seamstress') return this.seamstress.weakPoints();
    if (this.kind === 'gravedigger') return this.digger.weakPoints();
    if (this.kind === 'spore-beekeeper') return this.beekeeper.weakPoints();
    return [] as DistrictProp[];
  }
  weakContact(from: Vec, to: Vec, p: DistrictProp, radius: number) {
    if (p.role === 'coffin') return coffinContact(from, to, p, radius);
    const a = { x: from.x - p.oldX, y: from.y - p.oldY },
      b = { x: to.x - p.x, y: to.y - p.y };
    if (p.width > 0)
      return (
        segmentRect(a, b, {
          x: -p.width / 2 - radius,
          y: -p.height / 2 - radius,
          width: p.width + 2 * radius,
          height: p.height + 2 * radius,
        })?.t ?? null
      );
    return segmentCircle(a, b, { x: 0, y: 0 }, p.radius + radius);
  }
  projectileCover() {
    if (this.kind === 'porcelain-mourner') return []; // The authority sweeps moving porcelain with the incoming shot.
    return this.weakPoints()
      .filter((p) => p.role === 'fragment')
      .map(rect);
  }
  transfersDamage(id: number) {
    return this.weakPoints().some((p) => p.id === id && p.role === 'core');
  }
  hit(id: number, amount: number, now: number, boss?: Vec, actor?: string) {
    if (this.kind === 'engine') return this.engine.hit(id, amount, now, actor);
    if (this.kind === 'crow-shepherd') return this.crow.hit(id, amount, now, actor);
    if (this.kind === 'porcelain-mourner') return boss ? this.mourner.hit(id, amount, now, boss, actor) : 0;
    if (this.kind === 'pallbearer') return this.pallbearer.hit(id, amount);
    if (this.kind === 'canal-diver') return this.diver.hit(id, amount, now);
    if (this.kind === 'wire-seamstress') return this.seamstress.hit(id, amount, now);
    if (this.kind === 'gravedigger') return this.digger.hit(id, amount, now);
    if (this.kind === 'spore-beekeeper') return this.beekeeper.hit(id, amount, now);
    return 0;
  }
  bodyMultiplier(source: Vec | undefined, boss: Vec, now: number) {
    if (this.kind === 'engine') return this.engine.multiplier(now);
    if (this.kind === 'regent') return this.regent.multiplier(now);
    if (this.kind === 'salt-patriarch') return this.salt.multiplier(now);
    if (this.kind === 'pallbearer') return this.pallbearer.bodyMultiplier(source, boss, now);
    if (this.kind === 'cinder-foreman') return this.foreman.multiplier(now);
    if (this.kind === 'canal-diver') return this.diver.multiplier(now);
    if (this.kind === 'clockmender') return this.clock.multiplier(now);
    if (this.kind === 'wire-seamstress') return this.seamstress.multiplier(now);
    if (this.kind === 'gravedigger') return this.digger.multiplier(now);
    if (this.kind === 'ink-notary') return this.notary.multiplier(now);
    if (this.kind === 'spore-beekeeper') return this.beekeeper.multiplier(now);
    if (this.kind === 'ice-custodian') return this.custodian.multiplier(now);
    if (this.kind === 'bridge-ferryman') return this.ferryman.multiplier(now);
    if (this.kind === 'porcelain-mourner') return this.mourner.multiplier(now);
    if (this.kind === 'boiler-tender') return this.boiler.multiplier(now);
    if (this.kind === 'mirror-undertaker') return this.mirror.multiplier(now);
    if (this.kind === 'chalk-magistrate') return this.chalk.multiplier(now);
    if (this.kind === 'wire-harpist') return this.harp.multiplier(now);
    if (this.kind === 'ledger-leech') return this.ledger.multiplier(now);
    return this.kind === 'crow-shepherd' ? this.crow.multiplier(now) : 1;
  }
  cast(c: Context, target: Vec, _attack: ServiceAttack) {
    const kind = String(c.bossId);
    if (!this.handles(kind)) return false;
    if (kind === 'crow-shepherd') {
      this.crow.cast(c, target);
      this.nextSignatureAt = this.crow.nextSignatureAt;
      return true;
    }
    if (kind === 'ledger-leech') {
      this.ledger.cast(c);
      this.nextSignatureAt = this.ledger.nextSignatureAt;
      return true;
    }
    if (kind === 'engine') {
      this.engine.cast(c);
      this.nextSignatureAt = this.engine.nextSignatureAt;
      return true;
    }
    if (kind === 'regent') {
      this.regent.cast(c);
      this.nextSignatureAt = this.regent.nextSignatureAt;
      return true;
    }
    if (kind === 'salt-patriarch') {
      this.salt.cast(c);
      this.nextSignatureAt = this.salt.nextSignatureAt;
      return true;
    }
    if (kind === 'wire-harpist') {
      this.harp.cast(c, target);
      this.nextSignatureAt = this.harp.nextSignatureAt;
      return true;
    }
    if (kind === 'chalk-magistrate') {
      this.chalk.cast(c, target);
      this.nextSignatureAt = this.chalk.nextSignatureAt;
      return true;
    }
    if (kind === 'mirror-undertaker') {
      this.mirror.cast(c, target);
      this.nextSignatureAt = this.mirror.nextSignatureAt;
      return true;
    }
    if (kind === 'boiler-tender') {
      this.boiler.cast(c, target);
      this.nextSignatureAt = this.boiler.nextSignatureAt;
      return true;
    }
    if (kind === 'porcelain-mourner') {
      this.mourner.cast(c, target);
      this.nextSignatureAt = this.mourner.nextSignatureAt;
      return true;
    }
    if (kind === 'bridge-ferryman') {
      this.ferryman.cast(c, target);
      this.nextSignatureAt = this.ferryman.nextSignatureAt;
      return true;
    }
    if (kind === 'ice-custodian') {
      this.custodian.cast(c, target);
      this.nextSignatureAt = this.custodian.nextSignatureAt;
      return true;
    }
    if (kind === 'spore-beekeeper') {
      this.beekeeper.cast(c, target);
      this.nextSignatureAt = this.beekeeper.nextSignatureAt;
      return true;
    }
    if (kind === 'ink-notary') {
      this.notary.cast(c, target);
      this.nextSignatureAt = this.notary.nextSignatureAt;
      return true;
    }
    if (kind === 'gravedigger') {
      this.digger.cast(c, target);
      this.nextSignatureAt = this.digger.nextSignatureAt;
      return true;
    }
    if (kind === 'wire-seamstress') {
      this.seamstress.cast(c, target);
      this.nextSignatureAt = this.seamstress.nextSignatureAt;
      return true;
    }
    if (kind === 'clockmender') {
      this.clock.cast(c, target);
      this.nextSignatureAt = this.clock.nextSignatureAt;
      return true;
    }
    if (kind === 'canal-diver') {
      this.diver.cast(c, target);
      this.nextSignatureAt = this.diver.nextSignatureAt;
      return true;
    }
    if (kind === 'cinder-foreman') {
      this.foreman.cast(c, target);
      this.nextSignatureAt = this.foreman.nextSignatureAt;
      return true;
    }
    if (kind === 'pallbearer') {
      this.pallbearer.cast(c, target);
      this.nextSignatureAt = this.pallbearer.nextSignatureAt;
      return true;
    }
    return false;
  }
  prepare(c: Context) {
    if (this.kind === 'pallbearer') this.pallbearer.prepare(c);
  }
  step(c: Context) {
    if (this.kind === 'spore-beekeeper') {
      this.beekeeper.step(c);
      this.nextSignatureAt = this.beekeeper.nextSignatureAt;
      return;
    }
    this.beekeeper.cleanup(c);
    if (this.kind === 'crow-shepherd') {
      this.crow.step(c);
      this.nextSignatureAt = this.crow.nextSignatureAt;
      return;
    }
    if (this.kind === 'ledger-leech') {
      this.ledger.step(c);
      this.nextSignatureAt = this.ledger.nextSignatureAt;
      return;
    }
    if (this.kind === 'engine') {
      this.engine.step(c);
      this.nextSignatureAt = this.engine.nextSignatureAt;
      return;
    }
    if (this.kind === 'regent') {
      this.regent.step(c);
      this.nextSignatureAt = this.regent.nextSignatureAt;
      return;
    }
    if (this.kind === 'salt-patriarch') {
      this.salt.step(c);
      this.nextSignatureAt = this.salt.nextSignatureAt;
      return;
    }
    if (this.kind === 'wire-harpist') {
      this.harp.step(c);
      this.nextSignatureAt = this.harp.nextSignatureAt;
      return;
    }
    if (this.kind === 'chalk-magistrate') {
      this.chalk.step(c);
      this.nextSignatureAt = this.chalk.nextSignatureAt;
      return;
    }
    if (this.kind === 'mirror-undertaker') {
      this.mirror.step(c);
      this.nextSignatureAt = this.mirror.nextSignatureAt;
      return;
    }
    if (this.kind === 'boiler-tender') {
      this.boiler.step(c);
      this.nextSignatureAt = this.boiler.nextSignatureAt;
      return;
    }
    if (this.kind === 'porcelain-mourner') {
      this.mourner.step(c);
      this.nextSignatureAt = this.mourner.nextSignatureAt;
      return;
    }
    if (this.kind === 'bridge-ferryman') {
      this.ferryman.step(c);
      this.nextSignatureAt = this.ferryman.nextSignatureAt;
      return;
    }
    if (this.kind === 'ice-custodian') {
      this.custodian.step(c);
      this.nextSignatureAt = this.custodian.nextSignatureAt;
      return;
    }
    if (this.kind === 'clockmender') {
      this.clock.step(c);
      this.nextSignatureAt = this.clock.nextSignatureAt;
      return;
    }
    this.clock.cleanup(c);
    if (this.kind === 'ink-notary') {
      this.notary.step(c);
      this.nextSignatureAt = this.notary.nextSignatureAt;
      return;
    }
    if (this.kind === 'gravedigger') {
      this.digger.step(c);
      this.nextSignatureAt = this.digger.nextSignatureAt;
      return;
    }
    if (this.kind === 'wire-seamstress') {
      this.seamstress.step(c);
      this.nextSignatureAt = this.seamstress.nextSignatureAt;
      return;
    }
    if (this.kind === 'canal-diver') {
      this.diver.step(c);
      this.nextSignatureAt = this.diver.nextSignatureAt;
      return;
    }
    if (this.kind === 'cinder-foreman') {
      this.foreman.step(c);
      this.nextSignatureAt = this.foreman.nextSignatureAt;
      return;
    }
    if (this.kind === 'pallbearer') {
      this.pallbearer.step(c);
      this.nextSignatureAt = this.pallbearer.nextSignatureAt;
      return;
    }
  }
}
