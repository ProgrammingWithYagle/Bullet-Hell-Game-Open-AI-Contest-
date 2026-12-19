import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import { distance, segmentCircle } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type SporeRay={angle:number;to:Vec;range:number;radius:number};
export type DronePlan={from:Vec;post:Vec;sets:SporeRay[][]};
export type HivePlan={fallback:{from:Vec;to:Vec};routes:DronePlan[]};
const world={x:0,y:0,width:1600,height:1000};
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const point=(p:Vec,angle:number,length:number)=>({x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length});
const fits=(p:Vec,b:typeof world,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;
export const hiveFloor={droneRadius:19,shotRadius:5,fallbackPadding:15} as const;

export function swarmRayContact(from:Vec,to:Vec,origin:Vec,ray:SporeRay,pad:number) {
  return serviceBeamContact(from,to,{x1:origin.x,y1:origin.y,x2:ray.to.x,y2:ray.to.y,width:ray.radius*2},pad);
}

function volley(floor:Floor, origin:Vec, target:Vec, facing:number, bends:number[], fallback:HivePlan['fallback']) {
  const radius=hiveFloor.shotRadius, reach=Math.min(643,distance(origin,target)+159);
  return bends.flatMap(bend=>{
    const angle=facing+bend, to=caliperRayEnd(floor,origin,angle,reach,radius);
    const ray={angle,to,range:distance(origin,to),radius};
    return ray.range>=65&&!swarmRayContact(fallback.from,fallback.to,origin,ray,10)?[ray]:[];
  });
}

export function hivePlan(c:SignatureContext,target:Vec,cycle:number,reply:boolean):HivePlan|undefined {
  const facing=bearing(c.boss,target), sign=cycle%2?1:-1, radius=hiveFloor.droneRadius;
  if(distance(c.boss,target)>580)return;
  for(const s of [sign,-sign]) for(const turn of [0,.29,-.29,.53,-.53,.9,-.9]) for(const depth of [140,111,87]){
    const away=facing+Math.PI/2*s+turn;
    const from=point(target,away,34),to=point(target,away,depth), fallback={from,to};
    if(!clearCaliperFloor(c,target,from,9)||!clearCaliperFloor(c,from,to,hiveFloor.fallbackPadding))continue;
    const spreads=[
      {separation:1.08,reaches:[143,161,143]},
      {separation:.72,reaches:[122,170,146]},
      {separation:.28,reaches:[104,170,241]},
    ];
    for(const scale of [1,.77,.58]) for(const spread of spreads) for(const twist of [0,.31,-.31,.62,-.62,.89,-.89,1.23,-1.23]){
      const base=facing+(twist+(reply ? .34 : 0))*sign, routes:DronePlan[]=[];
      for(const index of [-1,0,1]){
        const heading=base+index*spread.separation;
        const launch=point(c.boss,heading,36), post=point(c.boss,heading,spread.reaches[index+1]*scale);
        if(distance(launch,post)<38||distance(post,target)<55||!clearCaliperFloor(c,launch,post,radius))break;
        if(routes.some(route=>distance(route.post,post)<radius*2+12))break;
        const aim=bearing(post,target)+index*.14;
        const first=volley(c,post,target,aim,[-.29,-.14,0,.14,.29],fallback);
        const second=c.brutal?volley(c,post,target,aim+index*.10,[-.37,-.20,-.10,.10,.20,.37],fallback):[];
        if(first.length<2||c.brutal&&second.length<2)break;
        routes.push({from:launch,post,sets:c.brutal?[first,second]:[first]});
      }
      if(routes.length!==3)continue;
      const pressure=routes.some(route=>route.sets[0].some(ray=>swarmRayContact(target,target,route.post,ray,10)));
      const reachable=routes.some(route=>distance(route.post,target)<=440&&clearCaliperFloor(c,target,route.post,3)&&
        segmentCircle(target,route.post,c.boss,c.radius+3)===null);
      if(pressure&&reachable)return {fallback,routes};
    }
  }
}

export function hiveWalk(c:SignatureContext,target:Vec,cycle:number) {
  const from=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('spore-beekeeper',bounds,c.radius);
  const allowed=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>=173&&clearCaliperFloor(c,from,to,c.radius);
  if(distance(from,target)>409||!clearCaliperFloor(c,from,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],156);
    if(distance(from,goal)>26&&allowed(goal))return goal;
  }
  const heading=bearing(from,target), side=cycle%2?1:-1;
  for(const span of [108,81,58])for(const turn of [.73,-.73,1.17,-1.17,.3,-.3,2.02,-2.02,Math.PI]){
    const goal=point(from,heading+turn*side,span);
    if(allowed(goal))return goal;
  }
}
