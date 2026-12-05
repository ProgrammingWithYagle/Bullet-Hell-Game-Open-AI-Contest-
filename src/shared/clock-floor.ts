import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance,segmentCircle,segmentRect,type Rect } from './geometry.ts';
import { DT,type Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type ClockRay={angle:number;end:Vec;rest:Vec;radius:number;advanceTicks:number};
export type ClockGate={angle:number;halfAngle:number;inner:Vec;outer:Vec};
export type ClockPlan={rays:ClockRay[];gate:ClockGate;stopRadius:number;speed:number;runTicks:number};
const world:Rect={x:0,y:0,width:1600,height:1000};
export const clockFloor={shotRadius:5,bodyPad:9,gateHalfAngle:.27,gateReach:49,endpointGap:1.2} as const;
const angleTo=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const angleGap=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const polar=(p:Vec,angle:number,length:number):Vec=>({x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length});
const fits=(p:Vec,b:Rect,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;

export function clearClockFloor(floor:Floor,from:Vec,to:Vec,pad:number) {
  const bounds=floor.bounds??world;
  return fits(from,bounds,pad)&&fits(to,bounds,pad)&&floor.obstacles.every(wall=>segmentRect(from,to,wall,pad)===null)&&
    (floor.hazardCircles??[]).every(pit=>segmentCircle(from,to,pit,pit.radius+pad)===null);
}

function clockRay(floor:Floor,from:Vec,angle:number,step:number,runTicks:number,afterTicks:number):ClockRay|undefined {
  const rad=clockFloor.shotRadius, bounds=floor.bounds??world;
  const distanceWanted=(runTicks+afterTicks)*step, expected=polar(from,angle,distanceWanted);
  const x=expected.x-from.x, y=expected.y-from.y;
  let to=Math.min(1,
    x>0?(bounds.x+bounds.width-rad-from.x)/x:x<0?(bounds.x+rad-from.x)/x:Infinity,
    y>0?(bounds.y+bounds.height-rad-from.y)/y:y<0?(bounds.y+rad-from.y)/y:Infinity);
  for(const wall of floor.obstacles) {
    const hit=segmentRect(from,expected,wall,rad);
    if(hit) to=Math.min(to,hit.t);
  }
  for(const pit of floor.hazardCircles??[]) {
    const hit=segmentCircle(from,expected,pit,pit.radius+rad);
    if(hit!==null) to=Math.min(to,hit);
  }
  const steps=Math.floor((distanceWanted*to-clockFloor.endpointGap)/step), advanceTicks=steps-runTicks;
  if(advanceTicks<7) return;
  return {angle,rest:polar(from,angle,runTicks*step),end:polar(from,angle,steps*step),radius:rad,advanceTicks};
}

export function clockPlan(c:SignatureContext,target:Vec,cycle:number,reply:boolean):ClockPlan|undefined {
  const center=c.boss, toward=angleTo(center,target), sign=cycle%2?1:-1;
  const speed=reply?140:c.brutal?149:132, step=speed*DT;
  const desired=reply ? .78 : 0;
  const angles=[desired,desired+.28,desired-.28,.61,-.61,0,.94,-.94,1.40,-1.40,1.84,-1.84,2.34,-2.34,Math.PI];
  const density=(c.variant==='crazed'?22:c.brutal?20:16)+(c.phase>=2?2:0);
  const detours=distance(center,target)<392?[false,true]:[false];
  const bounds=c.bounds??world, pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
  const obstacles=[...c.obstacles,...pits];
  const reachable=(outer:Vec)=>{
    let from=target, total=0;
    for(let step=0;step<6;step++){
      if(clearClockFloor(c,from,outer,8.95)) return total+distance(from,outer)<785;
      const next=bossHopRoute(from,outer,8,bounds,obstacles,132), travelled=distance(from,next);
      if(travelled<8||!clearClockFloor(c,from,next,8.95))return false;
      from=next; total+=travelled;
    }
    return false;
  };
  for(const detour of detours) for(const runTicks of [40,36,31,26,21]) {
    const stopRadius=step*runTicks;
    for(const offset of angles) {
      const angle=toward+offset*sign, around=clockFloor.gateHalfAngle, reach=Math.min(clockFloor.gateReach,stopRadius-42);
      const inner=polar(center,angle,stopRadius-reach),outer=polar(center,angle,stopRadius+reach);
      if(reach<33||distance(target,outer)>(detour?435:285)||!clearClockFloor(c,outer,inner,clockFloor.bodyPad))continue;
      if(!detour&&!clearClockFloor(c,target,outer,8.95))continue;
      if(![-around,around].every(edge=>clearClockFloor(c,polar(center,angle+edge,stopRadius-24),
        polar(center,angle+edge,stopRadius+25),clockFloor.bodyPad)))continue;
      const rays:ClockRay[]=[];
      const initial=[-.48,.48], mid=c.variant==='crazed' ? .14 : .08;
      for(const delta of [...initial,...Array.from({length:density},(_,i)=>.67+(Math.PI*2-1.34)*(i+mid)/density)]) {
        const ray=clockRay(c,center,angle+delta,step,runTicks,c.brutal?39:43);
        if(ray) rays.push(ray);
      }
      const shoulders=rays.filter(ray=>Math.abs(angleGap(ray.angle,angle))<=.481).length;
      if(rays.length>=6&&shoulders===2&&(!detour||reachable(outer)))return {rays,stopRadius,speed,runTicks,gate:{angle,halfAngle:around,inner,outer}};
    }
  }
}

export function clockSide(point:Vec,center:Vec,radius:number) {return distance(point,center)-radius;}
export function inClockGate(point:Vec,center:Vec,gate:ClockGate){
  return Math.abs(angleGap(angleTo(center,point),gate.angle))<=gate.halfAngle;
}
export function crossedClockGate(floor:Floor,from:Vec,to:Vec,center:Vec,radius:number,gate:ClockGate) {
  const left=clockSide(from,center,radius), right=clockSide(to,center,radius);
  if((left>=0)===(right>=0)||!clearClockFloor(floor,from,to,8.95)) return false;
  const outer=left>=0?from:to, inner=left>=0?to:from, t=segmentCircle(outer,inner,center,radius);
  return t!==null && inClockGate({x:outer.x+(inner.x-outer.x)*t,y:outer.y+(inner.y-outer.y)*t},center,gate);
}

export function clockStride(c:SignatureContext,target:Vec,cycle:number) {
  const bounds=c.bounds??world, limits=bossMovementBounds('clockmender',bounds,c.radius), from=c.boss;
  const legal=(point:Vec)=>fits(point,limits,1)&&distance(point,target)>131&&clearClockFloor(c,from,point,c.radius);
  if(distance(from,target)>390){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const toward=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],155);
    if(distance(from,toward)>25&&legal(toward)) return toward;
  }
  const aim=angleTo(from,target), side=cycle%2?1:-1;
  for(const reach of [119,95,57]) for(const turn of [.55,-.55,.13,1.14,-1.14,1.72,-1.72,2.15,-2.15,Math.PI]){
    const to=polar(from,aim+turn*side,reach);
    if(legal(to)) return to;
  }
}
