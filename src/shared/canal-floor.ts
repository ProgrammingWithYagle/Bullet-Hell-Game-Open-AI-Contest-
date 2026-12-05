import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { distance, segmentCircle, segmentRect, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type CanalPool = Vec & { radius:number; actual:boolean };
export type CanalRoute = { points:Vec[]; pools:CanalPool[]; float:Vec; exits:Vec[]; radius:number; length:number };
const world:Rect={x:0,y:0,width:1600,height:1000};
export const canalFloor={surfaceRadii:[74,66,58],decoyRadius:47,floatRadius:18,playerPad:9} as const;
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
const shift=(p:Vec,angle:number,span:number):Vec=>({x:p.x+Math.cos(angle)*span,y:p.y+Math.sin(angle)*span});
const xy=({x,y}:Vec):Vec=>({x,y});
const contains=(p:Vec,b:Rect,r=0)=>p.x>=b.x+r&&p.x<=b.x+b.width-r&&p.y>=b.y+r&&p.y<=b.y+b.height-r;

export function clearCanalFloor(floor:Floor,from:Vec,to:Vec,pad:number) {
  const bounds=floor.bounds??world;
  return contains(from,bounds,pad)&&contains(to,bounds,pad)&&
    floor.obstacles.every(wall=>segmentRect(from,to,wall,pad)===null)&&
    (floor.hazardCircles??[]).every(pit=>segmentCircle(from,to,pit,pit.radius+pad)===null);
}

export function canalLength(points:readonly Vec[]) {
  return points.slice(1).reduce((n,p,i)=>n+distance(points[i],p),0);
}

export function canalPoint(points:readonly Vec[],span:number) {
  let rest=Math.max(0,span);
  for(const [i,to] of points.slice(1).entries()) {
    const from=points[i], length=distance(from,to);
    if(rest<=length && length>0) return {x:from.x+(to.x-from.x)*rest/length,y:from.y+(to.y-from.y)*rest/length};
    rest-=length;
  }
  return xy(points.at(-1)!);
}

function bankSites(floor:Floor,boss:Vec,target:Vec,landing:Vec,radius:number,side:number,bodyRadius:number) {
  const audience=bearing(landing,target);
  const ring:[number,number][]=[[.42,38],[-.42,38],[0,42],[.82,42],[-.82,42],[1.4,41],[-1.4,41]];
  const fit=(from:Vec,float:Vec)=>distance(from,float)<=438&&clearCanalFloor(floor,from,float,3);
  const marker=ring.map(([turn,span])=>shift(landing,audience+turn*side,span)).find(point=>{
    if(!clearCanalFloor(floor,point,point,canalFloor.floatRadius))return false;
    if(fit(target,point))return true;
    const facing=bearing(target,point);
    return [1.2,-1.2,.67,-.67,1.75,-1.75].some(angle=>{
      const bank=shift(target,facing+angle,110);
      return clearCanalFloor(floor,target,bank,canalFloor.playerPad)&&fit(bank,point);
    });
  });
  if(!marker) return;
  const sideStep=(address:Vec)=>
    clearCanalFloor(floor,target,address,canalFloor.playerPad)&&distance(target,address)<=176?address:undefined;
  const exits=distance(landing,target)<=radius+canalFloor.playerPad
    ? [.75,-.75,0,1.48,-1.48,2.15,-2.15].flatMap(turn=>{
      const bank=sideStep(shift(landing,audience+turn*side,radius+26));
      return bank?[bank]:[];
    }).slice(0,2) : [];
  if(distance(landing,target)<=radius+canalFloor.playerPad&&!exits.length) return;
  const decoys:CanalPool[]=[];
  for(const span of [175,227,283,332,398]) for(const bend of [1.52,-1.52,1,-1,2.06,-2.06,.35,-.35,2.67,-2.67,Math.PI,0]) {
    if(decoys.length>=2) break;
    const center=shift(landing,audience+bend*side,span), r=canalFloor.decoyRadius;
    if(distance(center,boss)<bodyRadius+r+10||!clearCanalFloor(floor,center,center,r)||
      decoys.some(prior=>distance(prior,center)<prior.radius+r+23)) continue;
    decoys.push({...center,radius:r,actual:false});
  }
  if(decoys.length===2) return {pools:[...decoys,{...xy(landing),radius,actual:true}],float:marker,exits};
}

export function canalRoute(c:SignatureContext,target:Vec,turn:number,returning:boolean):CanalRoute|undefined {
  const bounds=c.bounds??world, from=xy(c.boss), limits=bossMovementBounds('canal-diver',bounds,c.radius);
  const facing=bearing(from,target), side=turn%2?1:-1, lava=(c.hazardCircles??[]).map(p=>
    ({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
  const walls=[...c.obstacles,...lava];
  const paths=(landing:Vec) => {
    if(clearCanalFloor(c,from,landing,c.radius)) return [from,landing];
    const step=bossHopRoute(from,landing,c.radius,bounds,walls,205);
    if(distance(from,step)>55&&contains(step,limits,1)&&clearCanalFloor(c,from,step,c.radius)&&
      clearCanalFloor(c,step,landing,c.radius)) return [from,xy(step),landing];
  };
  const orientations=returning?[1.1,-1.1,.63,-.63,0,1.52,-1.52,2.07,-2.07,Math.PI]:
    [0,.26,-.26,.61,-.61,1.18,-1.18,1.83,-1.83,2.40,-2.40,Math.PI];
  const preferred=Math.min(353,Math.max(165,distance(from,target)-46));
  for(const radius of canalFloor.surfaceRadii) for(const range of [preferred,302,246,180,137,94]) for(const offset of orientations) {
    const landing=shift(from,facing+offset*side,range);
    if(!contains(landing,limits,1)||distance(landing,target)>415||
      !clearCanalFloor(c,landing,landing,Math.max(radius,c.radius))) continue;
    const points=paths(landing);
    if(!points) continue;
    const length=canalLength(points);
    if(length>525) continue;
    const bank=bankSites(c,from,target,landing,radius,side,c.radius);
    if(bank) return {...bank,points,radius,length};
  }
}

export function canalWade(c:SignatureContext,target:Vec,turn:number) {
  const bounds=c.bounds??world, from=c.boss, limits=bossMovementBounds('canal-diver',bounds,c.radius);
  const valid=(point:Vec)=>contains(point,limits,1)&&clearCanalFloor(c,from,point,c.radius);
  const pits=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:p.radius*2,height:p.radius*2}));
  const along=bossHopRoute(from,target,c.radius,bounds,[...c.obstacles,...pits],171);
  if(distance(from,along)>27&&distance(target,along)>113&&valid(along)) return xy(along);
  const toward=bearing(from,target), side=turn%2?1:-1;
  for(const span of [135,96,61]) for(const angle of [.32,-.32,.85,-.85,1.32,-1.32,2.15,-2.15,Math.PI]) {
    const point=shift(from,toward+angle*side,span);
    if(distance(target,point)>115&&valid(point))return point;
  }
}
