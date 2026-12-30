import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';
import { serviceBeamContact, serviceRingContact } from './service-director.ts';
import { findPage, direction, offset, pageWidth, type PaperSite } from './uncounted-floor.ts';
import { begin, enclosed, lift, trace, type Pen, type Draft, type Outline } from './paper-cutout.ts';

export type PageSound =
  | 'page-call'
  | 'page-stamp'
  | 'page-fall'
  | 'page-cut'
  | 'page-pair'
  | 'page-blot'
  | 'page-cross'
  | 'page-wave'
  | 'page-return'
  | 'page-copy';
export const paperRules = {
  cycle: 10 * HZ,
  first: 45,
  arrive: 72,
  copy: 120,
  across: 145,
  down: 177,
  bell: 187,
  reverse: 240,
  end: 294,
  repeat: 232,
  reach: 535,
  stamp: 52,
  hand: 108,
  gap: (40 * Math.PI) / 180,
  recovery: 1.5,
  cut: 2,
  pair: 2.35,
  rescue: 0.033,
};
const r = paperRules;
export type Ink = Vec & { at: number; index: number; copy: boolean };
export type Hand = { from: Vec; to: Vec; at: number; second: boolean };
export type Refuge = { points: Outline; saved: number; at: number };
export type Page = PaperSite & {
  kind: 'endless-page';
  id: number;
  start: number;
  at: number;
  until: number;
  center: Vec;
  figures: Vec[];
  blot: boolean;
  trapped: number;
  copies: boolean;
  prints: Ink[];
  hands: Hand[];
  cuts: Refuge[];
  last?: Outline;
  arrive: number;
  repeat: number;
  bell: number;
  reverse: number;
  gapAngle: number;
  returnAngle: number;
  gap: number;
};
type Turn = {
  page: Page;
  targets: string[];
  drafts: Map<string, Draft>;
  lifted: Set<string>;
  hits: Set<string>;
};
const person = (p: { id: string; connected?: boolean }) =>
  !p.id.startsWith('retinue:') && !p.id.startsWith('decoy:') && p.connected !== false;
export const rescued = (q: Page) => q.cuts.reduce((n, cut) => n | cut.saved, 0);
export const sheltered = (q: Page, p: Vec) => q.cuts.some((cut) => enclosed(cut.points, p));
export const pairCut = (q: Page) => q.cuts.find((cut) => cut.saved === 3);
export const pageBonus = (q: Page, now: number) => {
  if (now < q.start + r.down || now >= q.until) return 1;
  const n = rescued(q);
  return n === 3 ? r.pair : n ? r.cut : r.recovery;
};
export function handBeam(h: Hand) {
  return { x1: h.from.x, y1: h.from.y, x2: h.to.x, y2: h.to.y, width: r.hand };
}
export function handPoint(h: Hand, now: number) {
  const u = clamp((now - h.at + 15) / 15, 0, 1);
  return { x: h.from.x + (h.to.x - h.from.x) * u, y: h.from.y + (h.to.y - h.from.y) * u };
}
export function paperWave(q: Page, t: number) {
  const back = q.reverse > 0 && t >= q.reverse;
  const radius = (now: number) => {
    const u = back
      ? (q.until - 1 - now) / (q.until - q.reverse)
      : (now - q.bell + 1) / ((q.reverse || q.until) - q.bell);
    return 38 + (r.reach - 38) * clamp(u, 0, 1);
  };
  return {
    ...q.landing,
    oldRadius: radius(t - 1),
    radius: radius(t),
    width: 18,
    gapAngle: back ? q.returnAngle : q.gapAngle,
    gap: q.gap,
    back,
  };
}

