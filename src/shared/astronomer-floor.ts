import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { clamp, distance, segmentCircle, segmentCircleXY, type Rect } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Floor = Pick<SignatureContext,'bounds'|'obstacles'|'hazardCircles'>;
export type Meridian = { hub: Vec; angle: number; step: number; duration: number; star: number; lens: number; file: boolean; edge?: boolean; reverse?: boolean };
export const chartSize = { player:9, star:22, lens:31, degrees:22, trace:30 } as const;
export const copyPoint = ({x,y}: Vec): Vec => ({x,y});
export const bearing = (a: Vec, b: Vec) => Math.atan2(b.y-a.y,b.x-a.x);
const offset = (p: Vec, a: number, r: number): Vec => ({ x:p.x+Math.cos(a)*r, y:p.y+Math.sin(a)*r });
const world: Rect = { x:0, y:0, width:1600, height:1000 };
const turns=Array.from({length:24},(_,i)=>Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12);

export type Band = -1|0|1;
const bands = [0,-1,1] as const;
const arc = .27;
export function starPoint(chart: Meridian, band: Band, time: number) {
  if(chart.reverse)time=chart.duration-1-time;
  if(chart.edge){
    const phase=chart.step*(time-(chart.duration-1)/2)+band*arc;
    return offset(chart.hub,chart.angle,240*Math.sin(phase));
  }
  const a=chart.angle+chart.step*time;
  return chart.file ? offset(chart.hub,a+band*arc*Math.sign(chart.step),240)
    : offset(chart.hub,a,240+60*band);
}
export function sweptStar(chart: Meridian, band: -1|1, t: number, old: Vec, p: Vec, radius: number) {
  const m=starPoint(chart,band,Math.max(0,t-1)), n=starPoint(chart,band,t);
  return segmentCircleXY(old.x-m.x,old.y-m.y,p.x-n.x,p.y-n.y,0,0,radius+chart.star)!==null;
}

function approach(floor: Floor, p: Vec, q: Vec) {
  if (!clearCaliperFloor(floor,p,q,chartSize.player-.01)) return false;
  return (floor.hazardCircles??[]).every(pit=>{
    const margin=pit.radius+chartSize.player+3;
    return distance(p,pit)<=margin ? (p.x-pit.x)*(q.x-p.x)+(p.y-pit.y)*(q.y-p.y)>=0 :
      segmentCircle(p,q,pit,margin)===null;
  });
}

// Check short chords with the full sagitta added to the sweep. Tests also replay
// all consecutive server poses to catch rounding errors at walls and lava.
function onFloor(floor: Floor, chart: Meridian, band: Band) {
  const r=band?chart.star:chart.lens;
  const pad=r+.02+300*(1-Math.cos(Math.abs(chart.step)*5));
  let p=starPoint(chart,band,0);
  for(let i=10;i<chart.duration+10;i+=10) {
    const q=starPoint(chart,band,Math.min(i,chart.duration-1));
    if(!clearCaliperFloor(floor,p,q,pad))return false;
    p=q;
  }
  return true;
}

function origins(floor: Floor, p: Vec, radius: number) {
  const result: Vec[]=[];
  if(clearCaliperFloor(floor,p,p,radius+1))return [copyPoint(p)];
  for(const reach of [radius-6,radius+4])for(let n=0;n<16;n++) {
    const q=offset(p,n*Math.PI/8,reach);
    if(clearCaliperFloor(floor,q,q,radius+1)&&approach(floor,p,q))result.push(q);
  }
  return result;
}

