import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { caliperRayEnd,clearCaliperFloor } from './anatomist-floor.ts';
import { distance } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type SteamRay={angle:number;to:Vec;range:number;radius:number};
type Outlet={source:Vec;valve:Vec;heading:number;beats:SteamRay[][]};
type DryPath={from:Vec;to:Vec};
export type PressurePlan={hub:Vec;outlets:Outlet[];dry:DryPath};
const world={x:0,y:0,width:1600,height:1000};
export const boilerFloor={valveRadius:25,interactRange:25,shotRadius:6,dryPad:15} as const;
const point=(p:Vec,angle:number,span:number)=>({x:p.x+Math.cos(angle)*span,y:p.y+Math.sin(angle)*span});
const bearing=(from:Vec,to:Vec)=>Math.atan2(to.y-from.y,to.x-from.x);
const fits=(p:Vec,b:typeof world,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;

export function steamContact(from:Vec,to:Vec,hub:Vec,ray:SteamRay,pad:number){
  return serviceBeamContact(from,to,{x1:hub.x,y1:hub.y,x2:ray.to.x,y2:ray.to.y,width:ray.radius*2},pad);
}

function fan(c:Floor,hub:Vec,valve:Vec,aim:number,offsets:number[],dry:DryPath){
  const radius=boilerFloor.shotRadius,valveDistance=distance(hub,valve),reach=Math.min(610,valveDistance+120);
  return offsets.flatMap(offset=>{
    const angle=aim+offset,to=caliperRayEnd(c,hub,angle,reach,radius),range=distance(hub,to);
    const ray={angle,to,range,radius};
    return range>=Math.max(65,valveDistance-10)&&!steamContact(dry.from,dry.to,hub,ray,boilerFloor.dryPad)?[ray]:[];
  });
}

function valveStations(c:Floor,hub:Vec,target:Vec,heading:number,radius:number,separation:number,approach:Vec){
  const valves:Vec[]=[];
  for(const angle of [heading,heading-separation,heading+separation]){
    const options=[radius,radius-39,radius+40,radius-77,radius+84].map(range=>point(hub,angle,range));
    const valve=options.find(p=>distance(p,target)<=252&&clearCaliperFloor(c,p,p,boilerFloor.interactRange+1)&&
      clearCaliperFloor(c,hub,p,boilerFloor.shotRadius)&&clearCaliperFloor(c,approach,p,8.95)&&
      valves.every(other=>distance(p,other)>boilerFloor.interactRange*2+5));
    if(!valve)return;
    valves.push(valve);
  }
  if(valves.some(valve=>distance(valve,approach)<120))return valves;
}

function planFrom(c:SignatureContext,target:Vec,cycle:number,approach:Vec):PressurePlan|undefined {
  const sign=cycle%2?1:-1,facing=bearing(c.boss,approach);
  for(const angle of [0,.14,-.14,.32,-.32,.54,-.54,.82,-.82,1.15,-1.15]){
    const heading=facing+angle*sign,hub=point(c.boss,heading,27);
    if(!clearCaliperFloor(c,hub,hub,boilerFloor.shotRadius))continue;
    const radius=Math.max(117,Math.min(403,distance(hub,approach)-5));
    for(const spread of [.46,.35,.28,.22,.18]){
      const valves=valveStations(c,hub,target,heading,radius,spread,approach);
      if(!valves)continue;
      for(const offset of [.71,-.71,.24,-.24,.88,-.88,.32,-.32,1.05,-1.05])for(const length of [111,82,61]){
        const escape=heading+offset*sign,near=Math.max(112,radius-68);
        const dry={from:point(hub,escape,near),to:point(hub,escape,near+length)};
        if(distance(target,dry.from)>222||!clearCaliperFloor(c,approach,dry.from,8.95)||
          !clearCaliperFloor(c,dry.from,dry.to,boilerFloor.dryPad))continue;
        const outlets:Outlet[]=[];
        for(const valve of valves){
          const aim=bearing(hub,valve),span=Math.min(.155,spread*.39);
          const first=fan(c,hub,valve,aim,[-span,-span*.5,0,span*.5,span],dry);
          const second=c.brutal?fan(c,hub,valve,aim,[-span*.85,-span*.29,span*.29,span*.85],dry):[];
          if(first.length<2||!first.some(ray=>steamContact(valve,valve,hub,ray,9))||c.brutal&&second.length<2)break;
          outlets.push({source:hub,valve,heading:aim,beats:c.brutal?[first,second]:[first]});
        }
        if(outlets.length!==3)continue;
        const haveIndependentFlow=outlets.every(outlet=>outlets.every(other=>other===outlet||
          other.beats.every(rays=>rays.every(ray=>!steamContact(outlet.valve,outlet.valve,hub,ray,boilerFloor.interactRange)))));
        if(haveIndependentFlow)return {hub,outlets,dry};
      }
    }
  }
}

export function pressurePlan(c:SignatureContext,target:Vec,cycle:number):PressurePlan|undefined {
  if(distance(c.boss,target)>515)return;
  const direct=planFrom(c,target,cycle,target);
  if(direct)return direct;
  const approaches=Array.from({length:8},(_,i)=>i*Math.PI/4).flatMap(angle=>[67,119].map(span=>point(target,angle,span)));
  for(const approach of approaches){
    if(!clearCaliperFloor(c,target,approach,9))continue;
    const plan=planFrom(c,target,cycle,approach);
    if(plan)return plan;
  }
  return bankPlan(c,target,cycle);
}

function bankPlan(c:SignatureContext,target:Vec,cycle:number):PressurePlan|undefined {
  // A narrow bank gets three short parallel pipes instead of a shared nozzle.
  const sign=cycle%2?1:-1;
  for(const across of [0,Math.PI,Math.PI/2,-Math.PI/2])for(const side of [sign,-sign]){
    const direction=across+side*Math.PI/2;
    for(const shift of [12,27,39,-12,-26,52])for(const back of [0,35,67]){
      const focus=point(point(target,direction,shift),across,-back),dry={from:focus,to:point(focus,across,85)};
      if(!clearCaliperFloor(c,target,focus,9)||!clearCaliperFloor(c,dry.from,dry.to,boilerFloor.dryPad))continue;
      const stems=[23,87,151].map(span=>point(focus,across,span));
      const outlets:Outlet[]=[];
      for(const stem of stems){
        const source=point(stem,direction,24),valve=point(stem,direction,59);
        if(!clearCaliperFloor(c,valve,valve,boilerFloor.interactRange+1)||
          !clearCaliperFloor(c,source,valve,boilerFloor.shotRadius)||!clearCaliperFloor(c,focus,valve,9))break;
        const first=fan(c,source,valve,direction,[-.14,-.07,0,.07,.14],dry);
        const second=c.brutal?fan(c,source,valve,direction,[-.13,-.045,.045,.13],dry):[];
        if(first.length<2||!first.some(ray=>steamContact(valve,valve,source,ray,9))||c.brutal&&second.length<2)break;
        outlets.push({source,valve,heading:direction,beats:c.brutal?[first,second]:[first]});
      }
      if(outlets.length===3)return {hub:outlets[1].source,outlets,dry};
    }
  }
}

export function boilerWalk(c:SignatureContext,target:Vec,cycle:number){
  const boss=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('boiler-tender',bounds,c.radius);
  const can=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>167&&clearCaliperFloor(c,boss,to,c.radius);
  if(distance(boss,target)>360||!clearCaliperFloor(c,boss,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(boss,target,c.radius,bounds,[...c.obstacles,...pits],177);
    if(distance(boss,goal)>28&&can(goal))return goal;
  }
  const aim=bearing(boss,target),sign=cycle%2?1:-1;
  for(const range of [108,84,62])for(const turn of [.65,-.65,1.06,-1.06,.25,-.25,1.87,-1.87,Math.PI]){
    const to=point(boss,aim+turn*sign,range);
    if(can(to))return to;
  }
}
