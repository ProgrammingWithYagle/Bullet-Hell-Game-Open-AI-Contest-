import type { SignatureContext } from './boss-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { distance, segmentCircle, segmentRect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Court = Floor & Pick<SignatureContext,'boss'|'radius'>;
export type TideMark = Vec & { radius:number; eye:number };
export const reflectionRadius=36;
export const reflectionPool=58;
const world={x:0,y:0,width:1600,height:1000};
const bearing=(p:Vec,q:Vec)=>Math.atan2(q.y-p.y,q.x-p.x);
const along=(p:Vec,angle:number,r:number)=>({x:p.x+r*Math.cos(angle),y:p.y+r*Math.sin(angle)});
const compass=Array.from({length:8},(_,i)=>i*Math.PI/4);
const turns=Array.from({length:24},(_,i)=>Math.ceil(i/2)*(i%2?-1:1)*Math.PI/12);
const sight=(f:Floor,a:Vec,b:Vec)=>f.obstacles.every(w=>segmentRect(a,b,w,5)===null);

// A disk catches the whole swept body. Both endpoints must be safely inside
// the dry eye to shelter a moving body from a ring.
export function tideHit(a:Vec,b:Vec,mark:TideMark,pad=9){
  const safe=mark.eye-pad;
  if(safe>0&&distance(a,mark)<safe&&distance(b,mark)<safe)return false;
  return segmentCircle(a,b,mark,mark.radius+pad)!==null;
}

export function dryEscape(f:Floor,origin:Vec,mark:TideMark) {
  for(const length of [68,94,116,138])for(const a of compass){
    const exit=along(origin,a,length);
    if(!tideHit(exit,exit,mark,18)&&clearCaliperFloor(f,origin,exit,8.98))return exit;
  }
}

// Keep the lock on the wet part, even beside a wall. A cramped landing can
// use a smaller pool instead. Publish only the shape that actually fits.
export function tidePlan(f:Floor,p:Vec,direction:number,pattern:'pool'|'ring'|'wide') {
  if(!clearCaliperFloor(f,p,p,8.98))return;
  function place(center:Vec,radius:number,eye:number) {
    if(!clearCaliperFloor(f,center,center,radius+.1))return;
    const mark={...center,radius,eye};
    if(!tideHit(p,p,mark))return;
    const exit=dryEscape(f,p,mark);
    if(exit)return {mark,exit};
  }
  if(pattern!=='pool'){
    for(const radius of pattern==='wide'?[156,131,108,88,67]:[108,88,67]){
      for(const offset of turns){
        const c=along(p,direction+offset,radius-13);
        const result=place(c,radius,Math.round(radius*.52));
        if(result)return result;
      }
    }
  }
  for(const radius of [68,54,40,25,15,8]){
    const direct=place({x:p.x,y:p.y},radius,0);
    if(direct)return direct;
    if(radius===8)break;
    for(const d of turns){
      const result=place(along(p,direction+d,radius-5),radius,0);
      if(result)return result;
    }
  }
}

// A narrow strip behind a coffin may need one turn to reach open floor.
export function regentApproach(f:Floor,p:Vec,to:Vec,limit=315){
  const clear=(a:Vec,b:Vec)=>clearCaliperFloor(f,a,b,8.98);
  if(distance(p,to)>limit)return;
  if(clear(p,to))return {length:distance(p,to)};
  let via:Vec|undefined,length=limit;
  function tryTurn(q:Vec){
    const total=distance(p,q)+distance(q,to);
    if(total<length&&clear(p,q)&&clear(q,to)){via=q;length=total;}
  }
  for(const r of f.obstacles){
    for(const x of [r.x-15,r.x+r.width+15])for(const y of [r.y-15,r.y+r.height+15])tryTurn({x,y});
  }
  for(const pit of f.hazardCircles??[])for(const a of compass)tryTurn(along(pit,a,pit.radius+28));
  for(const d of [78,128,186])for(const a of compass)tryTurn(along(p,a,d));
  if(via)return {via,length};
}

export function regentCourt(c:Court,origin:Vec,turn:number) {
  const bounds=bossMovementBounds('regent',c.bounds??world,c.radius);
  const fits=(p:Vec)=>p.x>=bounds.x+1&&p.y>=bounds.y+1&&
    p.x<=bounds.x+bounds.width-1&&p.y<=bounds.y+bounds.height-1&&
    clearCaliperFloor(c,p,p,c.radius+1.1);
  const min=2*c.radius+14,heading=bearing(origin,c.boss)+(turn%2?1:-1)*.74;
  const seats:Vec[]=[],landings:Vec[]=[];
  function offer(p:Vec){
    if(!fits(p)||distance(p,c.boss)<min)return;
    landings.push(p);
    const range=distance(origin,p);
    if(range>=75&&range<=315&&clearCaliperFloor(c,origin,p,8.98))seats.push(p);
  }
  for(const range of [155,210,108,252,295,81,348,414])for(const offset of turns)offer(along(origin,heading+offset,range));
  let expanded=false;
  function widen(){
    if(expanded)return;
    expanded=true;
    for(let y=bounds.y+3;y<bounds.y+bounds.height-1;y+=36)
      for(let x=bounds.x+3;x<bounds.x+bounds.width-1;x+=36)offer({x,y});
  }
  if(landings.length<16||seats.length<8)widen();
  const mirrors:Vec[]=[];
  const ready=(p:Vec)=>!!dryEscape(c,p,{...p,radius:reflectionPool,eye:0});
  for(const p of seats){
    if(!mirrors.every(q=>distance(p,q)>=min)||!ready(p))continue;
    mirrors.push(p);
    if(mirrors.length===2)break;
  }
  if(!mirrors.length){
    widen();
    const options=landings.filter(p=>distance(origin,p)>=75&&distance(origin,p)<=315)
      .sort((a,b)=>distance(a,origin)-distance(b,origin));
    for(const p of options)if(ready(p)&&regentApproach(c,origin,p)){
      mirrors.push(p);break;
    }
  }
  let landing:Vec|undefined,best=Infinity;
  const goal=along(origin,heading,274);
  for(let pass=0;pass<2&&!landing;pass++){
   if(pass)widen();
   for(const p of landings){
    if(mirrors.some(q=>distance(p,q)<min))continue;
    const score=distance(p,goal)+Math.abs(distance(p,origin)-274)*.8+
      (distance(p,origin)<148?680:0)+(sight(c,p,origin)?0:1100)+
      mirrors.reduce((n,q)=>n+(sight(c,p,q)?0:310)+Math.max(0,distance(p,q)-405),0);
    if(score<best){landing=p;best=score;}
  }
   }
  if(!landing)return;
  const tangent=bearing(landing,origin)+(turn%2?-1:1)*Math.PI/2;
  let end=landing,quality=Infinity;
  for(const length of [190,142,94,48])for(const offset of turns){
    const p=along(landing,tangent+offset,length);
    if(!fits(p)||!clearCaliperFloor(c,landing,p,c.radius+1.1))continue;
    const score=Math.abs(offset)*34+(190-length)*.5+Math.abs(distance(origin,p)-260)*.6+(sight(c,p,origin)?0:420);
    if(score<quality){quality=score;end=p;}
  }
  return {landing,mirrors,end};
}
