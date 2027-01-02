import { caliperRayEnd, clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle, segmentRect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
type Track = Floor & Pick<SignatureContext,'boss'|'radius'>;
export type SteamRail = { from:Vec; to:Vec; radius:number };
export type SteamPattern = 'lane'|'cross'|'fan';
const at = (p:Vec,a:number,r:number) => ({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});
const heading = (a:Vec,b:Vec) => Math.atan2(b.y-a.y,b.x-a.x);
const bearings = [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8].map(n=>n*Math.PI/8);
const digital = Array.from({length:8},(_,i)=>i*Math.PI/4);
const world = {x:0,y:0,width:1600,height:1000};

export function steamContact(a:Vec,b:Vec,rail:SteamRail,pad=9) {
  const {from,to}=rail,r=rail.radius+pad,len=distance(from,to);
  if(segmentCircle(a,b,from,r)!==null||segmentCircle(a,b,to,r)!==null)return true;
  if(len<1e-6)return false;
  const dx=(to.x-from.x)/len,dy=(to.y-from.y)/len;
  const local=(p:Vec)=>({x:(p.x-from.x)*dx+(p.y-from.y)*dy,y:(p.y-from.y)*dx-(p.x-from.x)*dy});
  return segmentRect(local(a),local(b),{x:0,y:-r,width:len,height:2*r})!==null;
}

// The centre line must strike the lock. Side jets share one release and one
// damage budget. Fit every cap and keep a straight walking exit on the floor.
export function steamPlan(f:Floor,p:Vec,angle:number,pattern:SteamPattern) {
  if(!clearCaliperFloor(f,p,p,8.99))return;
  for(const radius of [34,25,18,12,8]) {
    const pad=radius+.25;
    const centers=[p];
    if(radius>8)for(const a of bearings)centers.push(at(p,a,radius-4));
    for(const center of centers){
      if(!clearCaliperFloor(f,center,center,pad))continue;
      for(const tilt of [0,Math.PI/4,-Math.PI/4,Math.PI/2]) {
        const direction=angle+tilt;
        const make=(q:Vec,a:number,reach:number,r:number,back=reach):SteamRail=>({
          from:caliperRayEnd(f,q,a+Math.PI,back,r+.25),
          to:caliperRayEnd(f,q,a,reach,r+.25),radius:r,
        });
        const middle=make(center,direction,354,radius);
        if(distance(middle.from,middle.to)<70&&radius>8)continue;
        const rails=[middle];
        if(pattern==='cross')rails.push(make(center,direction+Math.PI/2,237,radius*.78));
        if(pattern==='fan'){
          const hub=at(center,direction+Math.PI,Math.min(144,distance(center,middle.from)));
          for(const offset of [.46,-.46,.92,-.92]){
            const wing=make(hub,direction+offset,378,radius*.6,1);
            if(distance(wing.from,wing.to)>40)rails.push(wing);
          }
        }
        for(const d of [86,121,63,46])for(const a of digital){
          const exit=at(p,a,d);
          if(clearCaliperFloor(f,p,exit,8.99)&&rails.every(r=>!steamContact(exit,exit,r,19)))
            return {rails,exit};
        }
      }
    }
  }
}

const line=(f:Floor,from:Vec,to:Vec)=>f.obstacles.every(w=>segmentRect(from,to,w,6)===null);
export const flywheelRadius=26;
// Keep the wheel on the near rim, with its face ahead of the hull. A survivor
// can turn the corner during the approach, so fit again when the plating opens.
export function engineSeat(f:Track,players:readonly Vec[],turn=1){
  let best:Vec|undefined,score=-Infinity;
  const headingTo=heading(f.boss,players[0]??at(f.boss,Math.PI/2,1));
  for(const offset of bearings){
    const a=headingTo+offset;
    for(const r of [f.radius+7,f.radius-1,f.radius-12]){
      const pos=at(f.boss,a,r);
      if(!clearCaliperFloor(f,pos,pos,flywheelRadius+.25))continue;
      // A wheel straight down the barrel would reward aiming at the hull.
      // Favor the alternating shoulder, then the other shoulder, before
      // accepting a central shot in a narrow passage.
      const shoulder=turn%2?1:-1;
      let value=r-(Math.abs(Math.abs(offset)-Math.PI/4)*62)+(shoulder*offset>0?17:0);
      for(const reach of [55,120,210]){
        if(!clearCaliperFloor(f,pos,at(pos,a,reach),10))break;
        value+=15;
      }
      for(const [i,p] of players.entries()){
        const before=distance(p,pos)-(flywheelRadius+4),hull=segmentCircle(p,pos,f.boss,f.radius+4);
        if((hull===null||hull*distance(p,pos)>before+1)&&line(f,p,pos)){
          value+=i?24:750;
          if(segmentCircle(p,f.boss,pos,flywheelRadius+13)===null)value+=i?5:155;
        }
      }
      if(value>score){best=pos;score=value;}
    }
  }
  return best;
}

// Survey the connected component once per approach. Straighten a corner
// only after testing the swept body, including lava and the arena border.
export function engineRoute(f:Track,lock:Vec,turn:number,maximum:number) {
  const inner=bossMovementBounds('engine',f.bounds??world,f.radius);
  const step=36,nx=Math.ceil(inner.width/step)+1,ny=Math.ceil(inner.height/step)+1;
  if(nx<2||ny<2||nx*ny>2400)return [];
  const origin={x:f.boss.x,y:f.boss.y},axis=heading(lock,origin);
  const ideal=at(lock,axis+(turn%2?1:-1)*.66,280);
  const points=Array.from({length:nx*ny},(_,i)=>({
    x:inner.x+1+i%nx*(inner.width-2)/(nx-1),y:inner.y+1+Math.floor(i/nx)*(inner.height-2)/(ny-1),
  }));
  const queue:number[]=[],parent=new Int32Array(points.length).fill(-2);
  const cost=new Float64Array(points.length);
  const clear=(a:Vec,b:Vec)=>clearCaliperFloor(f,a,b,f.radius);
  for(let i=0;i<points.length;i++){
    const d=distance(points[i],origin);
    if(d<=maximum&&clear(origin,points[i])){
      parent[i]=-1;cost[i]=d;queue.push(i);
    }
  }
  let end=-1,score=Infinity;
  for(let h=0;h<queue.length;h++){
    const i=queue[h],p=points[i],x=i%nx,y=Math.floor(i/nx);
    const range=distance(lock,p);
    const value=distance(p,ideal)+Math.abs(range-280)*.5+cost[i]*.08+
      (range<150?1100:0)+(distance(origin,p)<90?170:0)+(line(f,p,lock)?0:2400);
    if(value<score){score=value;end=i;}
    for(const n of [x?i-1:-1,x<nx-1?i+1:-1,y?i-nx:-1,y<ny-1?i+nx:-1]){
      if(n<0||parent[n]!==-2||!clear(p,points[n]))continue;
      let previous=i;
      while(parent[previous]>=0&&clear(points[parent[previous]],points[n]))previous=parent[previous];
      const length=cost[previous]+distance(points[previous],points[n]);
      if(length>maximum)continue;
      parent[n]=previous;cost[n]=length;queue.push(n);
    }
  }
  const path:Vec[]=[];
  for(let i=end;i>=0;i=parent[i])path.push(points[i]);
  return path.reverse();
}