export class Uncounted {
  private current?: Turn;
  private previous?: Outline;
  private visit = 0;
  private cursor = 0;
  nextSignatureAt = 0;
  get busy() {
    return !!this.current;
  }
  get releaseAt() {
    return this.current?.page.at ?? 0;
  }
  reset(encounter: boolean) {
    this.current = undefined;
    this.previous = undefined;
    this.nextSignatureAt = 0;
    if (encounter) this.visit = this.cursor = 0;
  }
  interrupt(now: number) {
    if (!this.current) return;
    this.current = undefined;
    this.nextSignatureAt = now + HZ;
  }
  cues(): Page[] {
    return this.current ? [this.current.page] : [];
  }
  pen(id: string): Pen | undefined {
    const d = this.current?.drafts.get(id);
    if (d) return { page: d.page, points: d.points.slice(), ...(d.issue ? { issue: d.issue } : {}) };
  }
  multiplier(t: number) {
    return this.current ? pageBonus(this.current.page, t) : 1;
  }

  cast(c: SignatureContext) {
    if (this.current) return;
    const start = c.tick,
      people = c.targets.filter(person),
      n = people.length;
    this.nextSignatureAt = start + HZ;
    if (!n) return;
    const visit = this.visit++;
    const here = (i: number) => people[(this.cursor + i) % n];
    // If someone is standing in a pit, look for dry paper near another
    // witness first. Never let an unsafe player origin suppress
    // the entire attack. The boss itself can provide a dry anchor.
    let site: PaperSite | undefined;
    for (let i = 0; i < Math.min(n, 4) && !site; i++) site = findPage(c, here(i), visit);
    site ??= findPage(c, c.boss, visit);
    if (!site) return;
    const targets: string[] = [],
      prints: Ink[] = [];
    for (let i = 0; i < Math.min(4, n); i++) {
      const p = here(i);
      targets.push(p.id);
      prints.push({ x: p.x, y: p.y, at: start + r.first + i * 6, index: i, copy: false });
    }
    this.cursor = (this.cursor + (n <= 4 ? 1 : targets.length)) % n;
    const { left, right, landing, angle } = site,
      center = offset(left, angle, pageWidth / 2);
    const hard = c.variant === 'crazed',
      two = c.brutal || c.phase >= 1;
    const hands: Hand[] = [];
    for (const second of [false, true]) {
      const a = angle + (second ? Math.PI / 2 : 0),
        to = second ? left : center;
      for (const side of [-1, 1])
        hands.push({
          from: offset(to, a, side * 465),
          to,
          at: start + (second ? r.down : r.across),
          second,
        });
    }
    const page: Page = {
      ...site,
      kind: 'endless-page',
      id: c.id(),
      start,
      at: start + r.first,
      until: start + r.end,
      center,
      figures: two ? [left, right] : [left],
      blot: hard || (c.brutal && c.phase >= 1),
      copies: hard && c.phase >= 1,
      trapped: 0,
      prints,
      hands,
      cuts: [],
      last: this.previous,
      arrive: start + r.arrive,
      repeat: c.phase >= 2 ? start + r.repeat : 0,
      bell: start + r.bell,
      reverse: c.phase >= 3 ? start + r.reverse : 0,
      gap: r.gap,
      gapAngle: direction(landing, left),
      returnAngle: direction(landing, right),
    };
    this.previous = undefined;
    this.current = { page, targets, drafts: new Map(), lifted: new Set(), hits: new Set() };
    this.nextSignatureAt = start + r.cycle;
    c.cueSound?.('page-call');
  }

