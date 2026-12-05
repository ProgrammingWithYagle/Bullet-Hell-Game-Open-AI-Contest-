import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import { clearEarth, earthBox } from './gravedigger-floor.ts';
import { distance, segmentRect } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type FerryPath={from:Vec;to:Vec;width:number};
export type FerryWater=Vec&{width:number;height:number};
export type FerryRay={angle:number;to:Vec;range:number;radius:number};
type Wash={source:Vec;rays:FerryRay[]};
export type FerryPlan={lanes:[FerryPath,FerryPath];open:0|1;dry:FerryPath;water:FerryWater[];washes:Wash[]};
const world={x:0,y:0,width:1600,height:1000};
const axes:Vec[]=[{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}];
export const ferryFloor={entryRadius:21,mooringRadius:23,dryPad:15,shotRadius:6} as const;
const along=(from:Vec,to:Vec,axis:Vec)=>(to.x-from.x)*axis.x+(to.y-from.y)*axis.y;
const point=(from:Vec,axis:Vec,pixels:number)=>({x:from.x+axis.x*pixels,y:from.y+axis.y*pixels});
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const fits=(p:Vec,b:typeof world,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;

export function ferryPosition(p:Vec,path:FerryPath){
  const length=distance(path.from,path.to);
  const direction={x:(path.to.x-path.from.x)/length,y:(path.to.y-path.from.y)/length};
  return {forward:along(path.from,p,direction),side:along(path.from,p,{x:-direction.y,y:direction.x}),length};
}

export function ferryRayContact(from:Vec,to:Vec,source:Vec,ray:FerryRay,pad:number){
  return serviceBeamContact(from,to,{x1:source.x,y1:source.y,x2:ray.to.x,y2:ray.to.y,width:ray.radius*2},pad);
}

function wash(floor:Floor,source:Vec,target:Vec,offsets:number[],dry:FerryPath,reach:number):Wash|undefined {
  const radius=ferryFloor.shotRadius;
  if(!clearCaliperFloor(floor,source,source,radius))return;
  const heading=bearing(source,target),rays=offsets.flatMap(offset=>{
    const angle=heading+offset,to=caliperRayEnd(floor,source,angle,reach,radius);
    const ray={angle,to,range:distance(source,to),radius};
    return ray.range>=68&&!ferryRayContact(dry.from,dry.to,source,ray,ferryFloor.dryPad)?[ray]:[];
  });
  if(rays.length>=3)return {source,rays};
}

export function ferryPlan(c:SignatureContext,target:Vec,open:0|1):FerryPlan|undefined {
  if(distance(c.boss,target)>510)return;
  const closed=open===0?1:0,sign=open===0?1:-1;
  const axesByTarget=axes.toSorted((a,b)=>along(target,c.boss,b)-along(target,c.boss,a));
  const sizes=[[130,100,66,33],[112,86,60,29],[98,76,54,24],[84,66,48,19],[72,52,42,13],[64,46,40,10],[62,39,38,5]];
  for(const axis of axesByTarget) for(const [depth,spread,width,shoulder] of sizes){
    const lateral={x:-axis.y,y:axis.x},half=(spread+width)/2+shoulder;
    for(const sideways of [0,29,-29,57,-57,86,-86,14,-14,43,-43,112,-112])for(const bank of [69,47,93,27,13,-12]){
      const center=point(point(target,axis,depth/2+bank),lateral,sideways+sign*spread/2);
      const from=point(center,axis,-depth/2-26),to=point(center,axis,depth/2+33);
      const lane=(shift:number)=>({from:point(from,lateral,shift),to:point(to,lateral,shift),width});
      const lanes:[FerryPath,FerryPath]=[lane(-spread/2),lane(spread/2)];
      const active=lanes[open],shut=lanes[closed];
      if(distance(target,active.from)>155||distance(c.boss,active.to)>396||
        !clearCaliperFloor(c,target,active.from,8.95)||
        !lanes.every(path=>clearCaliperFloor(c,path.from,path.to,path.width/2)))continue;
      const floorEnd=(open===0?-spread:spread)/2;
      const band=(min:number,max:number)=>{
        const p=point(center,lateral,(min+max)/2),span=max-min;
        return {...p,width:axis.x?depth:span,height:axis.x?span:depth};
      };
      const water=[band(-half,floorEnd-width/2),band(floorEnd+width/2,half)];
      if(water.some(row=>!clearEarth(c,row,row,row)))continue;
      for(const side of [sign,-sign])for(const margin of [31,22,49,66]){
        const dry={from:point(from,lateral,(half+margin)*side),to:point(to,lateral,(half+margin)*side),width:26};
        if(distance(target,dry.from)>221||!clearCaliperFloor(c,target,dry.from,8.95)||
          !clearCaliperFloor(c,dry.from,dry.to,ferryFloor.dryPad)||
          water.some(row=>segmentRect(dry.from,dry.to,earthBox(row,row),ferryFloor.dryPad)!==null))continue;
        const first=wash(c,shut.to,shut.from,[-.35,-.18,0,.18,.35],dry,depth+156);
        if(!first)continue;
        if(!c.brutal)return {lanes,open,dry,water,washes:[first]};
        const second=wash(c,point(shut.to,axis,34),active.to,[-.25,-.12,0,.12,.25],dry,spread+126);
        if(second&&second.rays.some(ray=>ferryRayContact(active.to,active.to,second.source,ray,10)))
          return {lanes,open,dry,water,washes:[first,second]};
      }
    }
  }
}

export function ferryWalk(c:SignatureContext,target:Vec,cycle:number){
  const boss=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('bridge-ferryman',bounds,c.radius);
  const can=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>156&&clearCaliperFloor(c,boss,to,c.radius);
  if(distance(boss,target)>368||!clearCaliperFloor(c,boss,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(boss,target,c.radius,bounds,[...c.obstacles,...pits],174);
    if(distance(boss,goal)>28&&can(goal))return goal;
  }
  const aim=bearing(boss,target),side=cycle%2?1:-1;
  for(const span of [102,79,58])for(const turn of [.64,-.64,1.06,-1.06,.3,-.3,1.69,-1.69,Math.PI]){
    const angle=aim+turn*side,to={x:boss.x+Math.cos(angle)*span,y:boss.y+Math.sin(angle)*span};
    if(can(to))return to;
  }
}
