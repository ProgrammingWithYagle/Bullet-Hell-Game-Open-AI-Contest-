import { clearCaliperFloor } from './anatomist-floor.ts';
import type { SignatureContext } from './boss-director.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import { clamp, distance, segmentCircle, type Rect } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
export type Outlet = { end: Vec; valve?: Vec; compact?: boolean; index: number };
export type PumpLayout = { center: Vec; outlets: Outlet[] };
export const pumpSize = { hose: 28, wheel: 23, wash: 32, recoil: 20, rupture: 52, compact: 18, body: 9 } as const;
const turns = Array.from({length:24}, (_, i) => Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 12);
const world: Rect = { x:0, y:0, width:1600, height:1000 };
export const xy = ({ x,y }: Vec): Vec => ({ x,y });
export const bearing = (a: Vec, b: Vec) => Math.atan2(b.y-a.y, b.x-a.x);
const offset = (a: Vec, angle: number, step: number) => ({ x:a.x+step*Math.cos(angle),y:a.y+step*Math.sin(angle) });

function approach(floor: Floor, from: Vec, to: Vec) {
  if (distance(from, to) > 190 || !clearCaliperFloor(floor, from, to, pumpSize.body - .01)) return false;
  return (floor.hazardCircles ?? []).every(pit => {
    const rim = pit.radius + pumpSize.body + 3;
    if (distance(from, pit) <= rim)
      return (from.x-pit.x)*(to.x-from.x) + (from.y-pit.y)*(to.y-from.y) >= 0;
    return segmentCircle(from, to, pit, rim) === null;
  });
}

// The final rupture is independent of the wheel network. Its arrow ends
// beyond contact range and is reachable from the marked feet in one walk.
export function pressureBreak(floor: Floor, target: Vec, heading: number) {
  for (const radius of [pumpSize.rupture,40,30,21,16]) {
    for (const shift of [0,radius*.6,radius-1]) for (const turn of shift ? turns : [0]) {
      const angle=heading+turn, center=offset(target,angle,shift);
      if (!clearCaliperFloor(floor,center,center,radius+.2)) continue;
      for (const side of turns) {
        const exit=offset(center,angle+side,radius+pumpSize.body+21);
        if (approach(floor,target,exit)) return {...center,radius,exit};
      }
    }
  }
}

function hoseEnd(floor: Floor, center: Vec, angle: number) {
  let lo=0, hi=600;
  for (let n=0;n<11;n++) {
    const step=(hi+lo)/2;
    if (clearCaliperFloor(floor,center,offset(center,angle,step),pumpSize.hose/2+.3)) lo=step;
    else hi=step;
  }
  return offset(center,angle,lo);
}

// The four pipes lock to the floor, leaving the suspended Heart free to move.
// At an edge, back the manifold into the room along the first pipe. Its
// rounded end must still reach the marked player without crossing a wall.
export function pumpLayout(floor: Floor, target: Vec, heading: number): PumpLayout | undefined {
  let best: PumpLayout | undefined, score=-1;
  for (const shift of [0,32,52,72,96,120,144,168,190]) for (const turn of turns) {
    const angle=heading+turn, center=offset(target,angle,-shift);
    if (!clearCaliperFloor(floor,center,center,27)) continue;
    const valves: (Vec | undefined)[]=[];
    for (let i=0;i<4;i++) {
      const d=angle+i*Math.PI/2;
      const valve=[90,70,59,115,139].map(r=>offset(center,d+Math.PI/4,r)).find(p=>
        clearCaliperFloor(floor,p,p,pumpSize.wash+1) && clearCaliperFloor(floor,center,p,pumpSize.recoil/2+1));

      valves.push(valve);
    }
    const count=valves.filter(Boolean).length;
    if (count<=score || !valves.some(v=>v && approach(floor,target,v))) continue;
    const tip=hoseEnd(floor,center,angle);
    if (distance(center,tip) < shift-21) continue;
    const outlets=valves.map((valve,index)=>({index,valve,end:index ? hoseEnd(floor,center,angle+index*Math.PI/2) : tip}));
    best={center,outlets}; score=count;
    if (score===4) return best;
  }
  return best ?? pressureTap(floor,target,heading);
}

// In a narrow service passage there is no lateral escape. Fit the valve
// *past* the short first outlet, so walking along the aisle clears the jet.
function pressureTap(floor: Floor, target: Vec, heading: number): PumpLayout | undefined {
  const axis = Math.round(heading / (Math.PI / 2)) * Math.PI / 2;
  for (const turn of [0,Math.PI,Math.PI/2,-Math.PI/2]) {
    const angle=axis+turn;
    for (const r of [0,6,9,11,13,-6,-9,-11,-13,15,-15]) for (const back of [22,0,39]) {
      const origin=offset(target,angle+Math.PI/2,r);
      const center=offset(origin,angle,-back);
      const end=offset(origin,angle,13);
      if (!clearCaliperFloor(floor,center,end,pumpSize.hose/2+.25)) continue;
      for (const step of [71,90,113,146,172]) {
        const point=offset(origin,angle,step);
        if (!clearCaliperFloor(floor,point,point,pumpSize.compact+.2) ||
            !approach(floor,target,point) || !clearCaliperFloor(floor,center,point,pumpSize.recoil/2+1)) continue;
        const outlets: Outlet[]=[{end,index:0,valve:point,compact:true}];
        for (let i=1;i<4;i++) outlets.push({index:i,end:hoseEnd(floor,center,angle+i*Math.PI/2)});
        return {center,outlets};
      }
    }
  }
}

export function heartClear(c: SignatureContext, from: Vec, to: Vec) {
  const b=bossMovementBounds('quarantine-heart',c.bounds??world,c.radius);
  return [from,to].every(p=>p.x>=b.x && p.x<=b.x+b.width && p.y>=b.y && p.y<=b.y+b.height) &&
    clearCaliperFloor({...c,obstacles:c.bodyObstacles??c.obstacles},from,to,c.radius+.1);
}

export function heartDock(c: SignatureContext, target: Vec, side: number, valves: Vec[]) {
  const from=xy(c.boss), span=distance(from,target), base=bearing(from,target);
  const clear=heartClear(c,from,from);
  if (!clear) {
    for (const r of [210,160,280,350]) for (const turn of turns) {
      const to=offset(target,base+Math.PI+turn,r);
      if (heartClear(c,to,to) && clearCaliperFloor(c,target,to,3)) return to;
    }
    return;
  }
  const watchers=valves.length ? valves : [target];
  let best: Vec | undefined, score=-Infinity;
  function consider(to: Vec) {
    if (distance(from,to)<22 || !heartClear(c,from,to) || watchers.some(p=>distance(p,to)<95)) return;
    const lines=watchers.filter(p=>distance(p,to)<425 && clearCaliperFloor(c,p,to,3)).length;
    const value=90*lines-Math.abs(distance(to,target)-231)+distance(from,to)*.12;
    if (value>score) { best=to;score=value; }
  }
  if (span>380 || !clearCaliperFloor(c,from,target,3)) {
    const pits=(c.hazardCircles??[]).map(({x,y,radius:r})=>({x:x-r,y:y-r,width:r*2,height:r*2}));
    const step=bossHopRoute(from,target,c.radius,c.bounds??world,[...(c.bodyObstacles??c.obstacles),...pits],clamp(span-200,100,235));
    if (distance(from,step)>24 && heartClear(c,from,step)) return step;
  }
  for (const r of [154,100,64]) for (const turn of turns) consider(offset(from,base+side*(1.2+turn),r));
  return best;
}
