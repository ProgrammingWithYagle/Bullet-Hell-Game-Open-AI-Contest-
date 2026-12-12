import { clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type ChalkStroke={x1:number;y1:number;x2:number;y2:number;width:number};
type Gate={inside:Vec;outside:Vec;edge:number};
export type ChalkCourt={center:Vec;edges:ChalkStroke[];gate:Gate;cut:ChalkStroke;reply:ChalkStroke};
export const chalkFloor={wallWidth:19,cutWidth:22,appealRadius:23,crossingClearance:13} as const;
const world={x:0,y:0,width:1600,height:1000};
const sizes=[[234,168],[198,140],[170,120],[144,106],[122,90],[108,74],[92,68]];
const bearings=Array.from({length:12},(_,n)=>n*Math.PI/6);
const offset=(p:Vec,angle:number,d:number)=>({x:p.x+Math.cos(angle)*d,y:p.y+Math.sin(angle)*d});
const stroke=(from:Vec,to:Vec,width:number):ChalkStroke=>({x1:from.x,y1:from.y,x2:to.x,y2:to.y,width});
const mid=(a:Vec,b:Vec)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
export function chalkStrokeFits(c:Floor,line:ChalkStroke){
  return clearCaliperFloor(c,{x:line.x1,y:line.y1},{x:line.x2,y:line.y2},line.width/2);
}

function courtAt(c:SignatureContext,center:Vec,target:Vec,width:number,height:number,cycle:number,around:boolean):ChalkCourt|undefined {
  if(around&&(Math.abs(target.x-center.x)>width/2-13||Math.abs(target.y-center.y)>height/2-13))return;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:center.x+x*width/2,y:center.y+y*height/2}));
  const edges=corners.map((point,i)=>stroke(point,corners[(i+1)%4],chalkFloor.wallWidth));
  if(!clearCaliperFloor(c,center,center,chalkFloor.appealRadius+1)||!clearCaliperFloor(c,target,center,8.95)||
    !edges.every(edge=>chalkStrokeFits(c,edge)))return;
  for(let i=0;i<4;i++){
    const edge=(cycle+i)%4,start=corners[edge],end=corners[(edge+1)%4],out=bearing(center,mid(start,end));
    const crossing=mid(start,end),inside=offset(crossing,out,-12),outside=offset(crossing,out,36);
    if(!clearCaliperFloor(c,target,inside,8.95)||!clearCaliperFloor(c,center,inside,8.95)||
      !clearCaliperFloor(c,inside,outside,chalkFloor.crossingClearance)||
      edges.some((line,index)=>index!==edge&&serviceBeamContact(inside,outside,line,chalkFloor.crossingClearance)))continue;
    const tangent=out+Math.PI/2,half=(edge%2===0?width:height)/2-9;
    const cut=stroke(offset(center,tangent,-half),offset(center,tangent,half),chalkFloor.cutWidth);
    const rear=offset(center,out,-15);
    const reply=stroke(offset(rear,tangent,-half),offset(rear,tangent,half),chalkFloor.cutWidth);
    if([cut,reply].some(line=>!chalkStrokeFits(c,line)||serviceBeamContact(inside,outside,line,chalkFloor.crossingClearance)))continue;
    return {center,edges,gate:{inside,outside,edge},cut,reply};
  }
}

export function planChalkCourt(c:SignatureContext,target:Vec,cycle:number){
  const from=bearing(target,c.boss),near=offset(target,from,28);
  const places=[near,target,...[16,28,44,69,96].flatMap(range=>bearings.map(angle=>offset(target,from+angle,range)))];
  // The court can sit beside a survivor whose back is tight against a wall.
  // Both choices still have a clear approach from that survivor's feet.
  for(const around of [true,false])for(const center of places){
    for(const [width,height] of sizes){
      const plan=courtAt(c,center,target,width,height,cycle,around);
      if(plan)return plan;
      if(width!==height){
        const portrait=courtAt(c,center,target,height,width,cycle,around);
        if(portrait)return portrait;
      }
    }
  }
}

export function chalkWalk(c:SignatureContext,target:Vec,cycle:number){
  const bounds=c.bounds??world,limits=bossMovementBounds('chalk-magistrate',bounds,c.radius);
  const inBounds=(p:Vec)=>p.x>=limits.x+1&&p.y>=limits.y+1&&p.x<=limits.x+limits.width-1&&p.y<=limits.y+limits.height-1;
  const usable=(to:Vec)=>inBounds(to)&&distance(target,to)>152&&clearCaliperFloor(c,c.boss,to,c.radius);
  const axis=bearing(c.boss,target),side=cycle%2?1:-1;
  if(distance(c.boss,target)>329||!clearCaliperFloor(c,c.boss,target,5)){
    const lava=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const step=bossHopRoute(c.boss,target,c.radius,bounds,[...c.obstacles,...lava],172);
    if(distance(c.boss,step)>20&&usable(step))return step;
  }
  for(const range of [88,65,43])for(const turn of [.72,-.72,1.12,-1.12,.33,-.33,1.71,-1.71]){
    const step=offset(c.boss,axis+turn*side,range);
    if(usable(step)&&distance(step,target)<395)return step;
  }
}
