import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import { regentApproach } from './regent-floor.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
const world = { x: 0, y: 0, width: 1600, height: 1000 };
type Axis = 'x' | 'y';
const other = (axis: Axis) => (axis === 'x' ? 'y' : 'x');
export type SaltTrack = { axis: Axis; origin: Vec; stride: number };
export type SaltBar = { a: Vec; b: Vec; width: number };
export const saltWidth = 25;
export function saltPoint(t: SaltTrack, step: number, cross = 0, side = 0): Vec {
  const p = { ...t.origin };
  p[t.axis] += step * t.stride + cross;
  p[other(t.axis)] += side;
  return p;
}

function open(f: Floor, b: Rect, x: number, y: number, w: number, h: number) {
  if (x - w <= b.x || x + w >= b.x + b.width || y - h <= b.y || y + h >= b.y + b.height) return false;
  for (const o of f.obstacles)
    if (x + w >= o.x && x - w <= o.x + o.width && y + h >= o.y && y - h <= o.y + o.height) return false;
  for (const pit of f.hazardCircles ?? []) {
    const dx = Math.max(0, Math.abs(x - pit.x) - w),
      dy = Math.max(0, Math.abs(y - pit.y) - h);
    if (dx * dx + dy * dy <= pit.radius * pit.radius) return false;
  }
  return true;
}

// Each flank needs three legal landings, not a single empty rectangle enclosing
// the entire room. The wings can terminate on different pieces of scenery.
const cached = new WeakMap<Rect[], { key: string; tracks: SaltTrack[] }>();
function chart(f: Floor) {
  const b = f.bounds ?? world,
    key = JSON.stringify([b, f.obstacles, f.hazardCircles]);
  const old = cached.get(f.obstacles);
  if (old?.key === key) return old.tracks;
  const tracks: SaltTrack[] = [];
  for (const axis of ['x', 'y'] as const) {
    const start = tracks.length;
    for (
      let s = b[other(axis)] + 154;
      s < b[other(axis)] + (axis === 'x' ? b.height : b.width) - 150;
      s += 20
    ) {
      const strip: (Vec | undefined)[] = [];
      for (let a = b[axis] + 48; a < b[axis] + (axis === 'x' ? b.width : b.height) - 44; a += 12) {
        const x = axis === 'x' ? a : s,
          y = axis === 'x' ? s : a;
        const room =
          open(f, b, x, y, axis === 'x' ? 44 : 100, axis === 'x' ? 100 : 44) &&
          open(f, b, x, y, axis === 'x' ? 14 : 150, axis === 'x' ? 150 : 14);
        strip.push(room ? { x, y } : undefined);
      }
      for (const [i, origin] of strip.entries()) {
        if (!origin) continue;
        for (const sign of [1, -1]) {
          for (const n of [6, 4, 3, 2, 1]) {
            const d = sign * n;
            if (!strip[i + d] || !strip[i + d * 2]) continue;
            const end = strip[i + d * 2]!;
            if (!clearCaliperFloor(f, origin, end, 10)) continue;
            tracks.push({ origin, axis, stride: d * 12 });
            break;
          }
        }
      }
    }
    let low = Infinity,
      high = -Infinity;
    for (let i = start; i < tracks.length; i++) {
      const t = tracks[i],
        end = t.origin[axis] + 2 * t.stride;
      if (t.stride < 0) high = Math.max(high, end);
      else low = Math.min(low, end);
    }
    let kept = start;
    for (let i = start; i < tracks.length; i++) {
      const t = tracks[i],
        end = t.origin[axis] + 2 * t.stride;
      if (t.stride < 0 ? end - low >= 120 : high - end >= 120) tracks[kept++] = t;
    }
    tracks.length = kept;
  }
  cached.set(f.obstacles, { key, tracks });
  return tracks;
}

// Reserve a reachable gate first. The far threshold may have its own offset,
// but must always face it with space to cross both on the innermost step.
export function saltCourse(f: Floor, p: Vec, turn: number) {
  const tracks = chart(f);
  let near: SaltTrack | undefined,
    best = Infinity;
  const prefer = turn % 2 ? 'x' : 'y';
  for (const t of tracks) {
    const { axis, origin, stride } = t;
    const dx = p.x - origin.x,
      dy = p.y - origin.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const score =
      Math.abs(length - 118) +
      Math.abs(Math.abs(origin[other(axis)] - p[other(axis)]) - 80) * 0.35 +
      (axis === prefer ? 0 : 48) +
      (72 - Math.abs(stride)) * 0.85 +
      Math.max(0, length - 215);
    if (score < best && clearCaliperFloor(f, p, origin, 8.98)) {
      near = t;
      best = score;
    }
  }
  if (!near || distance(near.origin, p) > 265) {
    let limit = near ? distance(near.origin, p) : 700;
    for (const t of tracks) {
      const approach = regentApproach(f, p, t.origin, limit);
      if (approach && approach.length < limit) {
        near = t;
        limit = approach.length;
      }
    }
  }
  if (!near) return;
  const { axis, origin, stride } = near,
    sign = Math.sign(stride);
  let far: SaltTrack | undefined;
  best = Infinity;
  for (const t of tracks) {
    if (t.axis !== axis || t.stride * sign >= 0) continue;
    const space = (t.origin[axis] - origin[axis] + 2 * (t.stride - stride)) * sign;
    if (space < 120) continue;
    const lateral = t.origin[other(axis)] - origin[other(axis)];
    const score =
      Math.abs(space - 218) +
      Math.abs(lateral - (turn % 4 < 2 ? 1 : -1) * 110) * 0.7 +
      (72 - Math.abs(t.stride)) * 1.2;
    if (score < best) {
      far = t;
      best = score;
    }
  }
  if (far) return [near, far] as const;
}

