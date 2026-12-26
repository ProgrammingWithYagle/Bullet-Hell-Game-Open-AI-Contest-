import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import { serviceBeamContact } from './service-director.ts';
import type { Vec } from './protocol.ts';

type Floor=Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type InkStroke={from:Vec;to:Vec;width:number;step:number};
export type InkPlan={
  center:Vec; mouth:{from:Vec;to:Vec;angle:number;halfAngle:number;outerRadius:number};
  strokes:InkStroke[]; mark:Vec; blot:{x:number;y:number;radius:number};
};
const world:Rect={x:0,y:0,width:1600,height:1000};
const angleTo=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const polar=(p:Vec,angle:number,r:number)=>({x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r});
const fits=(p:Vec,b:Rect,pad:number)=>p.x>=b.x+pad&&p.x<=b.x+b.width-pad&&p.y>=b.y+pad&&p.y<=b.y+b.height-pad;
const angleGap=(a:number,b:number)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export const inkFloor={mouthHalfAngle:Math.PI*65/360,strokeWidth:26,steps:44,holdRadius:35,blotRadius:56,body:9} as const;

export function clearInkFloor(floor:Floor,from:Vec,to:Vec,pad:number) {
  const bounds=floor.bounds??world;
  return fits(from,bounds,pad)&&fits(to,bounds,pad)&&floor.obstacles.every(wall=>segmentRect(from,to,wall,pad)===null)&&
    (floor.hazardCircles??[]).every(pit=>segmentCircle(from,to,pit,pit.radius+pad)===null);
}

export function inkStrokeContact(from:Vec,to:Vec,stroke:InkStroke,pad=9) {
  return serviceBeamContact(from,to,{x1:stroke.from.x,y1:stroke.from.y,x2:stroke.to.x,y2:stroke.to.y,width:stroke.width},pad);
}

export function inkPlan(c:SignatureContext,target:Vec,cycle:number,reply:boolean):InkPlan|undefined {
  const towardsBoss=angleTo(target,c.boss), sign=cycle%2?1:-1;
  const angles=[0,.38,-.38,.72,-.72,1.08,-1.08,1.55,-1.55,2.1,-2.1,Math.PI];
  const halfAngle=inkFloor.mouthHalfAngle;
  for(const aspect of [1,.78,.57])for(const size of [1,.87,.75])
    for(const sideways of [0,29,-29,56,-56,74,-74])for(const shift of [24,9,-22,46,-56,0])for(const orientation of angles) {
    const angle=towardsBoss+(orientation+(reply ? .59 : 0))*sign;
    const center=polar(polar(target,angle+Math.PI,shift),angle+Math.PI/2,sideways);
    const from=polar(center,angle,28),outerRadius=196*size+29,to=polar(center,angle,outerRadius);
    const mark=polar(center,angle,18),cloud=polar(center,angle+Math.PI,35);
    const blot={...cloud,radius:aspect===1?inkFloor.blotRadius:46};
    if(!clearInkFloor(c,mark,mark,inkFloor.holdRadius+3)||!clearInkFloor(c,cloud,cloud,blot.radius))continue;
    if(!clearInkFloor(c,mark,from,14)||!clearInkFloor(c,from,polar(center,angle,outerRadius+16),16)||
      !clearInkFloor(c,target,mark,9))continue;
    const strokes:InkStroke[]=[];
    let previous:Vec|undefined,previousOffset=0;
    for(let index=0;index<=inkFloor.steps;index++){
      const fraction=index/inkFloor.steps,offset=(halfAngle+.08+fraction*Math.PI*3.54)*sign;
      const radius=(76+fraction*120)*size;
      const position=polar(polar(center,angle,radius*Math.cos(offset)),angle+Math.PI/2,radius*Math.sin(offset)*aspect);
      const bearing=angleGap(angleTo(center,position),angle);
      if(previous&&Math.abs(previousOffset)>halfAngle+.03&&Math.abs(bearing)>halfAngle+.03&&
        clearInkFloor(c,previous,position,inkFloor.strokeWidth/2)){
        const stroke={from:previous,to:position,width:inkFloor.strokeWidth,step:index};
        if(!inkStrokeContact(from,to,stroke,13)&&!inkStrokeContact(mark,mark,stroke,inkFloor.holdRadius))strokes.push(stroke);
      }
      previous=position;
      previousOffset=bearing;
    }
    const left=strokes.filter(stroke=>angleGap(angleTo(center,stroke.to),angle)>0);
    const right=strokes.length-left.length;
    if(left.length<4||right<4||strokes.length<13)continue;
    return {center,mark,blot,mouth:{from,to,angle,halfAngle,outerRadius},strokes};
  }
}

export function throughInkMouth(floor:Floor,from:Vec,to:Vec,center:Vec,mouth:InkPlan['mouth']) {
  if(distance(from,center)>=mouth.outerRadius||distance(to,center)<mouth.outerRadius||!clearInkFloor(floor,from,to,8.95))return false;
  const t=segmentCircle(to,from,center,mouth.outerRadius);
  if(t===null)return false;
  const boundary={x:to.x+(from.x-to.x)*t,y:to.y+(from.y-to.y)*t};
  return Math.abs(angleGap(angleTo(center,boundary),mouth.angle))<=mouth.halfAngle-.07;
}

export function notaryWalk(c:SignatureContext,target:Vec,cycle:number) {
  const from=c.boss,bounds=c.bounds??world,limits=bossMovementBounds('ink-notary',bounds,c.radius);
  const legal=(goal:Vec)=>fits(goal,limits,1)&&distance(goal,target)>126&&clearInkFloor(c,from,goal,c.radius);
  if(distance(from,target)>363){
    const lavaWalls=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
    const goal=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...lavaWalls],147);
    if(distance(from,goal)>32&&legal(goal))return goal;
  }
  const heading=angleTo(from,target), side=cycle%2?1:-1;
  for(const distance of [123,92,62]) for(const turn of [.68,-.68,1.13,-1.13,.27,-.27,2.1,-2.1,Math.PI]){
    const goal=polar(from,heading+side*turn,distance);
    if(legal(goal))return goal;
  }
}
