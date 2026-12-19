import type { SignatureContext } from './boss-director.ts';
import { clearCaliperFloor,caliperRayEnd } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { clearEarth,earthBox } from './gravedigger-floor.ts';
import { distance,segmentRect } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type MaskRay={angle:number;to:Vec;range:number;radius:number};
export type MaskTrack={from:Vec;to:Vec;width:number;height:number};
export type MaskPlan={tracks:MaskTrack[];cover:number;shadow:Vec;exit:Vec;source:Vec;fan:MaskRay[];splits:MaskRay[][]};
const world={x:0,y:0,width:1600,height:1000};
export const maskFloor={radius:6,shadowRadius:19,moveSpeed:79} as const;
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const offset=(a:Vec,angle:number,range:number)=>({x:a.x+Math.cos(angle)*range,y:a.y+Math.sin(angle)*range});
const fits=(p:Vec,b:typeof world,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;

export function maskRayContact(from:Vec,to:Vec,origin:Vec,ray:MaskRay,pad:number){
  return serviceBeamContact(from,to,{x1:origin.x,y1:origin.y,x2:ray.to.x,y2:ray.to.y,width:ray.radius*2},pad);
}
function flight(floor:Floor,source:Vec,angle:number,reach:number):MaskRay {
  const radius=maskFloor.radius,to=caliperRayEnd(floor,source,angle,reach,radius);
  return {angle,to,range:distance(source,to),radius};
}
function swept(track:MaskTrack){
  const a=earthBox(track.from,track),b=earthBox(track.to,track);
  return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:a.width+Math.abs(a.x-b.x),height:a.height+Math.abs(a.y-b.y)};
}
function apart(a:MaskTrack,b:MaskTrack){
  const x=swept(a),y=swept(b),gap=13;
  return x.x+x.width+gap<y.x||y.x+y.width+gap<x.x||x.y+x.height+gap<y.y||y.y+y.height+gap<x.y;
}
function track(floor:Floor,spot:Vec,angle:number,length:number,width:number,height:number):MaskTrack|undefined {
  const from=offset(spot,angle,-length),shape={width,height};
  if(clearEarth(floor,from,spot,shape))return {from,to:spot,...shape};
}

export function maskShields(from:Vec,to:Vec,source:Vec,ray:MaskRay,mask:MaskTrack,pad:number){
  if(!maskRayContact(from,to,source,ray,pad))return true;
  const impact=segmentRect(source,ray.to,earthBox(mask.to,mask),ray.radius);
  if(!impact)return false;
  const dx=Math.cos(ray.angle),dy=Math.sin(ray.angle);
  const distanceAlong=({x,y}:Vec)=>(x-source.x)*dx+(y-source.y)*dy;
  return impact.t*ray.range<Math.min(distanceAlong(from),distanceAlong(to))-pad-ray.radius;
}

export function porcelainPlan(c:SignatureContext,target:Vec,cycle:number):MaskPlan|undefined {
  if(distance(c.boss,target)>525)return;
  const sign=cycle%2?1:-1,heading=bearing(c.boss,target);
  for(const turn of [0,.16,-.16,.33,-.33,.58,-.58,.94,-.94,1.39,-1.39]){
    const facing=heading+turn*sign,side=facing+Math.PI/2;
    const source=offset(c.boss,facing,24);
    if(!clearCaliperFloor(c,source,source,maskFloor.radius))continue;
    const span=Math.min(378,Math.max(146,distance(c.boss,target)-58));
    for(const range of [span,span-31,span+29,span-65,span+57])for(const size of [52,44,37]){
      const coverPoint=offset(source,facing,range),shadow=offset(coverPoint,facing,size*.72+23);
      if(distance(target,shadow)>185||!clearCaliperFloor(c,target,shadow,8.95)||
        !clearCaliperFloor(c,shadow,shadow,maskFloor.shadowRadius+3))continue;
      const lead=track(c,coverPoint,side,Math.min(32,size-16)*sign,size,size+8);
      if(!lead||!clearCaliperFloor(c,lead.to,shadow,10))continue;
      const fan=[-.37,-.23,-.12,-.055,0,.055,.12,.23,.37].map(bend=>flight(c,source,facing+bend,598))
        .filter(ray=>ray.range>85&&maskShields(shadow,shadow,source,ray,lead,maskFloor.shadowRadius));
      if(fan.length<5||!fan.some(ray=>maskRayContact(shadow,shadow,source,ray,9)))continue;
      const tracks=[lead];
      const offsets=[-size*2,size*2,-size*3.3,size*3.3,-size*4.6,size*4.6];
      for(const retreat of [-22,53,-69,105,-119,148,-157]){
        for(const lateral of offsets){
          const spot=offset(offset(coverPoint,facing,retreat),side,lateral*sign);
          const shape=track(c,spot,facing,Math.min(33,size-15),size-5,size+3);
          if(!shape||!tracks.every(other=>apart(shape,other))||
            segmentRect(shadow,shadow,swept(shape),maskFloor.shadowRadius+8)!==null||
            segmentRect(source,lead.to,swept(shape),16)!==null)continue;
          tracks.push(shape);
          if(tracks.length===4)break;
        }
        if(tracks.length===4)break;
      }
      if(tracks.length!==4)continue;
      const bursts=tracks.map((panel,index)=>Array.from({length:6},(_,r)=>
        flight(c,panel.to,facing+index*.24+r*Math.PI/3,c.brutal?357:303)).filter(ray=>ray.range>=61));
      if(bursts.some(rays=>rays.length<2))continue;
      for(const lateral of [55,-55,72,-72,91,-91])for(const run of [0,16,-11,34]){
        const exit=offset(offset(shadow,side,lateral*sign),facing,run);
        if(!clearCaliperFloor(c,shadow,exit,13)||!clearCaliperFloor(c,exit,c.boss,3)||
          tracks.some(row=>segmentRect(exit,c.boss,earthBox(row.to,row),8)!==null))continue;
        const aimed=fan.filter(ray=>maskShields(shadow,exit,source,ray,lead,maskFloor.shadowRadius));
        if(aimed.length<4||!aimed.some(ray=>maskRayContact(shadow,shadow,source,ray,9)))continue;
        const splits=bursts.map((rays,i)=>rays.filter(ray=>!maskRayContact(exit,exit,tracks[i].to,ray,15)));
        if(splits.every(rays=>rays.length>=2))return {tracks,cover:0,shadow,exit,source,fan:aimed,splits};
      }
    }
  }
}

export function porcelainWalk(c:SignatureContext,target:Vec,cycle:number){
  const boss=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('porcelain-mourner',bounds,c.radius);
  const can=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>150&&clearCaliperFloor(c,boss,to,c.radius);
  if(distance(boss,target)>368||!clearCaliperFloor(c,boss,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(boss,target,c.radius,bounds,[...c.obstacles,...pits],165);
    if(distance(boss,goal)>28&&can(goal))return goal;
  }
  const aim=bearing(boss,target),side=cycle%2?1:-1;
  for(const span of [105,83,60])for(const turn of [.68,-.68,1.15,-1.15,.24,-.24,1.9,-1.9,Math.PI]){
    const to=offset(boss,aim+turn*side,span);
    if(can(to))return to;
  }
}
