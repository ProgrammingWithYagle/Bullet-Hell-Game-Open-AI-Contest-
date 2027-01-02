import { clearCaliperFloor } from './anatomist-floor.ts';
import { bossMovementBounds } from './boss-body-bounds.ts';
import { bossHopRoute } from './boss-hop-route.ts';
import type { SignatureContext } from './boss-director.ts';
import { distance, segmentCircle } from './geometry.ts';
import type { Vec } from './protocol.ts';

type Floor = Pick<SignatureContext, 'bounds' | 'obstacles' | 'hazardCircles'>;
type Circle = Vec & { radius:number };
const bearings = [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8].map(i=>i*Math.PI/8);
const heading = (a:Vec,b:Vec) => Math.atan2(b.y-a.y,b.x-a.x);
const point = (p:Vec,a:number,d:number) => ({x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)});

// Only the approach tolerates rounding at a wall where the survivor is already standing.
// Every drawn disc fits in full. Plan both together so the first cannot block the second.
export function ledgerCircles(floor:Floor,actors:Vec[],boss:Vec,turn:number): Circle[] | undefined {
  const side = turn%2 ? 1 : -1;
  const options = (from:Vec,index:number,thorough:boolean) => {
    const angle = heading(from,boss) + (index ? .68 : -.68)*side;
    const found:Circle[] = [];
    for (const [radius,reach] of [[56,164],[48,140],[42,193],[36,116],[30,94],[24,172],[21,73],[17,66],[16,141],[15,99],[16,188],[14,52]]) {
      const directions = bearings.map(offset=>angle+offset);
      if (radius<=21) {
        // Some side passages are just forty pixels wide. Include near-axial lines
        // independently of the bearing to the boss.
        for (const axis of [0, Math.PI/2, Math.PI, -Math.PI/2])
          for (const offset of [0,.05,-.05,.1,-.1,.16,-.16]) directions.push(axis+offset);
      }
      for (const direction of directions) {
        const p = point(from,direction,reach);
        if (!clearCaliperFloor(floor,p,p,radius+.25) ||
            !clearCaliperFloor(floor,from,p,8.99) ||
            actors.some(actor=>distance(actor,p)<radius+30)) continue;
        found.push({...p,radius});
      }
      if (found.length>=16&&!thorough) break;
    }
    return found;
  };
  const [a,b=a] = actors;
  if (!a) return;
  for (const thorough of [false,true]) {
    const shields=options(a,0,thorough),returns=options(b,1,thorough);
    let score=Infinity,best:Circle[]|undefined;
    for (const shield of shields) for (const gold of returns) {
      const separation=distance(shield,gold)-shield.radius-gold.radius;
      if (separation<22) continue;
      // A direct approach must not accidentally collect the other stamp.
      if (segmentCircle(a,shield,gold,gold.radius-4)!==null ||
          segmentCircle(b,gold,shield,shield.radius-4)!==null) continue;
      const cost = (112-shield.radius-gold.radius)*3+Math.abs(separation-108)*.25+
        (distance(boss,gold)+distance(boss,shield))*.16+
        (clearCaliperFloor(floor,boss,gold,3)?0:80)+(clearCaliperFloor(floor,boss,shield,3)?0:50)+
        (a===b?0:(clearCaliperFloor(floor,b,shield,8.99)&&distance(b,shield)<266?0:85)+
          (clearCaliperFloor(floor,a,gold,8.99)&&distance(a,gold)<266?0:85));
      if (cost<score) { best=[shield,gold]; score=cost; }
    }
    if (best) return best;
  }
}

// A row of separate wax impressions. Numbering and timing are assigned once, at the warning.
// At the rim, shift the first print inwards while retaining contact and an unobstructed way out.
export function ledgerRow(floor:Floor,owner:Vec,angle:number,count:number) {
  let best:Circle[]=[];
  for (const radius of [46,36,26,19,14]) {
    for (const shift of [0,radius-2,radius+5]) for(const turn of shift?bearings:[0]) {
      const center=point(owner,angle+turn,shift);
      if (!clearCaliperFloor(floor,center,center,radius+.1) ||
          !clearCaliperFloor(floor,owner,center,8.99)) continue;
      for(const offset of bearings) {
        const row:Circle[]=[{...center,radius}];
        for(let i=1;i<count;i++) {
          const next=point(center,angle+offset,i*(radius*2+4));
          if(!clearCaliperFloor(floor,row[i-1],next,radius+.1)) break;
          row.push({...next,radius});
        }
        if(row.length<=best.length) continue;
        const exit=bearings.some(d=>{
          const end=point(owner,angle+offset+d,radius*2+33);
          return clearCaliperFloor(floor,owner,end,8.99)&&row.every(mark=>distance(end,mark)>radius+16);
        });
        if(!exit) continue;
        if(row.length===count)return row;
        best=row;
      }
    }
  }
  return best;
}

export function ledgerWalk(c:SignatureContext,target:Vec,turn:number) {
  const bounds=c.bounds??{x:0,y:0,width:1600,height:1000};
  const inner=bossMovementBounds('ledger-leech',bounds,c.radius);
  const valid=(to:Vec)=>to.x>inner.x&&to.x<inner.x+inner.width&&to.y>inner.y&&to.y<inner.y+inner.height&&
    clearCaliperFloor(c,c.boss,to,c.radius)&&distance(to,target)>128;
  if(distance(c.boss,target)>316||!clearCaliperFloor(c,c.boss,target,3)){
    const lava=(c.hazardCircles??[]).map(p=>({x:p.x-p.radius,y:p.y-p.radius,width:2*p.radius,height:2*p.radius}));
    const to=bossHopRoute(c.boss,target,c.radius,bounds,[...(c.bodyObstacles??c.obstacles),...lava],208);
    if(distance(to,c.boss)>22&&valid(to))return to;
  }
  const facing=heading(c.boss,target)+(turn%2 ? 1 : -1)*1.23;
  for(const step of [109,74,44]) for(const angle of bearings){
    const to=point(c.boss,facing+angle,step);
    if(valid(to)&&distance(target,to)<Math.max(388,distance(target,c.boss)+28))return to;
  }
}
