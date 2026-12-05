import type Phaser from 'phaser';
import { seamNeedlePosition, type SeamCue } from '../shared/wire-seamstress.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const amber=0xf1cd83, active=0xe79478, passage=0xaee4c3, cut=0x92a9aa;
const segment=(g:Graphics,from:Vec,to:Vec)=>g.lineBetween(from.x,from.y,to.x,to.y);
const offset=(p:Vec,angle:number,distance:number)=>({x:p.x+Math.cos(angle)*distance,y:p.y+Math.sin(angle)*distance});

function chevron(g:Graphics,p:Vec,angle:number) {
  const tip=offset(p,angle,6);
  for(const side of [-1,1]) segment(g,tip,offset(tip,angle+Math.PI+side*.55,13));
}

export function drawSeamCue(floor:Graphics,foreground:Graphics,cue:SeamCue,now:number) {
  if(cue.kind==='district-seam-walk'||now>=cue.until)return;
  if(cue.kind==='district-seam-open'){
    floor.lineStyle(3,passage,.97).strokeCircle(cue.x,cue.y,70);
    foreground.lineStyle(2.5,passage,.97);
    chevron(foreground,{x:cue.x,y:cue.y-83},Math.PI/2);
    return;
  }
  if(cue.kind==='district-seam-score'){
    const {from,to,width}=cue.gate, angle=Math.atan2(to.y-from.y,to.x-from.x);
    floor.lineStyle(2.4,passage,.93);
    for(const side of [-1,1]) {
      const across=angle+side*Math.PI/2, start=offset(from,across,width/2-9), end=offset(to,across,width/2-9);
      segment(floor,start,offset(start,angle,12));
      segment(floor,end,offset(end,angle,-12));
    }
    chevron(floor,offset(from,angle,13),angle);
    chevron(floor,offset(to,angle,-13),angle+Math.PI);
    if(cue.reply)foreground.lineStyle(2,amber,.9).strokeCircle(cue.x,cue.y-76,8).strokeCircle(cue.x,cue.y-76,4);
    return;
  }
  const {from,to,width}=cue, ready=now>=cue.at;
  if(cue.cut){
    const x=to.x-from.x,y=to.y-from.y;
    floor.lineStyle(1.3,cut,.48);
    segment(floor,from,{x:from.x+.26*x,y:from.y+.26*y});
    segment(floor,{x:from.x+.74*x,y:from.y+.74*y},to);
    return;
  }
  if(cue.kind==='district-seam-needle'){
    if(!ready){
      floor.lineStyle(2.5,amber,.86);
      segment(floor,from,to);
      chevron(floor,to,Math.atan2(to.y-from.y,to.x-from.x));
    }else{
      const head=seamNeedlePosition(cue,now+1),tail=seamNeedlePosition(cue,now-1);
      foreground.lineStyle(3.6,active,1);
      segment(foreground,tail,head);
      foreground.fillStyle(amber,1).fillCircle(head.x,head.y,width/2);
    }
    return;
  }
  const color=ready?active:amber;
  floor.lineStyle(width,color,ready?.58:.17);
  segment(floor,from,to);
  for(const point of [from,to])floor.fillStyle(color,ready?.58:.17).fillCircle(point.x,point.y,width/2);
  floor.lineStyle(2.3,color,.96);
  segment(floor,from,to);
}

export function seamFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const live=cues.filter((cue):cue is SeamCue=>cue.kind.startsWith('district-seam-')).find(cue=>
    now<cue.until&&cue.kind!=='district-seam-wire'&&cue.kind!=='district-seam-needle');
  if(!live)return 0;
  if(live.kind==='district-seam-walk')return [0,1,2,1][Math.floor(Math.max(0,now-live.at)/7)%4];
  if(live.kind==='district-seam-open')return 6;
  if(now<live.at)return live.at-now<14?4:3;
  return now<live.at+22?5:0;
}
