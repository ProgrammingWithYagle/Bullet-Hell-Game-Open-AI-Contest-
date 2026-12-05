import type Phaser from 'phaser';
import type { PorcelainCue } from '../shared/porcelain-mourner.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const ivory=0xebe4bd,green=0xa8eacc,orange=0xe7a081;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(a:Vec,angle:number,r:number)=>({x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r});
function arrow(g:Graphics,at:Vec,angle:number){
  for(const turn of [-.56,.56])line(g,at,polar(at,angle+Math.PI+turn,14));
}

export function drawPorcelainCue(h:Graphics,f:Graphics,cue:PorcelainCue,now:number,coverUp:boolean){
  if(cue.kind==='district-porcelain-walk')return;
  if(cue.kind==='district-porcelain-open'){
    if(now>=cue.until)return;
    h.lineStyle(3,green,.96).strokeCircle(cue.x,cue.y,68);
    f.lineStyle(3,green,.96);
    arrow(f,{x:cue.x,y:cue.y-78},Math.PI/2);
    return;
  }
  if(cue.kind==='district-porcelain-route'){
    if(now>=cue.until)return;
    h.lineStyle(1.5,ivory,.52).strokeRect(cue.to.x-cue.width/2,cue.to.y-cue.height/2,cue.width,cue.height);
    line(h,cue.from,cue.to);
    return;
  }
  if(cue.kind==='district-porcelain-volley'||cue.kind==='district-porcelain-crack'){
    const split=cue.kind==='district-porcelain-crack';
    if(split?(cue.broken||now<cue.at||now>=cue.until):now>=cue.at)return;
    const ticks=(split?cue.until:cue.at)-now;
    h.lineStyle(ticks<22?2.4:1.25,orange,ticks<22?.94:.58);
    for(const ray of cue.rays){line(h,cue,ray.to);if(ticks<22)arrow(h,ray.to,ray.angle);}
    if(split){
      f.lineStyle(3.1,orange,.98);
      line(f,{x:cue.x-13,y:cue.y-17},{x:cue.x+3,y:cue.y-4});
      line(f,{x:cue.x+3,y:cue.y-4},{x:cue.x-5,y:cue.y+5});
      line(f,{x:cue.x-5,y:cue.y+5},{x:cue.x+12,y:cue.y+15});
    }
    return;
  }
  const {shadow:p,exit}=cue;
  if(coverUp&&now<cue.spreadAt&&!cue.earnedBy){
    h.lineStyle(2.3,green,.96).strokeCircle(p.x,p.y,19);
    f.lineStyle(2.6,green,.98);
    for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])line(f,polar(p,a,16),polar(p,a,25));
  }
  if(coverUp&&cue.method==='cover'&&now<cue.until){
    h.lineStyle(2.5,green,.94);
    line(h,p,exit);
    arrow(h,exit,Math.atan2(exit.y-p.y,exit.x-p.x));
  }
}

export function porcelainFrame(cues:readonly {kind:string}[],now:number,reduced:boolean){
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is PorcelainCue=>cue.kind.startsWith('district-porcelain-'));
  if(rows.some(cue=>cue.kind==='district-porcelain-open'&&now<cue.until))return 6;
  const walk=rows.find(cue=>cue.kind==='district-porcelain-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/7)%4];
  if(rows.some(cue=>cue.kind==='district-porcelain-volley'&&now>=cue.at&&now<cue.at+17))return 5;
  const arrangement=rows.find(cue=>cue.kind==='district-porcelain-set'&&now<cue.until);
  return !arrangement||now>=arrangement.at?0:arrangement.at-now<20?4:3;
}
