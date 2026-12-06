import type Phaser from 'phaser';
import type { BoilerCue } from '../shared/boiler-tender.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const amber=0xf2ca89,green=0xa8eacc,rust=0xe89976;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(a:Vec,angle:number,r:number)=>({x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,at:Vec,angle:number){
  for(const turn of [-.55,.55])line(g,at,polar(at,angle+Math.PI+turn,14));
}

export function drawBoilerCue(h:Graphics,f:Graphics,cue:BoilerCue,now:number){
  if(cue.kind==='district-boiler-walk'||now>=cue.until)return;
  if(cue.kind==='district-boiler-open'){
    h.lineStyle(3,green,.95).strokeCircle(cue.x,cue.y,70);
    f.lineStyle(3,green,.95);
    arrow(f,{x:cue.x,y:cue.y-80},Math.PI/2);
    return;
  }
  if(cue.kind==='district-boiler-steam'){
    if(now>=cue.at)return;
    const imminent=cue.at-now<25,color=cue.vented?green:rust;
    h.lineStyle(imminent?2.5:1.25,color,cue.vented?.57:imminent?.94:.45);
    for(const ray of cue.rays){line(h,cue,ray.to);if(imminent&&!cue.vented)arrow(h,ray.to,ray.angle);}
    return;
  }
  if(cue.kind==='district-boiler-valve'){
    const color=cue.vented?green:amber;
    f.lineStyle(2.7,color,.95).strokeCircle(cue.x,cue.y,cue.radius);
    if(cue.held)f.lineStyle(3.8,color,.97).beginPath().arc(cue.x,cue.y,cue.radius+5,-Math.PI/2,
      -Math.PI/2+2*Math.PI*cue.held/cue.needed).strokePath();
    return;
  }
  const {dry}=cue,angle=heading(dry.from,dry.to);
  h.lineStyle(2.2,green,.93);
  for(const sign of [1,-1]){
    const side=angle+sign*Math.PI/2;
    line(h,polar(dry.from,side,12),polar(dry.to,side,12));
  }
  arrow(h,dry.to,angle);
  if(now>=cue.firstAt)return;
  h.lineStyle(2.5,cue.valve===undefined?amber:green,.89).strokeCircle(cue.x,cue.y,25);
  const elapsed=Math.min(1,Math.max(0,(now-cue.at)/(cue.firstAt-cue.at)));
  f.lineStyle(3.6,amber,.95).beginPath().arc(cue.x,cue.y,32,-Math.PI/2,-Math.PI/2+2*Math.PI*elapsed).strokePath();
}

export function boilerFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is BoilerCue=>cue.kind.startsWith('district-boiler-'));
  if(rows.some(cue=>cue.kind==='district-boiler-open'&&now<cue.until))return 6;
  const walk=rows.find(cue=>cue.kind==='district-boiler-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  if(rows.some(cue=>cue.kind==='district-boiler-steam'&&!cue.vented&&now>=cue.at&&now<cue.at+17))return 5;
  const charge=rows.find(cue=>cue.kind==='district-boiler-charge'&&now<cue.firstAt);
  return charge?.kind!=='district-boiler-charge'?0:charge.firstAt-now<21?4:3;
}
