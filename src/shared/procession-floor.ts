import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type Carpet = { x1:number; y1:number; x2:number; y2:number; width:number };
const body = 58, bearer = 22, walker = 9;
const bearings = Array.from({ length: 24 }, (_, i) => i * Math.PI / 12);
const corners = [0, 1, 2, 3];
const at = (p:Vec, a:number, d:number) => ({ x:p.x + d * Math.cos(a), y:p.y + d * Math.sin(a) });
const face = (p:Vec, to:Vec) => Math.atan2(to.y - p.y, to.x - p.x);
export const litterCorner = (p:Vec, i:number) => ({ x:p.x + (i % 2 ? 85 : -85), y:p.y + (i < 2 ? -55 : 55) });

export function litterClear(floor:Floor, from:Vec, to:Vec) {
  const bounds = bossMovementBounds('crown-procession', floor.bounds ?? { x:0, y:0, width:1600, height:1000 }, body);
  const inside = (p:Vec) => p.x >= bounds.x+1 && p.x <= bounds.x+bounds.width-1 &&
    p.y >= bounds.y+1 && p.y <= bounds.y+bounds.height-1;
  return inside(from) && inside(to) && clearCaliperFloor(floor, from, to, body+1) &&
    corners.every(i => clearCaliperFloor(floor, litterCorner(from,i), litterCorner(to,i), bearer+1));
}

// A direct line to the feet is not enough when the throne or another shoulder takes the shot first.
export function bearerSight(floor:Floor, eye:Vec, throne:Vec, i:number) {
  const p = litterCorner(throne,i);
  return clearCaliperFloor(floor,eye,p,4) && segmentCircle(eye,p,throne,body+4) === null &&
    corners.every(j => j === i || segmentCircle(eye,p,litterCorner(throne,j),bearer+4) === null);
}

export function litterStart(floor:Floor, origin:Vec, eye:Vec) {
  const b = floor.bounds ?? { x:0, y:0, width:1600, height:1000 };
  let best:Vec|undefined, cost = Infinity;
  function consider(p:Vec) {
    const d = distance(p,eye);
    const score = distance(p,origin)*.18 + Math.abs(d-455) + Math.max(0,320-d)*3;
    if (score >= cost || !litterClear(floor,p,p)) return;
    const value = score + (clearCaliperFloor(floor,eye,p,4) ? 0 : 300) +
      (corners.some(i => bearerSight(floor,eye,p,i)) ? 0 : 600) +
      (bearings.some(a => litterClear(floor,p,at(p,a,224))) ? 0 : 450);
    if (value < cost) { cost = value; best = { x:p.x, y:p.y }; }
  }
  consider(origin);
  if (!cost) return best;
  for (let y=b.y+84; y<b.y+b.height-78; y+=34)
    for (let x=b.x+112; x<b.x+b.width-108; x+=34) consider({ x,y });
  return best;
}

// The five parallel sweeps have to fit together for the entire walk, including after a halt.
export function litterDestination(floor:Floor, from:Vec, eye:Vec, serial:number) {
  const aim = face(from,eye), side = serial%2 ? -1 : 1;
  let end = { x:from.x, y:from.y }, cost = Infinity;
  for (const offset of bearings) {
    const angle = aim + offset*side + .46*side;
    for (const length of [508,456,396,340,276,212,152,99,54,24]) {
      const p = at(from,angle,length), d = distance(p,eye);
      const score = Math.abs(d-318) + Math.max(0,230-d)*2 - .72*length + 1.9*Math.max(0,210-length) - 38*Math.sin(angle-aim)*side;
      if (score >= cost || !litterClear(floor,from,p)) continue;
      const value = score + (clearCaliperFloor(floor,eye,p,4) ? 0 : 315) +
        (corners.some(i => bearerSight(floor,eye,p,i)) ? 0 : 195);
      if (value < cost) { cost = value; end = p; }
    }
  }
  return end;
}

export function carpetExit(floor:Floor, origin:Vec, carpets:readonly Carpet[]) {
  const clear = (p:Vec) => carpets.every(line => !serviceBeamContact(p,p,line,walker+9));
  if (clear(origin)) return { x:origin.x, y:origin.y };
  for (const d of [49,74,102,134,158]) for (const angle of bearings) {
    const p = at(origin,angle,d);
    if (clearCaliperFloor(floor,origin,p,walker-.02) && clear(p)) return p;
  }
}

// Clip each end separately. Near corners prefer smaller printing blocks over a partial hitbox in cover.
export function royalCarpet(floor:Floor, eye:Vec, origin:Vec, phase:number, others:readonly Vec[]) {
  if (!clearCaliperFloor(floor,origin,origin,walker-.02)) return;
  const heading = face(eye,origin);
  // A long roll down a one-body passage can cover both ways out. Re-test a short one.
  for (const reach of [182,63]) for (const radius of [45,37,29,20,14,8]) {
    const places = [origin,...bearings.map(angle => at(origin,angle,radius*.78))];
    for (const center of places) {
      if (!clearCaliperFloor(floor,center,center,radius+.5)) continue;
      const angles = phase === 3 ? [heading,heading+Math.PI/3,heading-Math.PI/3] :
        phase === 2 ? [heading,heading+Math.PI/2] : phase === 1 ? [heading+Math.PI/2,heading] : [heading];
      const carpets = angles.map((angle,i) => {
        const first = phase === 1 && i === 1 ? center : caliperRayEnd(floor,center,angle+Math.PI,reach,radius+.5);
        const last = caliperRayEnd(floor,center,angle,reach,radius+.5);
        return { x1:first.x, y1:first.y, x2:last.x, y2:last.y, width:radius*2 };
      });
      const exit = carpetExit(floor,origin,carpets);
      if (exit && others.every(p => p === origin || carpetExit(floor,p,carpets))) return { carpets, exit };
    }
  }
}
