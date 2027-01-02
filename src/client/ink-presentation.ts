import type Phaser from 'phaser';
import { inkFloor } from '../shared/ink-floor.ts';
import type { InkCue } from '../shared/ink-notary.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const chalk=0xe4c38b,copper=0xe5937a,route=0xb0e5ce,ink=0x8d68ad;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(p:Vec,a:number,d:number)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});

function arrow(g:Graphics,at:Vec,heading:number) {
  for(const turn of [-.52,.52])line(g,at,polar(at,heading+Math.PI+turn,13));
}

export function drawInkCue(h:Graphics,f:Graphics,cue:InkCue,now:number) {
  if(cue.kind==='district-ink-walk'||now>=cue.until)return;
  if(cue.kind==='district-ink-open'){
    h.lineStyle(3,route,.96).strokeCircle(cue.x,cue.y,69);
    f.lineStyle(2.8,route,.96);
    arrow(f,{x:cue.x,y:cue.y-80},Math.PI/2);
    return;
  }
  if(cue.kind==='district-ink-signature'){
    if(cue.carrying){
      f.lineStyle(2.2,route,.98).strokeCircle(cue.x,cue.y-22,6);
      f.fillStyle(route,1).fillCircle(cue.x,cue.y-22,2.5);
    }else{
      h.lineStyle(3.2,route,1).beginPath()
        .arc(cue.mark.x,cue.mark.y,inkFloor.holdRadius+3,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,cue.progress/16))
        .strokePath();
    }
    return;
  }
  const set=now>=cue.setAt,visible=Math.max(0,(now-cue.drawAt)/(cue.setAt-cue.drawAt))*inkFloor.steps;
  for(const stroke of cue.strokes){
    const drawn=visible>=stroke.step;
    const tint=set?ink:chalk;
    h.lineStyle(stroke.width,tint,set?.61:drawn?.27:.095);
    line(h,stroke.from,stroke.to);
    if(set){
      for(const p of [stroke.from,stroke.to])h.fillStyle(tint,.61).fillCircle(p.x,p.y,stroke.width/2);
    }
    h.lineStyle(drawn?2.6:1.2,set?copper:chalk,drawn?.93:.58);
    line(h,stroke.from,stroke.to);
  }
  const mouth=cue.mouth;
  h.lineStyle(2.2,route,.96);
  for(const sign of [-1,1]){
    const angle=mouth.angle+mouth.halfAngle*sign;
    line(h,polar(cue.center,angle,mouth.outerRadius-30),polar(cue.center,angle,mouth.outerRadius-2));
  }
  arrow(h,polar(mouth.from,mouth.angle,43),mouth.angle);
  arrow(h,mouth.to,mouth.angle);
  if(now<cue.blotAt)h.lineStyle(2,route,set?.98:.64).strokeCircle(cue.mark.x,cue.mark.y,inkFloor.holdRadius);
  if(set){
    const blot=cue.blot, live=now>=cue.blotAt;
    h.lineStyle(live?3.5:2.1,copper,.95).strokeCircle(blot.x,blot.y,blot.radius);
    h.fillStyle(ink,live?.57:.17).fillCircle(blot.x,blot.y,blot.radius);
  }
}

export function inkFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is InkCue=>cue.kind.startsWith('district-ink-'));
  const open=rows.find(cue=>cue.kind==='district-ink-open'&&now<cue.until);
  if(open)return 6;
  const march=rows.find(cue=>cue.kind==='district-ink-walk'&&now<cue.until);
  if(march)return [0,1,2,1][Math.floor(Math.max(0,now-march.at)/7)%4];
  const diagram=rows.find(cue=>cue.kind==='district-ink-diagram');
  if(!diagram)return 0;
  if(now<diagram.drawAt)return 3;
  if(now<diagram.setAt)return 4;
  return now<diagram.setAt+21?5:0;
}
