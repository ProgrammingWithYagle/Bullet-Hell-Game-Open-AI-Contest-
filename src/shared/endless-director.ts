import { Uncounted, type Page } from './uncounted.ts';
import { LastKnocker, type Door } from './last-knocker.ts';
import { WalkingDistrict, blockPosition, type WalkingCue, type EndlessProp } from './walking-district.ts';
import { prepareStreets } from './walking-floor.ts';
export { blockPosition, type EndlessProp } from './walking-district.ts';
import { ZeroHourConductor, type ConductorCue } from './zero-hour-conductor.ts';
import { prepareConductorFloor } from './conductor-floor.ts';
import { UnlitAstronomer, type SkyCue } from './unlit-astronomer.ts';
import { ChoirOfMoths, type MothCue } from './choir-of-moths.ts';
import { MemoryTaxer, type TaxerCue } from './memory-taxer.ts';
import { RedComet, type CometCue } from './red-comet.ts';
import { FoldedMan, type FoldedCue } from './folded-man.ts';
import { type Vec } from './protocol.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { ServiceAttack } from './service-director.ts';
import type { SignatureContext } from './boss-director.ts';
import { HourglassWidow, type HourglassCue } from './hourglass-widow.ts';
export const exclusiveBossIds = [
  'hourglass-widow',
  'unlit-astronomer',
  'folded-man',
  'red-comet',
  'memory-taxer',
  'choir-of-moths',
  'zero-hour-conductor',
  'walking-district',
  'last-knocker',
] as const;
export const finalBossIds = [...exclusiveBossIds, 'uncounted'] as const;
export type EndlessCue = Page | Door | SkyCue | ConductorCue | WalkingCue | HourglassCue | FoldedCue | CometCue | TaxerCue | MothCue;
export function endlessSolids(cues: readonly { kind: string }[], now: number): Rect[] {
  return (cues as EndlessCue[])
    .filter(
      (p): p is EndlessProp =>
        p.kind === 'endless-prop' &&
        p.role === 'block' &&
        p.health > 0 &&
        now >= p.at &&
        now < p.until,
    )
    .map((p) => {
      const q = blockPosition(p, now);
      return { x: q.x - p.width / 2, y: q.y - p.height / 2, width: p.width, height: p.height };
    });
}
/** Eject only along a clear route, shared with prediction when moving blocks settle. */
export function leaveMovingBlocks(p: Vec, blocks: Rect[], fixed: Rect[], radius = 9) {
  let q = { x: p.x, y: p.y };
  for (const b of blocks) {
    if (
      q.x <= b.x - radius ||
      q.x >= b.x + b.width + radius ||
      q.y <= b.y - radius ||
      q.y >= b.y + b.height + radius
    )
      continue;
    const options = [
      { x: b.x - radius - 0.1, y: q.y },
      { x: b.x + b.width + radius + 0.1, y: q.y },
      { x: q.x, y: b.y - radius - 0.1 },
      { x: q.x, y: b.y + b.height + radius + 0.1 },
    ].sort((a, z) => distance(q, a) - distance(q, z));
    const next = options.find(
      (v) =>
        !fixed.some((r) => segmentRect(q, v, r, radius) !== null) &&
        !blocks.some(
          (r) =>
            v.x > r.x - radius &&
            v.x < r.x + r.width + radius &&
            v.y > r.y - radius &&
            v.y < r.y + r.height + radius,
        ),
    );
    if (next) q = next;
  }
  return q;
}
export class EndlessDirector {
  readonly hourglass = new HourglassWidow();
  readonly comet = new RedComet();
  readonly taxer = new MemoryTaxer();
  readonly moths = new ChoirOfMoths();
  readonly astronomer = new UnlitAstronomer();
  readonly conductor = new ZeroHourConductor();
  readonly walking = new WalkingDistrict();
  private now = 0;
  private kind = '';
  readonly uncounted = new Uncounted();
  private castIndex = 0;
  readonly folded = new FoldedMan();
  readonly knocker = new LastKnocker();
  nextSignatureAt = 0;
  handles(kind: string) {
    return finalBossIds.some((x) => x === kind);
  }
  reset(kind: string, encounter = false) {
    this.hourglass.reset();
    this.comet.reset(encounter || kind !== this.kind);
    this.taxer.reset(encounter || kind !== this.kind);
    this.moths.reset(encounter || kind !== this.kind);
    this.astronomer.reset(encounter || kind !== this.kind);
    this.conductor.reset(encounter || kind !== this.kind);
    this.walking.reset(encounter || kind !== this.kind);
    this.uncounted.reset(encounter || kind !== this.kind);
    this.folded.reset(encounter || kind !== this.kind);
    this.knocker.reset(encounter || kind !== this.kind);
    this.nextSignatureAt = 0;
    if (encounter || kind !== this.kind) this.castIndex = 0;
    this.kind = kind;
  }
  cues(): EndlessCue[] {
    if (this.kind === 'hourglass-widow') return this.hourglass.cues(this.now);
    if (this.kind === 'folded-man') return this.folded.cues();
    if (this.kind === 'red-comet') return this.comet.cues(this.now);
    if (this.kind === 'memory-taxer') return this.taxer.cues(this.now);
    if (this.kind === 'choir-of-moths') return this.moths.cues(this.now);
    if (this.kind === 'unlit-astronomer') return this.astronomer.cues(this.now);
    if (this.kind === 'zero-hour-conductor') return this.conductor.cues();
    if (this.kind === 'walking-district') return this.walking.cues();
    if (this.kind === 'last-knocker') return this.knocker.cues();
    if (this.kind === 'uncounted') return this.uncounted.cues();
    return [];
  }
  prepare(c: SignatureContext) {
    if (this.kind === 'zero-hour-conductor') prepareConductorFloor(c);
    if (this.kind === 'walking-district') prepareStreets(c);
    if (this.kind === 'red-comet') this.comet.prepare(c);
    if (this.kind === 'memory-taxer') this.taxer.prepare(c);
    if (this.kind === 'choir-of-moths') this.moths.prepare(c);
    if (this.kind === 'unlit-astronomer') this.astronomer.prepare(c);
  }
  weakPoints() {
    return this.kind === 'walking-district' ? this.walking.weakPoints() : [];
  }
  transfersDamage(id: number) {
    return this.weakPoints().some((p) => p.id === id && p.role === 'core');
  }
  weakContact(a: Vec, b: Vec, p: EndlessProp, r: number) {
    return p.role === 'block'
      ? (segmentRect(
          a,
          b,
          { x: p.x - p.width / 2, y: p.y - p.height / 2, width: p.width, height: p.height },
          r,
        )?.t ?? null)
      : segmentCircle(a, b, p, r + p.radius);
  }
  hit(id: number, amount: number) {
    return this.kind === 'walking-district' ? this.walking.hit(id, amount) : 0;
  }
  bodyMultiplier(now: number) {
    if (this.kind === 'uncounted') return this.uncounted.multiplier(now);
    if (this.kind === 'last-knocker') return this.knocker.multiplier(now);
    return this.kind === 'walking-district' ? this.walking.armor(now) : 1;
  }
  cast(c: SignatureContext, target: Vec, _attack: ServiceAttack) {
    const id = String(c.bossId);
    if (!this.handles(id)) return false;
    if (id === 'red-comet') {
      this.now = c.tick;
      this.comet.cast(c, target);
      this.nextSignatureAt = this.comet.nextSignatureAt;
      return true;
    }
    if (id === 'memory-taxer') {
      this.now = c.tick;
      this.taxer.cast(c, target);
      this.nextSignatureAt = this.taxer.nextSignatureAt;
      return true;
    }
    if (id === 'choir-of-moths') {
      this.now = c.tick;
      this.moths.cast(c, target);
      this.nextSignatureAt = this.moths.nextSignatureAt;
      return true;
    }
    if (id === 'unlit-astronomer') {
      this.now = c.tick;
      this.astronomer.cast(c, target);
      this.nextSignatureAt = this.astronomer.nextSignatureAt;
      return true;
    }
    if (id === 'zero-hour-conductor') {
      this.now = c.tick;
      this.conductor.cast(c);
      this.nextSignatureAt = this.conductor.nextSignatureAt;
      return true;
    }
    if (id === 'walking-district') {
      this.now = c.tick;
      this.walking.cast(c);
      this.nextSignatureAt = this.walking.nextSignatureAt;
      return true;
    }
    if (id === 'folded-man') {
      this.folded.cast(c, target);
      this.nextSignatureAt = this.folded.nextSignatureAt;
      return true;
    }
    if (id==='hourglass-widow') {
      this.now=c.tick;
      this.nextSignatureAt=this.hourglass.cast(c,target,this.castIndex++);
      return true;
    }
    if (id === 'last-knocker') {
      this.knocker.cast(c, target);
      this.nextSignatureAt = this.knocker.nextSignatureAt;
      return true;
    }
    this.uncounted.cast(c);
    this.nextSignatureAt = this.uncounted.nextSignatureAt;
    return true;
  }
  step(c: SignatureContext) {
    const now = c.tick;
    this.now = now;
    if (this.kind === 'red-comet') {
      this.comet.step(c);
      this.nextSignatureAt = this.comet.nextSignatureAt;
      return;
    }
    if (this.kind === 'memory-taxer') {
      this.taxer.step(c);
      this.nextSignatureAt = this.taxer.nextSignatureAt;
      return;
    }
    if (this.kind === 'choir-of-moths') {
      this.moths.step(c);
      this.nextSignatureAt = this.moths.nextSignatureAt;
      return;
    }
    if (this.kind === 'unlit-astronomer') {
      this.astronomer.step(c);
      this.nextSignatureAt = this.astronomer.nextSignatureAt;
      return;
    }
    if (this.kind === 'zero-hour-conductor') {
      this.conductor.step(c);
      this.nextSignatureAt = this.conductor.nextSignatureAt;
      return;
    }
    if (this.kind === 'last-knocker') {
      this.knocker.step(c);
      this.nextSignatureAt = this.knocker.nextSignatureAt;
      return;
    }
    if (this.kind === 'walking-district') {
      this.walking.step(c);
      this.nextSignatureAt = this.walking.nextSignatureAt;
      return;
    }
    if (this.kind === 'folded-man') {
      this.folded.step(c);
      this.nextSignatureAt = this.folded.nextSignatureAt;
      return;
    }
    if (this.kind==='hourglass-widow') this.hourglass.step(c);
    if (this.kind === 'uncounted') {
      this.uncounted.step(c);
      this.nextSignatureAt = this.uncounted.nextSignatureAt;
    }
  }
}
