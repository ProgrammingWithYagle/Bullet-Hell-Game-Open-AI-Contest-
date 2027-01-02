import type Phaser from 'phaser';
import type { GravediggerCue } from '../shared/gravedigger.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const earth=0xe4ba81,fall=0xe79b79,clear=0xb6e1c2;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const offset=(p:Vec,angle:number,d:number)=>({x:p.x+Math.cos(angle)*d,y:p.y+Math.sin(angle)*d});
const box=(p:Vec,shape:{width:number;height:number})=>[p.x-shape.width/2,p.y-shape.height/2,shape.width,shape.height] as const;

function arrow(graphics:Graphics,from:Vec,to:Vec) {
  const facing=Math.atan2(to.y-from.y,to.x-from.x);
  line(graphics,from,to);
  for(const turn of [-.5,.5])line(graphics,to,offset(to,facing+Math.PI+turn,14));
}

export function drawGravediggerCue(h:Graphics,f:Graphics,cue:GravediggerCue,now:number) {
  if(cue.kind==='district-digger-walk'||now>=cue.until)return;
  if(cue.kind==='district-digger-lift'){
    if(now>=cue.at)return;
    h.lineStyle(2.5,earth,.91).strokeRect(...box(cue.from,cue));
    h.lineStyle(1.6,earth,.49).strokeRect(...box(cue.to,cue));
    h.lineStyle(2,earth,.68);
    arrow(h,cue.from,cue.to);
    return;
  }
  if(cue.kind==='district-digger-dust'){
    if(now>=cue.at)return;
    h.fillStyle(earth,.83).fillCircle(cue.x,cue.y,8);
    for(const ray of cue.rays){
      h.lineStyle(2,earth,.54);
      line(h,cue,ray.to);
      h.strokeCircle(ray.to.x,ray.to.y,3);
    }
    return;
  }
  if(cue.kind==='district-digger-open'){
    if(now<cue.at)return;
    h.lineStyle(3,clear,.94).strokeCircle(cue.x,cue.y,69);
    f.lineStyle(2.8,clear,.96);
    arrow(f,{x:cue.x,y:cue.y-91},{x:cue.x,y:cue.y-77});
    return;
  }
  if(now<cue.warnAt)return;
  const active=now>=cue.at,color=active?fall:earth;
  h.fillStyle(color,active?.32:.13).fillRect(...box(cue,cue));
  h.lineStyle(active?3.5:2.8,color,.96).strokeRect(...box(cue,cue));
  for(const exit of cue.exits){
    h.lineStyle(2.2,clear,.92);
    arrow(h,exit.from,exit.to);
  }
}

export function gravediggerFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const dig=cues.filter((cue):cue is GravediggerCue=>cue.kind.startsWith('district-digger-'));
  if(dig.some(cue=>cue.kind==='district-digger-open'&&cue.at<=now&&now<cue.until))return 6;
  const walk=dig.find(cue=>cue.kind==='district-digger-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  const dust=dig.find(cue=>cue.kind==='district-digger-dust'&&cue.at<=now&&now<cue.at+15);
  if(dust)return 5;
  const lift=dig.find(cue=>cue.kind==='district-digger-lift');
  if(lift&&now<lift.at+14)return now<lift.at?3:4;
  return 0;
}
