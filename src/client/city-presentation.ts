import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { CityJaw, CityTongue, CityCrush } from '../shared/city-eater.ts';
import { cityBands, citySizes } from '../shared/city-floor.ts';
import type { RaidLane, RaidProp } from '../shared/raid-director.ts';
import type { Vec } from '../shared/protocol.ts';
import { clamp, distance, type Rect } from '../shared/geometry.ts';

type Pen = Phaser.GameObjects.Graphics;
const ink = 0x121923,
  chalk = 0xffe7b1,
  jade = 0x86f6d9,
  ember = 0xff946e;

export function cityFrame(cues: readonly BossCue[], now: number, reduced: boolean) {
  const j = cues.find((q): q is CityJaw => q.kind === 'raid-jaw' && now < q.until);
  if (!j) return 0;
  const releases = cues.filter(
    (q): q is CityTongue | CityCrush =>
      (q.kind === 'raid-tongue' || q.kind === 'raid-crush') && now >= q.warnAt && now < q.until,
  );
  if ((now >= j.at && now < j.at + 7) || releases.some((q) => now >= q.at && now < q.at + 7)) return 4;
  if (now < j.at) {
    if (reduced) return 2;
    return now < j.start + 15 ? 1 : now < j.at - 16 ? 2 : 3;
  }
  if (releases.some((q) => q.at > now)) return reduced ? 3 : releases.some((q) => q.at - now < 12) ? 3 : 5;
  return now < j.openUntil || now - j.at < 15 ? 6 : 0;
}
function line(g: Pen, a: Vec, b: Vec, w: number, color: number, alpha = 1) {
  g.lineStyle(w, color, alpha).lineBetween(a.x, a.y, b.x, b.y);
}
function dial(g: Pen, p: Vec, r: number, fraction: number, color: number) {
  g.lineStyle(6, ink, 0.93).strokeCircle(p.x, p.y, r);
  g.lineStyle(1, color, 0.6).strokeCircle(p.x, p.y, r);
  if (fraction > 0)
    g.lineStyle(4, color, 1)
      .beginPath()
      .arc(p.x, p.y, r, -Math.PI / 2, 2 * Math.PI * clamp(fraction, 0, 1) - Math.PI / 2)
      .strokePath();
}
function chevron(g: Pen, p: Vec, theta: number, r: number, color: number) {
  const dx = Math.cos(theta) * r,
    dy = Math.sin(theta) * r;
  for (const w of [7, 3])
    g.lineStyle(w, w === 7 ? ink : color, 1)
      .lineBetween(p.x - dx * 0.6 + dy * 0.76, p.y - dy * 0.6 - dx * 0.76, p.x + dx * 0.5, p.y + dy * 0.5)
      .lineBetween(p.x + dx * 0.5, p.y + dy * 0.5, p.x - dx * 0.6 - dy * 0.76, p.y - dy * 0.6 + dx * 0.76);
}
function tooth(g: Pen, p: Vec, tint: number, size = 1) {
  const lip = [
    [-13, -13],
    [-6, -17],
    [1, -14],
    [8, -17],
    [14, -11],
    [10, 4],
    [5, 15],
    [0, 6],
    [-6, 15],
    [-11, 4],
    [-13, -13],
  ];
  g.fillStyle(ink, 0.96).fillCircle(p.x, p.y, 22 * size);
  g.lineStyle(size < 1 ? 2 : 3, tint, 1)
    .beginPath()
    .moveTo(p.x - 13 * size, p.y - 13 * size);
  for (const [x, y] of lip.slice(1)) g.lineTo(p.x + x * size, p.y + y * size);
  g.strokePath();
}

