import { caliperRayEnd,clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Trail={from:Vec;to:Vec;angle:number};
export type CrowFloor={groups:Trail[][];bypass:{from:Vec;to:Vec};perch:Vec};
export const crowFloor={birdRadius:8,perchRadius:18,bypassClearance:13} as const;
const world={x:0,y:0,width:1600,height:1000};
const bearings=Array.from({length:12},(_,i)=>i*Math.PI/6);
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const offset=(p:Vec,a:number,d:number)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});

function flock(floor:Floor,center:Vec,bearing:number,reach:number,lateralStep:number){
  const lanes:Trail[]=[];
  for(const order of [-2,-1,0,1,2]){
    const angle=bearing+order*.04;
    const from=offset(offset(center,bearing,-Math.abs(order)*8),bearing+Math.PI/2,order*lateralStep);
    if(!clearCaliperFloor(floor,from,from,crowFloor.birdRadius+1))return;
    const to=caliperRayEnd(floor,from,angle,reach,crowFloor.birdRadius);
    if(distance(from,to)<Math.min(104,reach*.60))return;
    lanes.push({from,to,angle});
  }
  return lanes;
}

function touchesRoute(from:Vec,to:Vec,{from:a,to:b}:Trail){
  return serviceBeamContact(from,to,{x1:a.x,y1:a.y,x2:b.x,y2:b.y,width:2*crowFloor.birdRadius},crowFloor.bypassClearance);
}

function floorPlan(c:SignatureContext,owner:Vec,hub:Vec,axis:number,side:number,reach:number,width:number):CrowFloor|undefined {
  if(!clearCaliperFloor(c,owner,hub,8.95))return;
  const across=axis+Math.PI/2,base=offset(hub,axis,-reach*.45),compact=width<40;
  const layout=compact?
    [{lateral:0,turn:0,lead:0},{lateral:width*side,turn:-side*.11,lead:16},
      {lateral:-width*side,turn:side*.10,lead:-12},{lateral:width*.42*side,turn:side*.08,lead:28}]:
    [{lateral:0,turn:0,lead:0},{lateral:width*side,turn:-side*.24,lead:0},
      {lateral:-width*side,turn:side*.17,lead:0},{lateral:width*.42*side,turn:side*.12,lead:0}];
  const groups=layout.slice(0,c.variant==='crazed'?4:3).map(({lateral,turn,lead})=>
    flock(c,offset(offset(base,across,lateral),axis,lead),axis+turn,reach,compact?7:14));
  if(groups.some(group=>!group))return;
  const trails=groups.filter(group=>group!==undefined),danger=trails.flat();
  const start=trails[2][2].from;
  const perches=[offset(start,axis,-27),offset(start,across,-side*29),offset(start,axis+side*.9,35)];
  const perch=perches.find(p=>distance(p,c.boss)>c.radius+crowFloor.perchRadius+10&&
    clearCaliperFloor(c,p,p,crowFloor.perchRadius+1)&&clearCaliperFloor(c,owner,p,8.95));
  if(!perch)return;
  const margins=compact?[41,34,49]:[69,53,84];
  for(const sign of [side,-side])for(const margin of margins){
    const lateral=width+margin;
    const flank=offset(hub,across,sign*lateral);
    const from=offset(flank,axis,-reach*.25),to=offset(flank,axis,reach*.34);
    if(!clearCaliperFloor(c,owner,from,8.95)||!clearCaliperFloor(c,from,to,crowFloor.bypassClearance)||
      danger.some(trail=>touchesRoute(from,to,trail)))continue;
    return {groups:trails,bypass:{from,to},perch};
  }
}

export function planCrowFlight(c:SignatureContext,owner:Vec,turn:number){
  const facing=heading(c.boss,owner),side=turn%2?1:-1;
  const hubs=[owner,...[29,57,86,117].flatMap(radius=>bearings.map(angle=>offset(owner,facing+angle,radius)))];
  const relative=[0,.36,-.36,.75,-.75,1.1,-1.1,1.57,-1.57,2.1,-2.1,Math.PI].map(angle=>facing+angle*side);
  for(const hub of hubs){
    for(const axis of relative)for(const [reach,width] of [[284,76],[246,69],[206,57],[162,43]]){
      const plan=floorPlan(c,owner,hub,axis,side,reach,width);
      if(plan)return plan;
    }
    for(const axis of [0,Math.PI,Math.PI/2,-Math.PI/2,...relative])for(const [reach,width] of [[184,22],[146,19],[119,16]]){
      const plan=floorPlan(c,owner,hub,axis,side,reach,width);
      if(plan)return plan;
    }
  }
}

export function crowWalk(c:SignatureContext,owner:Vec,turn:number){
  const bounds=c.bounds??world,inner=bossMovementBounds('crow-shepherd',bounds,c.radius);
  const valid=(p:Vec)=>p.x>inner.x&&p.y>inner.y&&p.x<inner.x+inner.width&&p.y<inner.y+inner.height&&
    distance(p,owner)>145&&clearCaliperFloor(c,c.boss,p,c.radius);
  const bearing=heading(c.boss,owner),side=turn%2?1:-1;
  if(distance(c.boss,owner)>300||!clearCaliperFloor(c,c.boss,owner,4)){
    const lava=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:2*p.radius,height:2*p.radius}));
    const point=bossHopRoute(c.boss,owner,c.radius,bounds,[...c.obstacles,...lava],142);
    if(distance(point,c.boss)>25&&valid(point))return point;
  }
  for(const step of [82,65,43])for(const angle of [.6,-.6,.94,-.94,1.32,-1.32,1.81,-1.81]){
    const point=offset(c.boss,bearing+angle*side,step);
    if(distance(owner,point)<404&&valid(point))return point;
  }
}
