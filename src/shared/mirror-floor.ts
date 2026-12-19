import { caliperRayEnd,clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { clamp,distance } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type MirrorRay={angle:number;to:Vec;range:number};
type Passage={from:Vec;to:Vec};
export type MirrorPlan={landing:Vec;watch:Vec;escape:Passage;rays:MirrorRay[]};
export const mirrorFloor={watchRadius:25,shotRadius:5,passagePad:14} as const;
const world={x:0,y:0,width:1600,height:1000};
const offset=(p:Vec,angle:number,length:number)=>({x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length});
const bearing=(from:Vec,to:Vec)=>Math.atan2(to.y-from.y,to.x-from.x);
const spread=[0,.16,-.16,.33,-.33,.49,-.49,.64,-.64];

export function mirrorRayContact(from:Vec,to:Vec,origin:Vec,ray:MirrorRay,pad:number){
  return serviceBeamContact(from,to,{x1:origin.x,y1:origin.y,x2:ray.to.x,y2:ray.to.y,width:mirrorFloor.shotRadius*2},pad);
}

function visibleRays(c:Floor,landing:Vec,angle:number,count:number){
  return spread.slice(0,count).flatMap(turn=>{
    const aim=angle+turn,to=caliperRayEnd(c,landing,aim,515,mirrorFloor.shotRadius),range=distance(landing,to);
    return range>=86?[{angle:aim,to,range}]:[];
  });
}

export function mirrorLandingClear(c:SignatureContext,p:Vec){
  const limits=bossMovementBounds('mirror-undertaker',c.bounds??world,c.radius);
  return p.x>=limits.x+1&&p.y>=limits.y+1&&p.x<=limits.x+limits.width-1&&p.y<=limits.y+limits.height-1&&
    clearCaliperFloor(c,p,p,c.radius+1);
}

function approach(c:SignatureContext,target:Vec,landing:Vec,side:number,wide:boolean):MirrorPlan|undefined {
  if(distance(target,landing)<125||distance(target,landing)>365||!clearCaliperFloor(c,target,landing,3))return;
  const facing=bearing(target,landing);
  for(const length of [64,39,91,25,105])for(const turn of [.17,-.17,.48,-.48,0,.95,-.95]){
    const watch=offset(target,facing+turn*side,length);
    if(distance(watch,landing)<103||!clearCaliperFloor(c,target,watch,8.95)||
      !clearCaliperFloor(c,watch,watch,mirrorFloor.watchRadius+1)||!clearCaliperFloor(c,watch,landing,5))continue;
    const candidates=visibleRays(c,landing,bearing(landing,watch),wide?9:7);
    if(candidates.length<3||!candidates.some(ray=>mirrorRayContact(watch,watch,landing,ray,9)))continue;
    for(const angle of [1.73,-1.73,1.19,-1.19,2.35,-2.35,Math.PI])for(const reach of [74,54,89,36]){
      const direction=facing+angle*side;
      const from=offset(target,direction,reach),to=offset(from,direction,62);
      if(distance(watch,from)<44||!clearCaliperFloor(c,target,from,8.95)||
        !clearCaliperFloor(c,from,to,mirrorFloor.passagePad))continue;
      const rays=candidates.filter(ray=>!mirrorRayContact(from,to,landing,ray,mirrorFloor.passagePad));
      if(rays.length>=3&&rays.some(ray=>mirrorRayContact(watch,watch,landing,ray,9)))
        return {landing,watch,escape:{from,to},rays};
    }
  }
}

export function planMirror(c:SignatureContext,target:Vec,turn:number):MirrorPlan|undefined {
  const b=c.bounds??world,limits=bossMovementBounds('mirror-undertaker',b,c.radius);
  const reflected={x:2*b.x+b.width-c.boss.x,y:2*b.y+b.height-c.boss.y};
  const heading=bearing(target,reflected),side=turn%2?1:-1;
  const fit=(p:Vec)=>({x:clamp(p.x,limits.x+1,limits.x+limits.width-1),y:clamp(p.y,limits.y+1,limits.y+limits.height-1)});
  const seen=new Set<string>();
  for(const range of [255,217,185,306,346,151])for(const angle of [0,.34,-.34,.72,-.72,1.14,-1.14,1.58,-1.58,2.06,-2.06,2.55,-2.55,Math.PI]){
    const landing=fit(offset(target,heading+angle*side,range));
    const key=landing.x.toFixed(2)+':'+landing.y.toFixed(2);
    if(seen.has(key))continue;
    seen.add(key);
    if(distance(landing,c.boss)<86||!mirrorLandingClear(c,landing)||c.targets.some(p=>distance(p,landing)<80))continue;
    const plan=approach(c,target,landing,side,c.variant==='crazed'||c.phase>=2);
    if(plan)return plan;
  }
}

export function mirrorReply(c:SignatureContext,plan:MirrorPlan,target:Vec){
  const center=bearing(plan.landing,target);
  const rays=visibleRays(c,plan.landing,center,c.variant==='crazed'?9:7).filter(ray=>
    !mirrorRayContact(plan.escape.from,plan.escape.to,plan.landing,ray,mirrorFloor.passagePad));
  return rays.length>=3?rays:plan.rays;
}