// The large sides of the jaw are square all the way to the arena edge.
// Triangles point into the dangerous half, never into the street.
export function drawBite(g: Pen, l: RaidLane, now: number, hc: boolean) {
  const vertical = l.x1 === l.x2,
    sign = l.index ? 1 : -1,
    color = hc ? 0xffffff : ember;
  const box = vertical
    ? { x: l.x1 - l.width / 2, y: l.y1, width: l.width, height: l.y2 - l.y1 }
    : { x: l.x1, y: l.y1 - l.width / 2, width: l.x2 - l.x1, height: l.width };
  const edge = (vertical ? l.x1 : l.y1) - (sign * l.width) / 2;
  const length = vertical ? box.height : box.width;
  const pt = (i: number, d: number) =>
    vertical ? { x: edge + d * sign, y: box.y + i } : { x: box.x + i, y: edge + d * sign };
  g.fillStyle(color, now >= l.at ? 0.24 : hc ? 0.16 : 0.105).fillRect(box.x, box.y, box.width, box.height);
  line(g, pt(0, 0), pt(length, 0), 7, ink);
  line(g, pt(0, 0), pt(length, 0), 3, color);
  for (let i = 22; i < length - 12; i += 46) {
    const a = pt(i - 11, 0),
      b = pt(i + 11, 0),
      tip = pt(i, Math.min(15, l.width));
    g.fillStyle(color, 0.88).fillTriangle(a.x, a.y, b.x, b.y, tip.x, tip.y);
  }
  for (let i = 44; i < length; i += 120)
    chevron(
      g,
      pt(i, -22),
      vertical ? (sign > 0 ? Math.PI : 0) : (-sign * Math.PI) / 2,
      11,
      hc ? 0xffffff : jade,
    );
}
// Draw the union of legal player centers, never the bounding box of a crowd.
// In particular two 96px arches can touch and still leave a lethal seam.
export function cityShelter(doors: readonly Vec[]) {
  const tiles: Rect[] = [],
    edges: [Vec, Vec][] = [];
  const r = citySizes.arch - citySizes.feet;
  for (const along of ['x', 'y'] as const) {
    const across = along === 'x' ? 'y' : 'x';
    const cuts = [...new Set(doors.flatMap((d) => [d[along] - r, d[along] + r]))].sort((a, b) => a - b);
    const order = [...doors].sort((a, b) => a[across] - b[across]);
    let active = new Map<number, Vec>();
    for (let i = 1; i < cuts.length; i++) {
      const left = cuts[i - 1],
        right = cuts[i],
        spans: [number, number][] = [];
      for (const d of order) {
        if (d[along] + r <= left || d[along] - r >= right) continue;
        const a = d[across] - r,
          b = d[across] + r,
          last = spans.at(-1);
        if (last && last[1] >= a) last[1] = Math.max(last[1], b);
        else spans.push([a, b]);
      }
      const next = new Map<number, Vec>();
      for (const [a, b] of spans) {
        if (along === 'x') tiles.push({ x: left, y: a, width: right - left, height: b - a });
        for (const level of [a, b]) {
          const end = along === 'x' ? { x: right, y: level } : { x: level, y: right };
          const prior = active.get(level);
          if (prior) {
            prior[along] = right;
            next.set(level, prior);
          } else {
            edges.push([along === 'x' ? { x: left, y: level } : { x: level, y: left }, end]);
            next.set(level, end);
          }
        }
      }
      active = next;
    }
  }
  return { tiles, edges };
}

function drawShelters(g: Pen, raised: readonly Vec[], safe: number) {
  const { tiles, edges } = cityShelter(raised);
  for (const [tint, opacity] of [
    [ink, 0.83],
    [safe, 0.16],
  ])
    for (const t of tiles) g.fillStyle(tint, opacity).fillRect(t.x, t.y, t.width, t.height);
  for (const [color, w] of [
    [ink, 7],
    [safe, 3],
  ]) {
    g.lineStyle(w, color, 1).beginPath();
    for (const [a, b] of edges) g.moveTo(a.x, a.y).lineTo(b.x, b.y);
    g.strokePath();
  }
}

