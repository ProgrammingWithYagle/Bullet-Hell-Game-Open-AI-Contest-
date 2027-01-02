import { caliperRayEnd,clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type HarpLine={x1:number;y1:number;x2:number;y2:number;width:number};
type Crossing={from:Vec;to:Vec};
export type HarpPlan={strings:HarpLine[];steps:Vec[];bridge:Crossing;rest:Vec};
export const harpFloor={width:16,bridgeClearance:13,restRadius:20} as const;
const world={x:0,y:0,width:1600,height:1000};
const angles=Array.from({length:12},(_,n)=>n*Math.PI/6);
const offset=(p:Vec,angle:number,length:number)=>({x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length});
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);

function cutString(c:Floor,crossing:Vec,along:number,half:number){
  const width=harpFloor.width;
  if(!clearCaliperFloor(c,crossing,crossing,width/2+1))return;
  const start=caliperRayEnd(c,crossing,along+Math.PI,half,width/2);
  const end=caliperRayEnd(c,crossing,along,half,width/2);
  if(distance(start,crossing)<11||distance(end,crossing)<11||distance(start,end)<68)return;
  return {x1:start.x,y1:start.y,x2:end.x,y2:end.y,width};
}

function placeScore(c:SignatureContext,target:Vec,start:Vec,heading:number,gap:number,half:number,side:number):HarpPlan|undefined {
  const along=heading+Math.PI/2,steps=[0,1,2,3].map(i=>offset(start,heading,gap*i));
  if(!clearCaliperFloor(c,target,start,8.95)||!clearCaliperFloor(c,start,steps[3],harpFloor.bridgeClearance))return;
  const centers=[.5,1.5,2.5].map(i=>offset(start,heading,gap*i));
  const strings=centers.flatMap(center=>{const line=cutString(c,center,along,half);return line?[line]:[];});
  if(strings.length!==3)return;
  if(!steps.every((p,i)=>strings.every(line=>!serviceBeamContact(p,p,line,i===3?harpFloor.restRadius:9)))||
    !clearCaliperFloor(c,steps[3],steps[3],harpFloor.restRadius+1))return;
  for(const sign of [side,-side]){
    for(const width of [half+34,half+25,half+46]){
      const from=offset(start,along,width*sign),to=offset(steps[3],along,width*sign);
      if(!clearCaliperFloor(c,target,from,8.95)||!clearCaliperFloor(c,from,to,harpFloor.bridgeClearance)||
        !clearCaliperFloor(c,steps[3],to,harpFloor.bridgeClearance)||
        strings.some(line=>serviceBeamContact(from,to,line,harpFloor.bridgeClearance)||
          serviceBeamContact(steps[3],to,line,harpFloor.bridgeClearance)))continue;
      return {strings,steps,bridge:{from,to},rest:steps[3]};
    }
  }
}

export function planHarp(c:SignatureContext,target:Vec,cycle:number){
  const facing=bearing(target,c.boss),sign=cycle%2?1:-1;
  const starts=[target,...[18,37,59,82].flatMap(range=>angles.map(angle=>offset(target,facing+angle,range)))];
  const turns=[0,.37,-.37,.76,-.76,1.1,-1.1,Math.PI/2,-Math.PI/2,2.18,-2.18,Math.PI];
  for(const start of starts)for(const turn of turns){
    const heading=facing+turn*sign;
    for(const [gap,half] of [[92,112],[80,93],[72,72],[64,58]]){
      const plan=placeScore(c,target,start,heading,gap,half,sign);
      if(plan)return plan;
    }
  }
}

export function harpWalk(c:SignatureContext,target:Vec,turn:number){
  const bounds=c.bounds??world,body=bossMovementBounds('wire-harpist',bounds,c.radius);
  const valid=(p:Vec)=>p.x>body.x&&p.y>body.y&&p.x<body.x+body.width&&p.y<body.y+body.height&&
    distance(p,target)>156&&clearCaliperFloor(c,c.boss,p,c.radius);
  const angle=bearing(c.boss,target),side=turn%2?1:-1;
  if(distance(c.boss,target)>325||!clearCaliperFloor(c,c.boss,target,4)){
    const lava=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const next=bossHopRoute(c.boss,target,c.radius,bounds,[...c.obstacles,...lava],164);
    if(distance(next,c.boss)>26&&valid(next))return next;
  }
  for(const range of [91,64,44])for(const turnAngle of [.8,-.8,.45,-.45,1.28,-1.28,1.83,-1.83]){
    const next=offset(c.boss,angle+side*turnAngle,range);
    if(distance(target,next)<403&&valid(next))return next;
  }
}

/** Count the marked center crossing, including one authoritative step over it. */
export function crossedString(from:Vec,to:Vec,steps:readonly Vec[],index:number){
  const start=steps[index],end=steps[index+1],span=distance(start,end);
  const dx=(end.x-start.x)/span,dy=(end.y-start.y)/span;
  const along=(p:Vec)=>(p.x-start.x)*dx+(p.y-start.y)*dy;
  const before=along(from),after=along(to),middle=span/2;
  if(before>=middle||after<middle)return false;
  const t=(middle-before)/(after-before);
  const x=from.x+(to.x-from.x)*t-start.x,y=from.y+(to.y-from.y)*t-start.y;
  return Math.abs(x*dy-y*dx)<=harpFloor.bridgeClearance+4;
}
