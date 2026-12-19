import type Phaser from 'phaser';
import type { ClockCue } from '../shared/clockmender.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const dawn=0xe4cca1, held=0xaadfe1, entry=0xb5ebca, release=0xefaa91;
const position=(p:Vec,angle:number,length:number)=>({x:p.x+Math.cos(angle)*length,y:p.y+Math.sin(angle)*length});
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
function v(g:Graphics,p:Vec,angle:number,length=10){
  for(const delta of [-.58,.58]) line(g,p,position(p,angle+Math.PI+delta,length));
}

export function drawClockCue(g:Graphics,f:Graphics,cue:ClockCue,now:number,reduced:boolean) {
  if(now>=cue.until||cue.kind==='district-clock-walk') return;
  if(cue.kind==='district-clock-open'){
    g.lineStyle(3,entry,.97).strokeCircle(cue.x,cue.y,71);
    f.lineStyle(3,entry,.98);
    v(f,{x:cue.x,y:cue.y-80},Math.PI/2,13);
    return;
  }
  if(now<cue.bornAt)return;
  const isHeld=now>=cue.stop&&now<cue.restart, warning=now>=cue.warningAt&&now<cue.restart;
  const outbound=now<cue.stop,before=now<cue.at;
  for(const ray of cue.rays){
    if(outbound) line(g.lineStyle(before ? 2.1 : 1.65,dawn,before ? .64 : .3),cue,ray.rest);
    if(isHeld){
      const d=warning?1:.61;
      g.lineStyle(warning?2.65:2.05,held,.94).strokeCircle(ray.rest.x,ray.rest.y,ray.radius+3);
      line(g.lineStyle(warning?2.4:1.5,warning?dawn:held,d*.82),ray.rest,ray.end);
      if(warning) v(g,ray.end,ray.angle,8);
    }
    if(now>=cue.restart&&now<cue.restart+ray.advanceTicks)
      line(g.lineStyle(1.65,release,.42),ray.rest,ray.end);
  }
  if(now<cue.restart){
    const gate=cue.gate;
    g.lineStyle(isHeld ? 3 : 2,entry,isHeld ? .98 : .81);
    for(const side of [-1,1]) line(g,position(cue,gate.angle+side*gate.halfAngle,Math.hypot(gate.inner.x-cue.x,gate.inner.y-cue.y)),
      position(cue,gate.angle+side*gate.halfAngle,Math.hypot(gate.outer.x-cue.x,gate.outer.y-cue.y)));
    g.strokeCircle(gate.inner.x,gate.inner.y,10).strokeCircle(gate.outer.x,gate.outer.y,10);
    if(isHeld){v(g,gate.inner,gate.angle+Math.PI,12);v(g,gate.outer,gate.angle,12);}
  }
  if(warning){
    const passed=now-cue.warningAt, elapsed=Math.min(3,Math.floor(passed/12));
    for(let n=0;n<3;n++){
      const x=cue.x+(n-1)*17,y=cue.y-76;
      f.lineStyle(2,dawn,.92).strokeCircle(x,y,5);
      if(n>=elapsed)f.fillStyle(dawn,.95).fillCircle(x,y,reduced?3.5:4);
    }
  }
}

export function clockFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const live=cues.filter((cue):cue is ClockCue=>cue.kind.startsWith('district-clock-')).find(cue=>now<cue.until);
  if(!live)return 0;
  if(live.kind==='district-clock-walk')return [0,1,2,1][Math.floor(Math.max(0,now-live.at)/6)%4];
  if(live.kind==='district-clock-open')return 6;
  if(now<live.at)return 3;
  if(now<live.stop)return 5;
  if(now<live.restart)return 4;
  return now<live.restart+10?5:0;
}
