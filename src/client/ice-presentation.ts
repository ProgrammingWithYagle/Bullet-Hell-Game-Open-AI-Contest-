import type Phaser from 'phaser';
import type { FreezerCue } from '../shared/ice-custodian.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const ice=0xc0e4f1,green=0xa8eacc,amber=0xeac489,spent=0x98a8ae;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(p:Vec,a:number,d:number)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
const bearing=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);
function arrow(g:Graphics,p:Vec,angle:number) {
  for(const turn of [-.58,.58])line(g,p,polar(p,angle+Math.PI+turn,13));
}

export function drawFreezerCue(h:Graphics,f:Graphics,cue:FreezerCue,now:number) {
  if(cue.kind==='district-freeze-walk'||now>=cue.until)return;
  if(cue.kind==='district-freeze-open'){
    h.lineStyle(3,green,.97).strokeCircle(cue.x,cue.y,68);
    f.lineStyle(3,green,.97);
    arrow(f,{x:cue.x,y:cue.y-78},Math.PI/2);
    return;
  }
  if(cue.kind==='district-freeze-spray'){
    if(now>=cue.at)return;
    const next=cue.at-now<=24;
    h.lineStyle(next?2.4:1.4,amber,next?.91:.43);
    for(const ray of cue.rays){
      line(h,cue,ray.to);
      if(next)arrow(h,ray.to,ray.angle);
    }
    return;
  }
  const {drive,dry}=cue,ready=now>=cue.at, angle=bearing(drive.from,drive.to);
  const tint=cue.braked?spent:ice;
  f.lineStyle(2.7,tint,ready?.96:.74).strokeCircle(drive.from.x,drive.from.y,21);
  f.strokeRect(drive.to.x-17,drive.to.y-17,34,34);
  if(cue.braked)f.fillStyle(green,.55).fillRect(drive.to.x-13,drive.to.y-13,26,26);
  else {
    const length=Math.hypot(drive.to.x-drive.from.x,drive.to.y-drive.from.y);
    for(const n of [.32,.58,.81])arrow(f,polar(drive.from,angle,length*n),angle);
  }
  const escape=bearing(dry.from,dry.to);
  h.lineStyle(2.1,green,.94);
  for(const side of [-1,1]){
    const across=escape+side*Math.PI/2;
    line(h,polar(dry.from,across,12),polar(dry.to,across,12));
  }
  arrow(h,dry.to,escape);
}

export function freezerFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is FreezerCue=>cue.kind.startsWith('district-freeze-'));
  if(rows.some(cue=>cue.kind==='district-freeze-open'&&now<cue.until))return 6;
  const walk=rows.find(cue=>cue.kind==='district-freeze-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/6)%4];
  if(rows.some(cue=>cue.kind==='district-freeze-spray'&&now>=cue.at&&now<cue.at+16))return 5;
  const floor=rows.find(cue=>cue.kind==='district-freeze-floor'&&now<cue.until);
  return !floor||now>=floor.at?0:floor.at-now<18?4:3;
}
