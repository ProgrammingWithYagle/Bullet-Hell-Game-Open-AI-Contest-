import type Phaser from 'phaser';
import type { FerrymanCue } from '../shared/bridge-ferryman.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const wood=0xf2c28e,dry=0xa8eacc,closed=0xdf8a77;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(p:Vec,a:number,d:number)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,at:Vec,angle:number){
  for(const turn of [-.59,.59])line(g,at,polar(at,angle+Math.PI+turn,12));
}

export function drawFerryCue(h:Graphics,f:Graphics,cue:FerrymanCue,now:number){
  if(now>=cue.until||cue.kind==='district-ferry-walk')return;
  if(cue.kind==='district-ferry-open'){
    h.lineStyle(3,dry,.96).strokeCircle(cue.x,cue.y,69);
    f.lineStyle(3,dry,.96);
    arrow(f,{x:cue.x,y:cue.y-79},Math.PI/2);
    return;
  }
  if(cue.kind==='district-ferry-current'){
    if(now>=cue.at)return;
    h.lineStyle(cue.at-now<22?2.2:1.2,closed,cue.at-now<22?.89:.39);
    for(const ray of cue.rays){line(h,cue,ray.to);if(cue.at-now<22)arrow(h,ray.to,ray.angle);}
    return;
  }
  const {lanes,open}=cue,bridge=lanes[open],shut=lanes[open===0?1:0];
  const angle=heading(bridge.from,bridge.to),across=angle+Math.PI/2,active=now>=cue.at;
  const span=Math.hypot(bridge.to.x-bridge.from.x,bridge.to.y-bridge.from.y);
  for(const s of [-1,1]){
    h.lineStyle(2.5,wood,active?.96:.62);
    line(h,polar(bridge.from,across,s*bridge.width/2),polar(bridge.to,across,s*bridge.width/2));
  }
  if(active){
    h.lineStyle(1.2,wood,.46);
    for(let step=14;step<span-10;step+=16){
      const center=polar(bridge.from,angle,step);
      line(h,polar(center,across,-bridge.width/2),polar(center,across,bridge.width/2));
    }
  }
  f.lineStyle(2.7,wood,.96);
  arrow(f,polar(bridge.from,angle,span*.34),angle);
  arrow(f,polar(bridge.from,angle,span*.63),angle);
  const latch=cue.claimedBy?dry:wood;
  f.lineStyle(2.7,latch,.94).strokeCircle(bridge.to.x,bridge.to.y,18);
  f.fillStyle(latch,.75).fillRect(bridge.to.x-11,bridge.to.y-3,22,6);
  if(cue.progress){
    f.lineStyle(4,latch,.95).beginPath().arc(bridge.to.x,bridge.to.y,24,-Math.PI/2,
      -Math.PI/2+2*Math.PI*cue.progress/cue.holdTicks).strokePath();
  }
  h.lineStyle(2.3,closed,.94);
  const first=polar(shut.from,angle,18);
  for(const s of [-1,1])line(h,polar(first,angle+s*.7,14),polar(first,angle+Math.PI+s*.7,14));
  h.lineStyle(2,dry,.93);
  for(const s of [-1,1])line(h,polar(cue.dry.from,across,s*13),polar(cue.dry.to,across,s*13));
  arrow(h,cue.dry.to,angle);
}

export function ferryFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is FerrymanCue=>cue.kind.startsWith('district-ferry-'));
  if(rows.some(cue=>cue.kind==='district-ferry-open'&&now<cue.until))return 6;
  const walk=rows.find(cue=>cue.kind==='district-ferry-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/6)%4];
  if(rows.some(cue=>cue.kind==='district-ferry-current'&&now>=cue.at&&now<cue.at+17))return 5;
  const bridge=rows.find(cue=>cue.kind==='district-ferry-crossing'&&now<cue.until);
  return !bridge||now>=bridge.at?0:bridge.at-now<19?4:3;
}