export function traceOrbit(floor: Floor, target: Vec, heading: number, side: number) {
  const speed=side*chartSize.degrees*Math.PI/(180*HZ);
  for(const [duration,star,lens] of [[76,22,31],[54,16,29],[43,10,26]]) {
    const starts=origins(floor,target,star);
    for(const file of [false,true])for(const turn of turns)for(const sign of [1,-1]) {
      const angle=heading+turn, step=speed*sign;
      for(const band of [-1,1] as const) {
        if(file&&band>0)continue;
        const distanceFromPole=file?240:240+band*60;
        const startAngle=file?angle+band*arc*Math.sign(step):angle;
        for(const origin of starts) {
          const hub=offset(origin,startAngle,-distanceFromPole);
          const chart={hub,angle,step,duration,file,star,lens};
          const first=starPoint(chart,0,0);
          if(!clearCaliperFloor(floor,first,first,lens+.8)||!approach(floor,target,first))continue;
          if(bands.every(lane=>onFloor(floor,chart,lane)))return chart;
        }
      }
    }
  }

  // In a passage narrower than a chart, see the plane of the orbit edge-on.
  // The two stars still flank the guide, projected onto a single diameter.
  for(const [duration,star,lens] of [[61,18,24],[49,14,19],[45,12,17]]){
    const step=Math.abs(speed),reach=240*Math.sin(step*(duration-1)/2+arc);
    const axis=Math.round(heading/(Math.PI/2))*Math.PI/2;
    for(const turn of [0,Math.PI,Math.PI/2,-Math.PI/2]) {
      const angle=axis+turn;
      for(const shift of [0,5,-5,8,-8,10,-10,11,-11,13,-13,16,-16,18,-18]){
        const origin=offset(target,angle+Math.PI/2,shift);
        for(const along of [0,7,13,-7]) {
          const root=offset(origin,angle,along);
          if(distance(root,target)>star+chartSize.player-2)continue;
          const hub=offset(root,angle,reach);
          const chart={hub,angle,step,duration,file:true,edge:true,star,lens};
          const first=starPoint(chart,0,0);
          if(!approach(floor,target,first))continue;
          if(bands.every(lane=>onFloor(floor,chart,lane)))return chart;
        }
      }
    }
  }
}

export function eclipsePrint(chart: Meridian) {
  const disks=bands.map(band=>({...starPoint(chart,band,0),radius:band?chart.star:chart.lens}));
  return { disks, exit:starPoint(chart,0,40) };
}

export function chartBodyClear(c: SignatureContext, from: Vec, to: Vec) {
  const b=bossMovementBounds('unlit-astronomer',c.bounds??world,c.radius);
  return [from,to].every(p=>p.x>=b.x && p.x<=b.x+b.width && p.y>=b.y && p.y<=b.y+b.height) &&
    clearCaliperFloor({...c,obstacles:c.bodyObstacles??c.obstacles},from,to,c.radius+.1);
}

export function sightingPosition(c: SignatureContext, target: Vec, side: number, sights: Vec[]) {
  const from=copyPoint(c.boss), span=distance(from,target), base=bearing(from,target);
  const clear=chartBodyClear(c,from,from);
  if (!clear) {
    for (const r of [210,160,280,350]) for (const turn of turns) {
      const to=offset(target,base+Math.PI+turn,r);
      if (chartBodyClear(c,to,to) && clearCaliperFloor(c,target,to,3)) return to;
    }
    return;
  }
  const watchers=sights.length ? sights : [target];
  let best: Vec | undefined, score=-Infinity;
  function consider(to: Vec) {
    if (distance(from,to)<22 || !chartBodyClear(c,from,to) || watchers.some(p=>distance(p,to)<95)) return;
    const lines=watchers.filter(p=>distance(p,to)<425 && clearCaliperFloor(c,p,to,3)).length;
    const value=90*lines-Math.abs(distance(to,target)-214)+distance(from,to)*.12;
    if (value>score) { best=to;score=value; }
  }
  if (span>380 || !clearCaliperFloor(c,from,target,3)) {
    const pits=(c.hazardCircles??[]).map(({x,y,radius:r})=>({x:x-r,y:y-r,width:r*2,height:r*2}));
    const step=bossHopRoute(from,target,c.radius,c.bounds??world,[...(c.bodyObstacles??c.obstacles),...pits],clamp(span-200,100,235));
    if (distance(from,step)>24 && chartBodyClear(c,from,step)) return step;
  }
  for (const r of [154,100,64]) for (const turn of turns) consider(offset(from,base+side*(1.2+turn),r));
  return best;
}
