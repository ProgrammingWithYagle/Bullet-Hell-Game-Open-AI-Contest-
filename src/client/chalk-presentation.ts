import type Phaser from 'phaser';
import type { ChalkCue } from '../shared/chalk-magistrate.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const chalk=0xeed9a7,green=0xa4dfb7,orange=0xeb9b76;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const offset=(p:Vec,angle:number,r:number)=>({x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r});
function arrow(g:Graphics,p:Vec,angle:number){for(const turn of [-.6,.6])line(g,p,offset(p,angle+Math.PI+turn,13));}

export function drawChalkCue(h:Graphics,f:Graphics,cue:ChalkCue,now:number){
  if(cue.kind==='district-chalk-walk'||now>=cue.until)return;
  if(cue.kind==='district-chalk-open'){
    h.lineStyle(3,green,.94).strokeCircle(cue.x,cue.y,72);
    f.lineStyle(3,green,1);
    arrow(f,{x:cue.x,y:cue.y-80},Math.PI/2);
    return;
  }
  if(cue.kind==='district-chalk-ruling'){
    if(cue.beat===0&&now<cue.at)return;
    const active=now>=cue.at;
    if(cue.skipped){
      const center={x:(cue.x1+cue.x2)/2,y:(cue.y1+cue.y2)/2};
      h.lineStyle(2.7,green,.86);
      for(const a of [Math.PI/4,-Math.PI/4])line(h,offset(center,a,11),offset(center,a+Math.PI,11));
      return;
    }
    const color=cue.beat===0?chalk:orange,alpha=active?.45:cue.at-now<23?.21:.06;
    h.lineStyle(cue.width,color,alpha).lineBetween(cue.x1,cue.y1,cue.x2,cue.y2);
    h.lineStyle(active?2.7:1.5,color,active?.99:cue.at-now<23?.82:.4).lineBetween(cue.x1,cue.y1,cue.x2,cue.y2);
    return;
  }
  const {gate,center}=cue;
  if(now<cue.wallAt){
    for(const [index,edge] of cue.edges.entries()){
      if(index===gate.edge&&now>=cue.eraseAt)continue;
      h.lineStyle(2.3,chalk,.85).lineBetween(edge.x1,edge.y1,edge.x2,edge.y2);
    }
  }
  if(now>=cue.eraseAt&&now<cue.lastRulingUntil){
    const angle=Math.atan2(gate.outside.y-gate.inside.y,gate.outside.x-gate.inside.x);
    h.lineStyle(2.5,green,.97);
    for(const turn of [Math.PI/2,-Math.PI/2])line(h,offset(gate.inside,angle+turn,12),offset(gate.outside,angle+turn,12));
    arrow(h,gate.outside,angle);
  }
  if(now<cue.cutAt){
    const ready=now>=cue.wallAt;
    f.lineStyle(ready?3:1.8,cue.appellant?green:chalk,ready?.98:.55).strokeCircle(center.x,center.y,cue.radius);
    f.strokeRect(center.x-6,center.y-6,12,12);
    if(cue.held)f.lineStyle(3.8,green,1).beginPath().arc(center.x,center.y,cue.radius+4,-Math.PI/2,
      -Math.PI/2+Math.PI*2*cue.held/cue.needed).strokePath();
  }
}

export function chalkFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((row):row is ChalkCue=>row.kind.startsWith('district-chalk-'));
  if(rows.some(row=>row.kind==='district-chalk-ruling'&&!row.skipped&&row.at<=now&&now<row.at+13))return 5;
  if(rows.some(row=>row.kind==='district-chalk-open'&&now<row.until))return 6;
  const walk=rows.find(row=>row.kind==='district-chalk-walk');
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  const court=rows.find(row=>row.kind==='district-chalk-court');
  return court?.kind!=='district-chalk-court'||now>=court.wallAt?0:court.wallAt-now<23?4:2;
}