  private draw(c: SignatureContext, turn: Turn) {
    const { page: q, drafts, lifted } = turn,
      t = c.tick;
    const held = new Set(c.interactors),
      present = new Set<string>();
    for (const p of c.targets) {
      if (!person(p)) continue;
      const id = p.id,
        down = held.has(id);
      present.add(id);
      if (!down) lifted.delete(id);
      let d = drafts.get(id);
      if (d?.issue) {
        if (d.until > t && !(down && !lifted.has(id))) continue;
        drafts.delete(id);
        d = undefined;
      }
      if (!d) {
        if (
          down &&
          !lifted.has(id) &&
          distance(p, q.center) <= 154 &&
          (rescued(q) < (q.figures.length === 2 ? 3 : 1) || (q.blot && !q.trapped))
        )
          drafts.set(id, begin(q.id, p));
        continue;
      }
      const loop = trace(c, d, p, down, q.center);
      if (!loop && !d.issue) continue;
      if (down) lifted.add(id);
      if (!loop) continue;
      let saved = 0;
      for (const [i, point] of q.figures.entries()) if (enclosed(loop, point, 7)) saved |= 1 << i;
      if (q.blot && !q.trapped && enclosed(loop, q.center)) {
        if (saved || !enclosed(loop, q.center, 7)) {
          lift(d, t, 'blot');
          continue;
        }
        q.trapped = t;
        c.cueSound?.('page-blot');
      } else {
        // Credit each person once, even if several loops close on the
        // same tick. Two separate rescues don't produce a joined stencil.
        const added = saved & ~rescued(q);
        if (!added) {
          lift(d, t, 'empty');
          continue;
        }
        q.cuts.push({ points: loop, saved: added, at: t });
        c.cueSound?.(added === 3 ? 'page-pair' : 'page-cut');
        c.hurtBoss?.((c.bossMaximumHealth ?? 0) * r.rescue * (added === 3 ? 2 : 1), id);
      }
      drafts.delete(id);
    }
    for (const id of drafts.keys()) if (!present.has(id)) drafts.delete(id);
    for (const id of lifted) if (!present.has(id)) lifted.delete(id);
  }

  step(c: SignatureContext) {
    const turn = this.current;
    if (!turn) return;
    const { page: q, hits } = turn,
      t = c.tick,
      age = t - q.start;
    if (t >= q.until) {
      this.previous = pairCut(q)?.points;
      this.current = undefined;
      return;
    }
    if (age < r.down) this.draw(c, turn);
    else turn.drafts.clear();
    if (t === q.arrive) {
      c.relocateBoss?.(q.landing);
      c.cueSound?.('page-fall');
      q.last = undefined;
      if (q.copies && !q.trapped) {
        for (const [i, id] of turn.targets.entries()) {
          const p = c.targets.find((a) => a.id === id && person(a));
          if (p)
            q.prints.push({ x: p.x, y: p.y, at: q.start + r.copy + i * 5, index: i, copy: true });
        }
        c.cueSound?.('page-copy');
      }
    }
    // Once the second stroke lands, the page can't change. Echo the
    // original prints on blank paper or press the exact cutouts instead.
    const press = t === q.repeat && !!rescued(q);
    const repeat = t === q.repeat && !press;
    const stamps = q.prints.filter((m) => (repeat ? !m.copy : m.at === t && (!m.copy || !q.trapped)));
    const hands = q.hands.filter((h) => h.at === t && (!h.second || !q.trapped));
    if (press || stamps.length) c.cueSound?.('page-stamp');
    if (hands.length) c.cueSound?.('page-cross');
    if (t === q.bell) c.cueSound?.('page-wave');
    if (q.reverse && t === q.reverse) c.cueSound?.('page-return');
    const wave = t >= q.bell ? paperWave(q, t) : undefined;
    if (!stamps.length && !hands.length && !wave) return;
    for (const p of c.targets) {
      const from = { x: p.oldX, y: p.oldY };
      const strike = (part: string, amount: number) => {
        const key = part + ':' + p.id;
        if (hits.has(key)) return;
        hits.add(key);
        c.damage(p.id, amount * c.damageScale, 'direct');
      };
      if (
        stamps.some((m) => segmentCircle(from, p, m, r.stamp + 9) !== null) &&
        !(q.last && enclosed(q.last, p))
      )
        strike(repeat ? 'repeat' : age < r.arrive ? 'stamp' : 'copy', 16);
      if (sheltered(q, p)) {
        if (press) strike('press', 18);
        continue;
      }
      if (hands.some((h) => serviceBeamContact(from, p, handBeam(h))))
        strike(age === r.across ? 'across' : 'down', 19);
      if (wave && serviceRingContact(from, p, wave)) strike(wave.back ? 'back' : 'wave', 16);
    }
  }
}
