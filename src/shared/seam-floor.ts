import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance,segmentRect,segmentCircle,type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';
import { serviceBeamContact } from './service-director.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Index=0|1|2;
export type SeamGate={from:Vec;to:Vec;width:number};
type StitchLine={from:Vec;to:Vec;width:number};
export type SeamPlan={
  anchors:[Vec,Vec,Vec];gate:SeamGate;threads:{from:Vec;to:Vec;supports:Index[]}[];
  needle:StitchLine&{support:Index};
};
const world:Rect={x:0,y:0,width:1600,height:1000};
const angleTo=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const polar=(p:Vec,angle:number,span:number):Vec=>({x:p.x+Math.cos(angle)*span,y:p.y+Math.sin(angle)*span});
const fits=(p:Vec,b:Rect,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;
export const seamFloor={anchorRadius:18,wireWidth:14,needleWidth:12,gaps:[170,146,126,108],gateDepth:96} as const;

export function seamContact(previous:Vec,next:Vec,line:StitchLine,body=9) {
  return serviceBeamContact(previous,next,{x1:line.from.x,y1:line.from.y,x2:line.to.x,y2:line.to.y,width:line.width},body);
}

export function clearSeamFloor(floor:Floor,a:Vec,z:Vec,pad:number) {
  const bounds=floor.bounds??world;
  return fits(a,bounds,pad)&&fits(z,bounds,pad)&&floor.obstacles.every(wall=>segmentRect(a,z,wall,pad)===null)&&
    (floor.hazardCircles??[]).every(pit=>segmentCircle(a,z,pit,pit.radius+pad)===null);
}

export function seamLayout(c:SignatureContext,target:Vec,cycle:number,reply:boolean):SeamPlan|undefined {
  const facing=angleTo(target,c.boss), sign=cycle%2?1:-1;
  const base=facing+Math.PI/2+(reply ? .68*sign : 0);
  const r=seamFloor.anchorRadius, line=seamFloor.wireWidth/2;
  const rotations=[0,.31,-.31,.62,-.62,.96,-.96,1.26,-1.26,1.57];
  const anchorFits=(p:Vec)=>distance(p,c.boss)>c.radius+r+8&&clearSeamFloor(c,p,p,r);
  const nearby=(p:Vec)=>distance(p,target)<=421&&clearSeamFloor(c,target,p,3)&&
    segmentCircle(target,p,c.boss,c.radius+3)===null;
  for(const width of seamFloor.gaps)for(const shift of [58,91,32,-45,-78,118])for(const side of [0,44,-44,79,-79,117,-117]) {
    for(const rotation of rotations) {
      const angle=base+rotation*sign, across=angle-Math.PI/2;
      const hub=polar(polar(target,across,shift),angle,side);
      const from=polar(hub,across,-seamFloor.gateDepth/2), to=polar(hub,across,seamFloor.gateDepth/2);
      if(!clearSeamFloor(c,from,to,15) || !(clearSeamFloor(c,target,from,8.95)||clearSeamFloor(c,target,to,8.95))) continue;
      const gate={from,to,width};
      const leftEdge=polar(hub,angle,-width/2),rightEdge=polar(hub,angle,width/2);
      for(const arm of [94,72,52]) {
        const a=polar(leftEdge,angle,-arm),b=polar(rightEdge,angle,arm);
        if(!clearSeamFloor(c,a,leftEdge,line)||!clearSeamFloor(c,rightEdge,b,line))continue;
        if(!anchorFits(a)||!anchorFits(b)||(!nearby(a)&&!nearby(b)))continue;
        for(const end of [b,a]) {
          const outward=end===b?angle:angle+Math.PI;
          const hinge:Index=end===b?1:0;
          for(const length of [185,153,120,97])for(const bend of [.66,1.02,-.66,-1.02,.22,-.22,1.31,-1.31]) {
            const z=polar(end,outward+bend*sign,length);
            if(!anchorFits(z)||!clearSeamFloor(c,end,z,line))continue;
            const anchors:[Vec,Vec,Vec]=[a,b,z];
            const needle=needleLane(c,anchors,gate,target,cycle);
            if(!needle)continue;
            return {anchors,gate,needle,threads:[
              {from:a,to:leftEdge,supports:[0]},
              {from:rightEdge,to:b,supports:[1]},
              {from:end,to:z,supports:[hinge,2]},
            ]};
          }
        }
      }
    }
  }
}

function needleLane(floor:Floor,anchors:[Vec,Vec,Vec],gate:SeamGate,target:Vec,cycle:number) {
  const order:Index[]=cycle%2?[2,0,1]:[2,1,0];
  for(const support of order){
    const anchor=anchors[support], angle=angleTo(anchor,target), span=distance(anchor,target);
    if(span<80||span>444)continue;
    const from=polar(anchor,angle,seamFloor.anchorRadius);
    for(const beyond of [61,38,17]){
      const to=polar(target,angle,beyond), width=seamFloor.needleWidth;
      const needle={from,to,width,support};
      if(clearSeamFloor(floor,from,to,width/2)&&!seamContact(gate.from,gate.to,needle,12))return needle;
    }
  }
}

export function seamWalk(c:SignatureContext,target:Vec,cycle:number) {
  const from=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('wire-seamstress',bounds,c.radius);
  const legal=(to:Vec)=>fits(to,limits,1)&&distance(to,target)>124&&clearSeamFloor(c,from,to,c.radius);
  if(distance(from,target)>409) {
    const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const toward=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],157);
    if(distance(from,toward)>26&&legal(toward))return toward;
  }
  const facing=angleTo(from,target), side=cycle%2?1:-1;
  for(const span of [126,92,63])for(const bend of [.71,-.71,1.22,.20,-1.22,2.04,-2.04,Math.PI]) {
    const to=polar(from,facing+bend*side,span);
    if(legal(to))return to;
  }
}
