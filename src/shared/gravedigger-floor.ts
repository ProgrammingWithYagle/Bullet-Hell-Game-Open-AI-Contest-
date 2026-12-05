import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import { HZ,type Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Size={width:number;height:number};
type DustRay={angle:number;to:Vec;range:number;radius:number};
export type RidgePlan=Size&{
  from:Vec;to:Vec;landing:Size&Vec;
  exits:{from:Vec;to:Vec}[];
  source:Vec;rays:DustRay[];
};
const world={x:0,y:0,width:1600,height:1000};
const axes:Vec[]=[{x:0,y:1},{x:1,y:0},{x:0,y:-1},{x:-1,y:0}];
const overlaps=(a:Rect,b:Rect)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const fits=(p:Vec,b:Rect,r:number)=>p.x>=b.x+r&&p.x<=b.x+b.width-r&&p.y>=b.y+r&&p.y<=b.y+b.height-r;
const point=(from:Vec,direction:Vec,span:number)=>({x:from.x+direction.x*span,y:from.y+direction.y*span});
const dot=(from:Vec,to:Vec,axis:Vec)=>(to.x-from.x)*axis.x+(to.y-from.y)*axis.y;
const facing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const unit=(angle:number)=>({x:Math.cos(angle),y:Math.sin(angle)});
export const ridgeFloor={widths:[220,192,158,126],depth:55,pitDepth:92,fragmentRadius:6} as const;
export const digRules={
  warning:1.55,replyWarning:1.32,speed:74,advancedSpeed:91,health:150,advancedHealth:174,
  dustDelay:.62,dustSpeed:278,advancedDustSpeed:306,dustDamage:12,advancedDustDamage:14,
  collapseWarning:1.5,pitSeconds:3,pitDamage:18,advancedPitDamage:22,openSeconds:2.8,
  openingMultiplier:1.39,advancedOpeningMultiplier:1.49,
} as const;

export function clearGraveLane(floor:Floor,from:Vec,to:Vec,pad:number) {
  const bounds=floor.bounds??world;
  return fits(from,bounds,pad)&&fits(to,bounds,pad)&&floor.obstacles.every(rect=>segmentRect(from,to,rect,pad)===null)&&
    (floor.hazardCircles??[]).every(lava=>segmentCircle(from,to,lava,lava.radius+pad)===null);
}

export function earthBox(where:Vec,size:Size):Rect {
  return {x:where.x-size.width/2,y:where.y-size.height/2,width:size.width,height:size.height};
}

export function earthPosition(from:Vec,to:Vec,progress:number):Vec {
  const t=Math.max(0,Math.min(1,progress));
  return {x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t};
}

export function movingEarthContact(a:Vec,b:Vec,from:Vec,to:Vec,size:Size,radius:number) {
  return segmentRect({x:a.x-from.x,y:a.y-from.y},{x:b.x-to.x,y:b.y-to.y},earthBox({x:0,y:0},size),radius)?.t??null;
}

function screenedByMovingRidge(source:Vec,ray:DustRay,from:Vec,to:Vec,size:Size,advanced:boolean) {
  const travelTicks=Math.ceil(distance(from,to)*HZ/(advanced?digRules.advancedSpeed:digRules.speed));
  const takesOff=Math.ceil(digRules.dustDelay*HZ)-1;
  const flightTicks=ray.range*HZ/(advanced?digRules.advancedDustSpeed:digRules.dustSpeed);
  const movingTicks=Math.max(0,Math.min(flightTicks,travelTicks-takesOff));
  const split=earthPosition(source,ray.to,movingTicks/flightTicks);
  const middle=earthPosition(from,to,(takesOff+movingTicks)/travelTicks);
  const before=earthPosition(from,to,takesOff/travelTicks);
  return movingEarthContact(source,split,before,middle,size,ray.radius)!==null ||
    movingEarthContact(split,ray.to,middle,middle,size,ray.radius)!==null;
}

export function clearEarth(floor:Floor,from:Vec,to:Vec,size:Size) {
  const bounds=floor.bounds??world;
  const left=Math.min(from.x,to.x)-size.width/2,right=Math.max(from.x,to.x)+size.width/2;
  const top=Math.min(from.y,to.y)-size.height/2,bottom=Math.max(from.y,to.y)+size.height/2;
  if(left<bounds.x||right>bounds.x+bounds.width||top<bounds.y||bottom>bounds.y+bounds.height)return false;
  const sweep={x:left,y:top,width:right-left,height:bottom-top};
  return floor.obstacles.every(wall=>!overlaps(sweep,wall))&&(floor.hazardCircles??[]).every(lava=>
    Math.hypot(Math.max(left-lava.x,0,lava.x-right),Math.max(top-lava.y,0,lava.y-bottom))>lava.radius);
}

function dustRay(floor:Floor,from:Vec,angle:number):DustRay|undefined {
  const bounds=floor.bounds??world, direction=unit(angle), radius=ridgeFloor.fragmentRadius;
  if(!fits(from,bounds,radius))return;
  const wallDistance=(coordinate:number,direction:number,min:number,max:number)=>
    direction>0?(max-radius-coordinate)/direction:direction<0?(min+radius-coordinate)/direction:Infinity;
  const bound=Math.min(620,wallDistance(from.x,direction.x,bounds.x,bounds.x+bounds.width),
    wallDistance(from.y,direction.y,bounds.y,bounds.y+bounds.height));
  if(bound<70)return;
  const limit=point(from,direction,bound);
  let stop=1;
  for(const wall of floor.obstacles){
    const contact=segmentRect(from,limit,wall,radius);
    if(contact)stop=Math.min(stop,contact.t);
  }
  for(const lava of floor.hazardCircles??[]){
    const contact=segmentCircle(from,limit,lava,lava.radius+radius);
    if(contact!==null)stop=Math.min(stop,contact);
  }
  const range=bound*stop-1.6;
  if(range<70)return;
  return {angle,range,to:point(from,direction,range),radius};
}

export function ridgePlan(c:SignatureContext,target:Vec,reply:boolean,cycle:number):RidgePlan|undefined {
  const boss=c.boss, order=axes.toSorted((a,b)=>dot(boss,target,b)-dot(boss,target,a));
  const toward=facing(boss,target), sign=cycle%2?1:-1;
  const offsets=c.brutal?[-.62,-.46,-.30,-.14,0,.14,.30,.46,.62]:[-.64,-.42,-.21,0,.21,.42,.64];
  const fans=[0,.24,-.24,.46,-.46,.75,-.75,1.04,-1.04].map(offset=>{
    const center=toward+(offset+(reply ? .13 : 0))*sign, source=point(boss,unit(center),c.radius*.47);
    const rays=offsets.map(turn=>dustRay(c,source,center+turn)).filter((ray):ray is DustRay=>ray!==undefined);
    return {source,rays};
  }).filter(fan=>fan.rays.length>=3);
  if(!fans.length)return;
  for(const forward of order){
    if(dot(boss,target,forward)<86)continue;
    const side={x:-forward.y,y:forward.x}, sideGap=dot(boss,target,side);
    for(const width of ridgeFloor.widths) for(const reach of [102,128,80,154,63]) for(const travel of [158,130,106,78,54]){
      const size=forward.x?{width:ridgeFloor.depth,height:width}:{width,height:ridgeFloor.depth};
      for(const offset of [sideGap,sideGap*.56,0,sideGap-.48*width,sideGap+.48*width]){
        if(Math.abs(offset)>164)continue;
        const from=point(point(boss,forward,reach),side,offset),to=point(from,forward,travel);
        if(!clearEarth(c,from,to,size))continue;
        const landing=forward.x
          ?{...to,width:ridgeFloor.pitDepth,height:width+14}
          :{...to,width:width+14,height:ridgeFloor.pitDepth};
        if(!clearEarth(c,landing,landing,landing))continue;
        const retreat=point(to,forward,23);
        const exits=[-1,1].map(sign=>({from:retreat,to:point(retreat,side,sign*(width/2+30))}))
          .filter(exit=>clearGraveLane(c,exit.from,exit.to,10));
        if(!exits.length)continue;
        if(distance(target,retreat)>510||!clearGraveLane(c,retreat,retreat,12))continue;
        for(const {source,rays} of fans){
          const screens=rays.filter(ray=>screenedByMovingRidge(source,ray,from,to,size,c.brutal)).length;
          if(screens<2||screens===rays.length)continue;
          return {from,to,...size,landing,exits,source,rays};
        }
      }
    }
  }
}

export function gravediggerWalk(c:SignatureContext,target:Vec,cycle:number) {
  const from=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('gravedigger',bounds,c.radius);
  const safe=(goal:Vec)=>fits(goal,limits,1)&&distance(goal,target)>146&&clearGraveLane(c,from,goal,c.radius);
  const toward=facing(from,target),side=cycle%2?1:-1;
  if(distance(from,target)>350||!clearGraveLane(c,from,target,5)){
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],162);
    if(distance(goal,from)>32&&safe(goal))return goal;
  }
  for(const span of [120,90,62]) for(const angle of [.64,-.64,1.1,-1.1,.27,-.27,1.8,-1.8,Math.PI]){
    const goal=point(from,unit(toward+angle*side),span);
    if(safe(goal))return goal;
  }
}
