import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { clamp, distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

export type ColossusFloor = {
  bounds:Rect;
  walls:readonly Rect[];
  pits:readonly (Vec & {radius:number})[];
};
export type DragShape = { from:Vec; to:Vec; width:number; escape:Vec; direction:Vec };
const world:Rect={x:0,y:0,width:1600,height:1000};
const playerRadius=9;

export function colossusFloor(context:SignatureContext):ColossusFloor {
  return {bounds:context.bounds??world,walls:context.obstacles,pits:context.hazardCircles??[]};
}

export function clearColossusFloor(floor:ColossusFloor,from:Vec,to:Vec,padding:number) {
  const {bounds,walls,pits}=floor;
  for(const point of [from,to]) {
    if(point.x<bounds.x+padding || point.x>bounds.x+bounds.width-padding ||
       point.y<bounds.y+padding || point.y>bounds.y+bounds.height-padding) return false;
  }
  return walls.every(wall=>segmentRect(from,to,wall,padding)===null) &&
    pits.every(pit=>segmentCircle(from,to,pit,pit.radius+padding)===null);
}

export function dragToward(floor:ColossusFloor,target:Vec,direction:Vec,from:Vec,to:Vec,width:number):DragShape|undefined {
  const pad=width/2+playerRadius;
  if(!clearColossusFloor(floor,from,to,pad)) return;
  const middleDistance=(target.x-from.x)*direction.x+(target.y-from.y)*direction.y;
  const middle={x:from.x+direction.x*middleDistance,y:from.y+direction.y*middleDistance};
  if(middleDistance<18 || middleDistance>distance(from,to)-18 || distance(middle,target)>width/2-4) return;
  for(const side of [-1,1]) {
    const escape={x:middle.x-direction.y*(pad+24)*side,y:middle.y+direction.x*(pad+24)*side};
    if(distance(escape,target)<=146 && clearColossusFloor(floor,target,escape,playerRadius+2))
      return {from,to,width,escape,direction};
  }
}

export function planColossusDrag(floor:ColossusFloor,target:Vec,heading:number):DragShape|undefined {
  for(const [width,length] of [[148,270],[118,230],[92,174],[68,138]]) {
    for(const rotation of [0,Math.PI/2,-Math.PI/2,Math.PI,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]) {
      const angle=heading+rotation, direction={x:Math.cos(angle),y:Math.sin(angle)};
      for(const offset of [0,.26,-.26,.43,-.43]) {
        const origin={x:target.x-direction.x*(length*.28)-direction.y*width*offset,
          y:target.y-direction.y*(length*.28)+direction.x*width*offset};
        const ending={x:origin.x+direction.x*length,y:origin.y+direction.y*length};
        const route=dragToward(floor,target,direction,origin,ending,width);
        if(route) return route;
      }
    }
  }
}

export function dragToAnchor(floor:ColossusFloor,target:Vec,anchor:Vec):DragShape|undefined {
  const length=distance(target,anchor);
  if(length<70 || length>430) return;
  const direction={x:(anchor.x-target.x)/length,y:(anchor.y-target.y)/length};
  for(const width of [118,92,68]) {
    const from={x:target.x-direction.x*32,y:target.y-direction.y*32};
    const route=dragToward(floor,target,direction,from,anchor,width);
    if(route) return route;
  }
}

export function placeColossusAnchor(floor:ColossusFloor,near:Vec,around:Vec,occupied:readonly Vec[]) {
  const pad=33;
  const {bounds}=floor;
  for(const offset of [0,52,92,150,201]) {
    for(const heading of [0,Math.PI/2,-Math.PI/2,Math.PI,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]) {
      const p={x:clamp(near.x+Math.cos(heading)*offset,bounds.x+pad,bounds.x+bounds.width-pad),
        y:clamp(near.y+Math.sin(heading)*offset,bounds.y+pad,bounds.y+bounds.height-pad)};
      if(occupied.every(anchor=>distance(anchor,p)>75) && distance(p,around)>69 &&
         clearColossusFloor(floor,p,p,pad) && clearColossusFloor(floor,around,p,3)) return p;
    }
  }
}

export function planColossusStride(context:SignatureContext,anchor:Vec,span:number) {
  const {boss,radius}=context;
  const bounds=bossMovementBounds('chain-colossus',context.bounds??world,radius);
  const floor=colossusFloor(context);
  const heading=Math.atan2(anchor.y-boss.y,anchor.x-boss.x);
  for(const length of [span,span*.72,span*.47]) for(const offset of [0,.55,-.55,1.06,-1.06,1.57,-1.57,Math.PI]) {
    const angle=heading+offset;
    const point={x:boss.x+Math.cos(angle)*length,y:boss.y+Math.sin(angle)*length};
    if(point.x>=bounds.x && point.x<=bounds.x+bounds.width && point.y>=bounds.y && point.y<=bounds.y+bounds.height &&
       clearColossusFloor(floor,boss,point,radius)) return point;
  }
}