export function drawDoors(g: Pen, fg: Pen, j: CityJaw, now: number, local: string, hc: boolean) {
  const safe = hc ? 0xffffff : jade,
    r = citySizes.arch;
  const own = j.doors.find((d) => d.owner === local);
  const raised = j.doors.filter((d) => d.progress === 1);
  if (now < j.at && raised.length) drawShelters(g, raised, safe);
  // Nearby unraised footprints need only their owner's chalk marks.
  // Once raised they are shared openings, even after disconnection.
  const list = j.doors.filter((d) => d !== own && d.progress >= 1);
  if (own) list.push(own);
  for (const d of list) {
    if (d.spent) continue;
    const { x, y } = d,
      mine = d === own;
    if (now >= j.at) {
      if (d.tooth) {
        // Teeth under a group must not hide the players who are lining up a tongue.
        const close = raised.some((q) => q !== d && !q.spent && distance(q, d) < 43);
        tooth(g, d, safe, close ? 0.52 : 1);
      }
      continue;
    }
    if (d.progress === 1) {
      if (mine || !raised.some((q) => q !== d && distance(q, d) < 74)) {
        g.lineStyle(3, safe, 1)
          .lineBetween(x - 11, y - r + 18, x - 3, y - r + 26)
          .lineBetween(x - 3, y - r + 26, x + 12, y - r + 12);
      }
      if (mine)
        for (const side of [-1, 1])
          chevron(g, { x: x + side * (r + 12), y }, side === 1 ? Math.PI : 0, 10, safe);
    } else {
      const h = 2 * r * d.progress;
      for (const side of [-1, 1]) {
        fg.lineStyle(4, chalk, 1)
          .lineBetween(x + side * r, y + r, x + side * r, y + r - h)
          .lineBetween(x + side * r, y + r, x + side * (r - 15), y + r);
        chevron(fg, { x: x + side * (r + 16), y }, side === 1 ? 0 : Math.PI, 11, chalk);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        g.lineStyle(2, chalk, 0.87)
          .beginPath()
          .arc(x, y, citySizes.stride, a, a + 0.28)
          .strokePath();
      }
    }
    if (mine)
      dial(fg, { x, y: y - r - 18 }, 12, (j.at - now) / (j.at - j.start), d.progress === 1 ? safe : chalk);
  }
}
export function drawTongue(
  h: Pen,
  f: Pen,
  t: CityTongue,
  j: CityJaw,
  now: number,
  hc: boolean,
  owner: string,
) {
  const aiming = now < t.lockAt,
    after = now >= t.at,
    door = t.caught < 0 ? undefined : j.doors[t.caught];
  const a = { x: t.x1, y: t.y1 },
    b = door ?? { x: t.x2, y: t.y2 };
  const d = distance(a, b),
    angle = Math.atan2(b.y - a.y, b.x - a.x);
  const track = (s: number, z = 0) => ({
    x: a.x + s * Math.cos(angle) - z * Math.sin(angle),
    y: a.y + s * Math.sin(angle) + z * Math.cos(angle),
  });
  const tint = hc ? 0xffffff : door ? jade : aiming ? chalk : ember;
  if (aiming || door) {
    for (let s = 0; s < d; s += 27) {
      const left = track(s),
        right = track(Math.min(s + 15, d));
      line(h, left, right, 7, ink);
      line(h, left, right, 3, tint);
    }
    if (door) {
      if (aiming) f.lineStyle(2, tint, 1).strokeCircle(door.x, door.y, 23);
      else f.lineStyle(3, tint, 1).strokeCircle(door.x, door.y, 27);
    }
    if (aiming && t.tracking === owner) {
      const mark = t.target;
      dial(f, mark, 27, (t.lockAt - now) / (t.lockAt - t.warnAt), tint);
      if (door)
        f.lineStyle(4, tint, 1)
          .lineBetween(mark.x - 8, mark.y + 15, mark.x - 1, mark.y + 21)
          .lineBetween(mark.x - 1, mark.y + 21, mark.x + 10, mark.y + 10);
    }
    return;
  }
  for (const band of cityBands(t)) {
    const a = { x: band.x1, y: band.y1 },
      b = { x: band.x2, y: band.y2 };
    const at = (s: number, z = 0) => ({
      x: a.x + s * Math.cos(angle) - z * Math.sin(angle),
      y: a.y + s * Math.sin(angle) + z * Math.cos(angle),
    });
    const radius = t.width / 2;
    line(h, a, b, t.width, tint, after ? 0.32 : 0.16);
    for (const p of [a, b]) h.fillStyle(tint, after ? 0.32 : 0.16).fillCircle(p.x, p.y, radius);
    for (const side of [-1, 1]) {
      line(h, at(0, side * radius), at(d, side * radius), 5, ink);
      line(h, at(0, side * radius), at(d, side * radius), 2, tint);
      const center = side < 0 ? a : b,
        theta = angle + (side < 0 ? Math.PI : 0);
      h.lineStyle(2, tint, 1)
        .beginPath()
        .arc(center.x, center.y, radius, theta - Math.PI / 2, theta + Math.PI / 2)
        .strokePath();
    }
    for (let i = 38; i < d; i += 102) {
      chevron(h, at(i), angle, 13, tint);
      if (t.returning) chevron(h, at(i - 14), angle, 13, tint);
    }
  }
  if (!after) dial(f, t.target, 25, (t.at - now) / (t.at - t.lockAt), tint);
}
function drawJaws(g: Pen, box: Rect, color: number, progress: number) {
  const { x, y, width: w, height: h } = box,
    across = w > h;
  g.fillStyle(color, progress > 0 ? 0.14 : 0.28).fillRect(x, y, w, h);
  g.lineStyle(6, ink, 0.93).strokeRect(x, y, w, h);
  g.lineStyle(3, color, 1).strokeRect(x, y, w, h);
  const depth = (across ? h : w) * (0.45 - 0.39 * clamp(progress, 0, 1));
  for (let i = 26; i < (across ? w : h) - 20; i += 54)
    for (const side of [-1, 1]) {
      const start = (across ? y : x) + (side < 0 ? (across ? h : w) : 0);
      if (across)
        g.fillStyle(color, 0.56).fillTriangle(
          x + i - 14,
          start,
          x + i + 14,
          start,
          x + i,
          start + depth * side,
        );
      else
        g.fillStyle(color, 0.56).fillTriangle(
          start,
          y + i - 14,
          start,
          y + i + 14,
          start + depth * side,
          y + i,
        );
    }
}
export function drawCrush(g: Pen, q: CityCrush, now: number, hc: boolean) {
  for (const box of q.boxes) drawJaws(g, box, hc ? 0xffffff : ember, (q.at - now) / (q.at - q.warnAt));
}
// These pips preview the order only during the bite. After it lands the
// tracking line itself identifies the attacker, including simultaneous casts.
export function cityWallPips(j: CityJaw, index: number, now: number) {
  if (now < j.start || now >= j.at) return 0;
  if (index === j.first || j.together) return 1;
  return j.second ? 2 : 0;
}
export function drawCityPart(f: Pen, part: RaidProp, j: CityJaw, now: number, hc: boolean) {
  const { x, y, radius: r } = part;
  if (part.role === 'core') {
    const tint = hc ? 0xffffff : jade;
    dial(f, part, r + 6, (j.openUntil - now) / Math.max(1, j.openUntil - j.openedAt), tint);
    for (const s of [-1, 1]) chevron(f, { x: x + s * (r + 17), y }, s === 1 ? Math.PI : 0, 10, tint);
  } else if (part.role === 'wall') {
    const pips = cityWallPips(j, part.index, now);
    for (let i = 0; i < pips; i++) {
      const k = x + (pips === 1 ? 0 : i * 15 - 7.5);
      f.fillStyle(ink, 1).fillRect(k - 6, y - r - 19, 12, 18);
      f.fillStyle(hc ? 0xffffff : chalk, 1).fillTriangle(k - 5, y - r - 16, k + 5, y - r - 16, k, y - r - 3);
    }
  }
}