function reach(f: Floor, a: Vec, axis: Axis, sign: number, width: number) {
  const b = f.bounds ?? world,
    margin = width / 2 + 0.2;
  const length =
    sign > 0 ? b[axis] + (axis === 'x' ? b.width : b.height) - margin - a[axis] : a[axis] - b[axis] - margin;
  const to = { ...a };
  to[axis] += sign * length;
  let scale = 1;
  for (const wall of f.obstacles) scale = Math.min(scale, segmentRect(a, to, wall, margin)?.t ?? 1);
  for (const pit of f.hazardCircles ?? [])
    scale = Math.min(scale, segmentCircle(a, to, pit, pit.radius + margin) ?? 1);
  const end = { ...a };
  end[axis] += sign * length * scale;
  return end;
}

export function saltBars(f: Floor, t: SaltTrack, step: number): SaltBar[] {
  return [-1, 1].map((sign) => {
    // Round tips consume half a linewidth on each side of the 200 px opening.
    const a = saltPoint(t, step, 0, sign * (100 + saltWidth / 2));
    return { a, b: reach(f, a, other(t.axis), sign, saltWidth), width: saltWidth };
  });
}

const along = (origin: Vec, angle: number, length: number) => ({
  x: origin.x + Math.cos(angle) * length,
  y: origin.y + Math.sin(angle) * length,
});
const compass = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);
function facet(f: Floor, p: Vec, angle: number, width: number) {
  const bounds = f.bounds ?? world,
    pad = width / 2 + 0.2;
  const q = along(p, angle, 630);
  let t = 1;
  for (const k of ['x', 'y'] as const) {
    const d = q[k] - p[k];
    if (!d) continue;
    const edge = bounds[k] + (d > 0 ? (k === 'x' ? bounds.width : bounds.height) - pad : pad);
    t = Math.min(t, (edge - p[k]) / d);
  }
  for (const wall of f.obstacles) t = Math.min(t, segmentRect(p, q, wall, pad)?.t ?? 1);
  for (const pit of f.hazardCircles ?? []) t = Math.min(t, segmentCircle(p, q, pit, pit.radius + pad) ?? 1);
  return along(p, angle, t * 630);
}

// Only commit a crystal fan after finding a dry straight walk out of it.
// Exit is a planning witness. It is never sent to the client.
export function saltCrystal(f: Floor, p: Vec, count: number, angle: number) {
  if (!clearCaliperFloor(f, p, p, 8.98)) return;
  const width = [34, 26, 20, 16].find((w) => clearCaliperFloor(f, p, p, w / 2 + 0.3))!;
  for (const rotation of [0, 0.5, 0.25, 0.75]) {
    const start = angle + (rotation * Math.PI) / count;
    const bars = Array.from({ length: count }, (_, i) => {
      const heading = start + (Math.PI * i) / count;
      return { a: facet(f, p, heading, width), b: facet(f, p, heading + Math.PI, width), width };
    });
    for (const length of [76, 103, 132, 54])
      for (const offset of compass) {
        const exit = along(p, start + Math.PI / (2 * count) + offset, length);
        if (!clearCaliperFloor(f, p, exit, 8.98)) continue;
        if (bars.every((bar) => segmentCircle(bar.a, bar.b, exit, bar.width / 2 + 18) === null))
          return { bars, exit };
      }
  }
}

type Court = Floor & Pick<SignatureContext, 'boss' | 'radius'>;
export function saltProcession(c: Court, p: Vec, turn: number) {
  const radius = c.radius;
  const b = bossMovementBounds('salt-patriarch', c.bounds ?? world, radius);
  const fits = (q: Vec) =>
    q.x >= b.x + 1 &&
    q.x <= b.x + b.width - 1 &&
    q.y >= b.y + 1 &&
    q.y <= b.y + b.height - 1 &&
    clearCaliperFloor(c, q, q, radius + 1.1);
  const sight = (q: Vec) => c.obstacles.every((w) => segmentRect(p, q, w, 6) === null);
  const angle = turn * 2.4;
  const goal = along(p, angle, 208);
  let landing: Vec | undefined,
    score = Infinity;
  function offer(q: Vec) {
    if (!fits(q) || distance(p, q) < 116 || distance(c.boss, q) < radius * 2 + 15) return;
    const s = distance(goal, q) * 0.36 + Math.abs(distance(p, q) - 208) + (sight(q) ? 0 : 900);
    if (s < score) {
      score = s;
      landing = q;
    }
  }
  for (const length of [208, 160, 124, 252, 300, 370])
    for (const a of compass) offer(along(p, angle + a, length));
  if (score >= 900) {
    for (let x = b.x + 2; x <= b.x + b.width - 1; x += 30)
      for (let y = b.y + 2; y <= b.y + b.height - 1; y += 30) offer({ x, y });
  }
  if (!landing) return;
  const tangent = Math.atan2(landing.y - p.y, landing.x - p.x) + ((turn % 2 ? -1 : 1) * Math.PI) / 2;
  let end = landing;
  score = Infinity;
  for (const length of [150, 110, 76, 44])
    for (const a of compass) {
      const q = along(landing, tangent + a, length);
      if (!fits(q) || distance(q, p) < 105 || !clearCaliperFloor(c, landing, q, radius + 1.1)) continue;
      const s =
        (150 - length) * 0.6 +
        Math.abs(distance(q, p) - 216) * 0.6 +
        (sight(q) ? 0 : 900) +
        (1 - Math.cos(a)) * 22;
      if (s < score) {
        score = s;
        end = q;
      }
    }
  return { landing, end };
}
