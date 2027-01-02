import type Phaser from 'phaser';
import type { MirrorCue } from '../shared/mirror-undertaker.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const silver=0xc9ddea,green=0xa8eacc,rust=0xeaae83,amber=0xf0ce96;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(p:Vec,angle:number,r:number)=>({x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,p:Vec,angle:number){
  for(const turn of [-.6,.6])line(g,p,polar(p,angle+Math.PI+turn,12));
}
function diamond(g:Graphics,p:Vec,size:number){
  g.beginPath().moveTo(p.x+size,p.y).lineTo(p.x,p.y+size).lineTo(p.x-size,p.y)
    .lineTo(p.x,p.y-size).closePath().strokePath();
}

export function drawMirrorCue(h:Graphics,f:Graphics,cue:MirrorCue,now:number){
  if(now>=cue.until)return;
  if(cue.kind==='district-mirror-reflection'){
    h.lineStyle(2.4,silver,.95).strokeEllipse(cue.x,cue.y,65,40);
    h.lineStyle(2.2,silver,.88).strokeEllipse(cue.x,cue.y,20,12);
    return;
  }
  if(cue.kind==='district-mirror-open'){
    h.lineStyle(2.6,green,.93).strokeCircle(cue.x,cue.y,71);
    f.lineStyle(2.7,green,1);
    arrow(f,{x:cue.x,y:cue.y-82},Math.PI/2);
    return;
  }
  if(cue.kind==='district-mirror-volley'){
    if(now>=cue.at)return;
    const imminent=cue.at-now<25;
    h.lineStyle(imminent?2.4:1.3,cue.skipped?silver:rust,cue.skipped?.27:imminent?.89:.45);
    for(const ray of cue.rays){
      if(!cue.skipped)line(h,cue,ray.to);
      if(imminent&&!cue.skipped)arrow(h,ray.to,ray.angle);
    }
    if(cue.skipped){
      const cancel=polar(cue,cue.rays[0].angle,45);
      for(const angle of [Math.PI/4,-Math.PI/4])line(h,polar(cancel,angle,8),polar(cancel,angle+Math.PI,8));
    }
    return;
  }
  const {escape,landing,watch}=cue,direction=heading(escape.from,escape.to);
  h.lineStyle(2.2,green,.94);
  for(const side of [Math.PI/2,-Math.PI/2])line(h,polar(escape.from,direction+side,11),polar(escape.to,direction+side,11));
  arrow(h,escape.to,direction);
  if(cue.landed)return;
  h.lineStyle(2.8,amber,.95).strokeCircle(landing.x,landing.y,42);
  f.lineStyle(2.8,amber,.95);
  diamond(f,landing,13);
  const time=Math.max(0,(now-cue.at)/(cue.landAt-cue.at));
  f.lineStyle(3.2,amber,1).beginPath().arc(landing.x,landing.y,47,-Math.PI/2,-Math.PI/2+2*Math.PI*time).strokePath();
  h.lineStyle(2.1,silver,.96).strokeCircle(watch.x,watch.y,cue.radius);
  f.lineStyle(2.1,silver,.96);
  diamond(f,watch,9);
  if(cue.held)f.lineStyle(3.8,green,1).beginPath().arc(watch.x,watch.y,cue.radius+4,-Math.PI/2,
    -Math.PI/2+2*Math.PI*cue.held/cue.needed).strokePath();
}

export function mirrorFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is MirrorCue=>cue.kind.startsWith('district-mirror-'));
  if(rows.some(cue=>cue.kind==='district-mirror-volley'&&!cue.skipped&&now>=cue.at&&now<cue.at+14))return 5;
  if(rows.some(cue=>cue.kind==='district-mirror-open'&&now<cue.until))return 6;
  const warp=rows.find(cue=>cue.kind==='district-mirror-warp');
  if(warp?.kind!=='district-mirror-warp')return 0;
  if(now>=warp.landAt)return now<warp.landAt+18?4:0;
  return warp.landAt-now<23?3:2;
}
