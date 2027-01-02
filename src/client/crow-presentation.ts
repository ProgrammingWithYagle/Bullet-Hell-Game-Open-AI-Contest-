import type Phaser from 'phaser';
import type { CrowBird,CrowCue } from '../shared/crow-shepherd.ts';
import type { DistrictProp } from '../shared/district-director.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const cream=0xe8ce97,mint=0xaee6bb,rust=0xe5a280,violet=0xc5b1e2;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const offset=(a:Vec,angle:number,d:number)=>({x:a.x+Math.cos(angle)*d,y:a.y+Math.sin(angle)*d});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,p:Vec,a:number,size=11){for(const turn of [-.64,.64])line(g,p,offset(p,a+Math.PI+turn,size));}

export function drawCrowCue(h:Graphics,f:Graphics,cue:CrowCue|CrowBird|DistrictProp,now:number,hitboxes:boolean){
  if(now>=cue.until||cue.kind==='district-crow-walk')return;
  if(cue.kind==='district-prop'){
    if(cue.role!=='roost')return;
    const {x,y,radius}=cue,frame={x,y};
    h.lineStyle(2.3,cream,.94).strokeCircle(x,y,radius);
    f.fillStyle(0x272b32,.96).fillRect(x-10,y-6,20,16);
    f.lineStyle(2,cream,.96);
    line(f,offset(frame,Math.PI*.78,16),{x,y:y-16});
    line(f,{x,y:y-16},offset(frame,Math.PI*.22,16));
    f.fillStyle(0x0e1715,.96).fillRect(x-18,y+24,36,4);
    f.fillStyle(cream,1).fillRect(x-18,y+24,36*cue.health/cue.maxHealth,4);
    return;
  }
  if(cue.kind==='district-crow-open'){
    h.lineStyle(2.7,mint,.94).strokeCircle(cue.x,cue.y,73);
    f.lineStyle(2.6,mint,1);
    arrow(f,{x:cue.x,y:cue.y-84},Math.PI/2);
    return;
  }
  if(cue.kind==='district-crow-flight'){
    const {from,to}=cue.bypass,axis=heading(from,to);
    h.lineStyle(2.1,mint,.92);
    for(const side of [Math.PI/2,-Math.PI/2])line(h,offset(from,axis+side,10),offset(to,axis+side,10));
    arrow(h,to,axis);
    if(cue.scattered)f.lineStyle(2,mint,.92).strokeCircle(from.x,from.y,9);
    return;
  }
  const active=now>=cue.at,color=cue.flock===3?violet:active?rust:cream;
  const a=active?cue:cue.from,b={x:cue.endX,y:cue.endY};
  if(active){
    h.lineStyle(cue.radius*2,color,.22);
    line(h,a,b);
    f.lineStyle(hitboxes?1.8:1.2,color,hitboxes?.94:.65).strokeCircle(cue.x,cue.y,cue.radius);
    f.fillStyle(0x172019,.9).fillCircle(cue.x,cue.y,4);
    return;
  }
  const length=Math.hypot(b.x-a.x,b.y-a.y);
  h.lineStyle(cue.order===2?2:1,color,now+24>=cue.at?.86:.37);
  for(let n=0;n<length;n+=19)line(h,offset(a,cue.angle,n),offset(a,cue.angle,Math.min(n+10,length)));
  if(cue.order===2){
    arrow(h,offset(a,cue.angle,Math.min(length,37)),cue.angle);
    for(let dot=0;dot<=cue.flock;dot++)f.fillStyle(color,.97)
      .fillCircle(a.x-((cue.flock/2)-dot)*7,a.y-14,2.2);
  }
}

export function crowFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((row):row is CrowCue|CrowBird=>row.kind.startsWith('district-crow-')||row.kind==='district-bird');
  if(rows.some(row=>row.kind==='district-crow-open'&&now<row.until))return 6;
  const walk=rows.find(row=>row.kind==='district-crow-walk');
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  if(rows.some(row=>row.kind==='district-bird'&&now>=row.at&&now<row.at+9))return 5;
  return rows.some(row=>row.kind==='district-bird'&&row.at>now)?3:0;
}
