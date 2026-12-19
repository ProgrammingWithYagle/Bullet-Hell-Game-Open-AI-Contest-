import { clamp, distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

export const tripletFloor = {
  keeperRadius:30,
  keeperClearance:47,
  keeperSeparation:78,
  signalRadius:38,
  beamWidth:24,
  gap:185,
  margin:60,
  edgeBuffer:12,
} as const;
type Floor = { bounds:Rect; walls:readonly Rect[]; pits:readonly (Vec & { radius:number })[] };
export type TripletAxis = 'east-west' | 'north-south';
export type TripletPassage = {
  aim:Vec;
  axes:readonly TripletAxis[];
  turn?:Vec;
};
const bearings=Array.from({length:16},(_,index)=>({
  x:Math.cos(index*Math.PI/8),
  y:Math.sin(index*Math.PI/8),
}));

export function tripletClear(floor: Floor, from: Vec, to: Vec, radius: number) {
  const b=floor.bounds;
  return to.x>=b.x+radius && to.x<=b.x+b.width-radius &&
    to.y>=b.y+radius && to.y<=b.y+b.height-radius &&
    !floor.walls.some(wall=>segmentRect(from,to,wall,radius)!==null) &&
    !floor.pits.some(pit=>segmentCircle(from,to,pit,pit.radius+radius)!==null);
}

function near(floor: Floor, center: Vec, radii: readonly number[], pad: number): Vec[] {
  const b=floor.bounds;
  const bounded=(p: Vec) => ({
    x:clamp(p.x,b.x+pad,b.x+b.width-pad),
    y:clamp(p.y,b.y+pad,b.y+b.height-pad),
  });
  return [bounded(center),...radii.flatMap(length=>bearings.map(d=>bounded({
    x:center.x+d.x*length,y:center.y+d.y*length,
  })))];
}

export function placeTriplet(floor: Floor, target: Vec, others: readonly Vec[]) {
  const pad=tripletFloor.keeperClearance;
  return near(floor,target,[52,91,147,218,330,480],pad).find(point=>
    tripletClear(floor,point,point,pad) &&
    others.every(other=>distance(point,other)>=tripletFloor.keeperSeparation));
}

export function walkTriplet(floor: Floor, current: Vec, planned: Vec, others: readonly Vec[], amount: number) {
  const remain=distance(current,planned);
  if (remain<.5) return;
  const stride=Math.min(remain,amount);
  const angle=Math.atan2(planned.y-current.y,planned.x-current.x);
  const options=[0,.34,-.34,.78,-.78];
  return options.map(turn=>({
    x:current.x+Math.cos(angle+turn)*stride,
    y:current.y+Math.sin(angle+turn)*stride,
  })).find(point=>tripletClear(floor,current,point,tripletFloor.keeperClearance) &&
    others.every(other=>segmentCircle(current,point,other,tripletFloor.keeperSeparation-2)===null));
}

const halfGap = (tripletFloor.gap + tripletFloor.beamWidth) / 2;
const axisMargin = tripletFloor.margin + halfGap + tripletFloor.edgeBuffer;
function passageAlong(floor: Floor, target: Vec, axes: readonly TripletAxis[], withTurn=false): TripletPassage | undefined {
  const b=floor.bounds;
  const pad=tripletClear(floor,target,target,11)?11:9;
  if (!tripletClear(floor,target,target,pad)) return;
  const radius=withTurn?205:165;
  const ranges=withTurn?[30,65,104,148,182,205]:[22,48,78,110,145];
  const turns=withTurn ? near(floor,target,[27,54,88,118,151],pad)
    .filter(point=>distance(target,point)>5 && tripletClear(floor,target,point,pad)) : [];
  for (const point of near(floor,target,ranges,tripletFloor.signalRadius)) {
    const x=axes.includes('east-west')?clamp(point.x,b.x+axisMargin,b.x+b.width-axisMargin):point.x;
    const y=axes.includes('north-south')?clamp(point.y,b.y+axisMargin,b.y+b.height-axisMargin):point.y;
    const candidate={x,y};
    if (distance(candidate,target)>radius ||
        !tripletClear(floor,candidate,candidate,tripletFloor.signalRadius)) continue;
    if (tripletClear(floor,target,candidate,pad)) return {aim:candidate,axes};
    const turn=turns.find(point=>distance(target,point)+distance(point,candidate)<=radius &&
      tripletClear(floor,point,candidate,pad));
    if (turn) return {aim:candidate,axes,turn};
  }
}

export function tripletPassage(floor: Floor, target: Vec, axes: readonly TripletAxis[]) {
  const primary=axes[0];
  const other=primary==='east-west'?'north-south':'east-west';
  const parallel=axes.map(()=>primary);
  const alternate=axes.map(()=>other);
  return passageAlong(floor,target,axes) ??
    (axes.includes(other) ? passageAlong(floor,target,parallel) : undefined) ??
    passageAlong(floor,target,alternate) ??
    passageAlong(floor,target,parallel,true) ?? passageAlong(floor,target,alternate,true);
}

export function tripletBeamEdges(bounds: Rect, center: Vec, axis: TripletAxis) {
  const {x,y}=center;
  const {margin}=tripletFloor;
  const west=bounds.x+margin, east=bounds.x+bounds.width-margin;
  const north=bounds.y+margin, south=bounds.y+bounds.height-margin;
  if (axis==='east-west') return [
    [{x:west,y},{x:x-halfGap,y}],
    [{x:x+halfGap,y},{x:east,y}],
  ] as const;
  return [
    [{x,y:north},{x,y:y-halfGap}],
    [{x,y:y+halfGap},{x,y:south}],
  ] as const;
}
