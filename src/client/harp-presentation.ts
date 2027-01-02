import type Phaser from 'phaser';
import type { HarpCue } from '../shared/wire-harpist.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const cream=0xebd5a2,mint=0xa7e4be,rust=0xed9d72;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const offset=(a:Vec,angle:number,d:number)=>({x:a.x+Math.cos(angle)*d,y:a.y+Math.sin(angle)*d});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,p:Vec,a:number){for(const turn of [-.57,.57])line(g,p,offset(p,a+Math.PI+turn,12));}

export function drawHarpCue(h:Graphics,f:Graphics,cue:HarpCue,now:number,currentNote?:number){
  if(cue.kind==='district-harp-walk'||now>=cue.until)return;
  if(cue.kind==='district-harp-open'){
    h.lineStyle(2.7,mint,.95).strokeCircle(cue.x,cue.y,71);
    f.lineStyle(2.7,mint,1);
    arrow(f,{x:cue.x,y:cue.y-83},Math.PI/2);
    return;
  }
  if(cue.kind==='district-harp-note'){
    const active=now>=cue.at,soon=cue.id===currentNote,end1={x:cue.x1,y:cue.y1},end2={x:cue.x2,y:cue.y2};
    const center={x:(cue.x1+cue.x2)/2,y:(cue.y1+cue.y2)/2},along=heading(end1,end2);
    if(cue.skipped){
      h.lineStyle(2,mint,.84);
      for(const turn of [Math.PI/4,-Math.PI/4])line(h,offset(center,turn,10),offset(center,turn+Math.PI,10));
      return;
    }
    const color=active?rust:cream;
    if(active)h.lineStyle(cue.width,rust,.35).lineBetween(cue.x1,cue.y1,cue.x2,cue.y2);
    if(soon&&!active){
      const length=Math.hypot(cue.x2-cue.x1,cue.y2-cue.y1);
      h.lineStyle(3.3,cream,.94);
      for(let n=0;n<length;n+=20)line(h,offset(end1,along,n),offset(end1,along,Math.min(n+13,length)));
    }else h.lineStyle(active?3:1.4,color,active?.94:.51).lineBetween(cue.x1,cue.y1,cue.x2,cue.y2);
    for(let n=0;n<=cue.string;n++){
      const p=offset(center,along,(n-cue.string/2)*9);
      f.fillStyle(color,.95).fillCircle(p.x,p.y,2.8);
    }
    return;
  }
  const {bridge,rest,steps}=cue,axis=heading(bridge.from,bridge.to);
  h.lineStyle(2.1,mint,.89);
  for(const side of [Math.PI/2,-Math.PI/2])line(h,offset(bridge.from,axis+side,11),offset(bridge.to,axis+side,11));
  arrow(h,bridge.to,axis);
  if(cue.mutedBy){
    line(h,rest,bridge.to);
    const exit=heading(rest,bridge.to);
    arrow(h,offset(rest,exit,Math.hypot(bridge.to.x-rest.x,bridge.to.y-rest.y)*.68),exit);
  }
  if(now>=cue.restEnds)return;
  for(const [index,position] of steps.entries()){
    if(index===3)continue;
    const start=cue.firstAt+index*cue.spacing+cue.length;
    const crossed=now>=start,ready=crossed&&(index===2||now<cue.firstAt+(index+1)*cue.spacing);
    h.lineStyle(ready?2.8:1.6,ready?mint:cream,ready?.98:crossed?.28:.66).strokeCircle(position.x,position.y,11);
    if(ready)arrow(h,offset(position,heading(position,steps[index+1]),21),heading(position,steps[index+1]));
  }
  const settled=now>=cue.restAt;
  f.lineStyle(settled?3:1.7,settled?mint:cream,settled?.96:.64).strokeCircle(rest.x,rest.y,cue.radius);
  f.strokeRect(rest.x-6,rest.y-6,12,12);
  if(cue.held)f.lineStyle(3.4,mint,.98).beginPath().arc(rest.x,rest.y,cue.radius+4,-Math.PI/2,
    -Math.PI/2+2*Math.PI*cue.held/cue.needed).strokePath();
}

export function harpFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((row):row is HarpCue=>row.kind.startsWith('district-harp-'));
  if(rows.some(row=>row.kind==='district-harp-note'&&!row.skipped&&now>=row.at&&now<row.at+11))return 5;
  if(rows.some(row=>row.kind==='district-harp-open'&&now<row.until))return 6;
  const walk=rows.find(row=>row.kind==='district-harp-walk');
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  const next=rows.find(row=>row.kind==='district-harp-note'&&!row.skipped&&row.at>now);
  return next?(next.at-now<19?4:2):0;
}
