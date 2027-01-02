import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import { clearEarth as clearFloorRectangle, earthBox } from './gravedigger-floor.ts';
import { distance,segmentRect } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Corridor={from:Vec;to:Vec};
export type IceStrip=Vec&{width:number;height:number};
export type IceRay={angle:number;to:Vec;range:number;radius:number};
export type FreezerPlan={
  strips:IceStrip[]; drive:Corridor&{direction:Vec}; dry:Corridor;
  source:Vec; waves:IceRay[][];
};
const world={x:0,y:0,width:1600,height:1000};
const axes:Vec[]=[{x:1,y:0},{x:0,y:1},{x:-1,y:0},{x:0,y:-1}];
const point=(a:Vec,u:Vec,n:number)=>({x:a.x+u.x*n,y:a.y+u.y*n});
const dot=(from:Vec,to:Vec,u:Vec)=>(to.x-from.x)*u.x+(to.y-from.y)*u.y;
const angleTo=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const fits=(p:Vec,b:typeof world,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;
export const freezerFloor={brakeRadius:19,entryRadius:22,minimumDrift:25,shardRadius:6,dryPadding:13} as const;

export function iceRayContact(from:Vec,to:Vec,source:Vec,ray:IceRay,pad:number) {
  return serviceBeamContact(from,to,{x1:source.x,y1:source.y,x2:ray.to.x,y2:ray.to.y,width:ray.radius*2},pad);
}

function wave(floor:Floor,source:Vec,aim:number,offsets:number[],dry:Corridor) {
  return offsets.flatMap(offset=>{
    const angle=aim+offset,radius=freezerFloor.shardRadius,to=caliperRayEnd(floor,source,angle,674,radius);
    const ray={angle,to,range:distance(to,source),radius};
    return ray.range>80&&!iceRayContact(dry.from,dry.to,source,ray,freezerFloor.dryPadding)?[ray]:[];
  });
}

export function freezerPlan(c:SignatureContext,target:Vec,cycle:number,reply:boolean):FreezerPlan|undefined {
  const boss=c.boss,towards=angleTo(boss,target),side=cycle%2?1:-1;
  if(distance(boss,target)>540)return;
  const aim=towards+(reply ? .21*side : 0);
  const source={x:boss.x+Math.cos(aim)*26,y:boss.y+Math.sin(aim)*26};
  if(!clearCaliperFloor(c,source,source,freezerFloor.shardRadius))return;
  const candidates=(reply?axes.slice(1).concat(axes[0]):axes).toSorted((a,b)=>
    Math.abs(dot(target,boss,a))-Math.abs(dot(target,boss,b)));
  for(const u of candidates) for(const length of [248,210,178,152]) for(const width of [76,64,54]){
    const sideway={x:-u.y,y:u.x}, shape=u.x?{width:length,height:width}:{width,height:length};
    for(const across of [0,27,-27,52,-52,75,-75,104,-104]) for(const offset of [24,48,-18,77,-54,0]){
      const center=point(point(target,sideway,across),u,offset), main={...center,...shape};
      if(!clearFloorRectangle(c,main,main,main))continue;
      const from=point(center,u,-length/2+31),to=point(center,u,length/2-27),drive={from,to,direction:u};
      if(!clearCaliperFloor(c,target,from,8.95)||!clearCaliperFloor(c,from,to,12))continue;
      if(distance(from,target)>154||distance(to,boss)>480)continue;
      for(const s of [side,-side])for(const span of [width/2+30,width/2+53,width/2+78]){
        const dryFrom=point(point(center,sideway,span*s),u,-length/2+19),dryTo=point(dryFrom,u,Math.min(126,length-26));
        const dry={from:dryFrom,to:dryTo};
        if(distance(dryFrom,target)>190||!clearCaliperFloor(c,target,dryFrom,9)||
          !clearCaliperFloor(c,dryFrom,dryTo,freezerFloor.dryPadding)||
          segmentRect(dryFrom,dryTo,earthBox(main,main),12)!==null)continue;
        const first=wave(c,source,aim,[-.41,-.28,-.14,0,.14,.28,.41],dry);
        const advanced=c.brutal?wave(c,source,aim+.13*side,[-.52,-.33,-.21,-.08,.08,.21,.33,.52],dry):[];
        if(first.length<3||c.brutal&&advanced.length<3)continue;
        if(![...first,...advanced].some(ray=>iceRayContact(main,main,source,ray,26)||
          iceRayContact(from,to,source,ray,9)))continue;
        const pads=sideStrips(c,main,dry,u,sideway);
        if(!pads)continue;
        return {strips:pads,drive,dry,source,waves:c.brutal?[first,advanced]:[first]};
      }
    }
  }
}

function sideStrips(floor:Floor,main:IceStrip,dry:Corridor,along:Vec,across:Vec):IceStrip[]|undefined {
  const long=Math.max(main.width,main.height),wide=Math.min(main.width,main.height);
  const strips=[main];
  for(const width of [wide-5,47,36])for(const span of [Math.max(103,long-56),105,76,56]){
    for(const side of [101,-101,131,-131,170,-170,66,-66,0])for(const offset of [15,-36,59,105,-105,176,-176,245,-245]){
      const center=point(point(main,across,side),along,offset);
      const strip={...center,width:along.x?span:width,height:along.x?width:span};
      const box=earthBox(strip,strip);
      if(!clearFloorRectangle(floor,strip,strip,strip)||segmentRect(dry.from,dry.to,box,13)!==null)continue;
      if(strips.some(row=>Math.abs(row.x-strip.x)<(row.width+strip.width)/2+12&&
        Math.abs(row.y-strip.y)<(row.height+strip.height)/2+12))continue;
      strips.push(strip);
      if(strips.length===3)return strips;
    }
  }
}

export function freezerWalk(c:SignatureContext,target:Vec,cycle:number) {
  const from=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('ice-custodian',bounds,c.radius);
  const can=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>151&&clearCaliperFloor(c,from,to,c.radius);
  if(distance(from,target)>383||!clearCaliperFloor(c,from,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],157);
    if(distance(from,goal)>30&&can(goal))return goal;
  }
  const aim=angleTo(from,target), sign=cycle%2?1:-1;
  for(const span of [115,87,59])for(const turn of [.69,-.69,1.21,-1.21,.24,-.24,1.87,-1.87,Math.PI]){
    const angle=aim+turn*sign, goal=point(from,{x:Math.cos(angle),y:Math.sin(angle)},span);
    if(can(goal))return goal;
  }
}
