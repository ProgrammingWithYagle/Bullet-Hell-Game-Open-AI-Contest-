import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { DistrictProp, DistrictState } from '../shared/district-director.ts';
import type { SteamRail } from '../shared/engine-floor.ts';
import { engineRules, type EngineCue } from '../shared/mortuary-engine.ts';
import { HZ, type Vec } from '../shared/protocol.ts';

type Pen=Phaser.GameObjects.Graphics;
const ink=0x1b1419,brass=0xd89351,tau=2*Math.PI;
const polar=(p:Vec,angle:number,r:number)=>({x:p.x+r*Math.cos(angle),y:p.y+r*Math.sin(angle)});
function stroke(g:Pen,a:Vec,b:Vec){
  g.lineBetween(a.x,a.y,b.x,b.y);
}
function arc(g:Pen,p:Vec,r:number,t:number){
  if(t<=0)return;
  g.beginPath().arc(p.x,p.y,r,-tau/4,-tau/4+tau*Math.min(.99999,t)).strokePath();
}

function outline(g:Pen,rail:SteamRail,angle:number,pad=0){
  const {from:a,to:b}=rail,r=rail.radius+pad;
  const start=angle-tau/4,end=angle+tau/4;
  const left=polar(a,start,r),right=polar(b,start,r),bottom=polar(a,end,r);
  g.beginPath().moveTo(left.x,left.y).lineTo(right.x,right.y).arc(b.x,b.y,r,start,end)
    .lineTo(bottom.x,bottom.y).arc(a.x,a.y,r,end,end+Math.PI).strokePath();
}

function steam(h:Pen,f:Pen,rail:SteamRail,remaining:number,hitboxes:boolean,contrast:boolean,main:boolean,marked:Vec[]){
  const {from:a,to:b,radius:r}=rail,angle=Math.atan2(b.y-a.y,b.x-a.x);
  const length=Math.hypot(b.x-a.x,b.y-a.y),live=remaining<=0;
  const warning=contrast?0xff7085:0xf48359,light=contrast?0xffffff:0xffe6ac;
  const color=live?light:warning;
  h.lineStyle(2*r,color,live?.6:.16).lineBetween(a.x,a.y,b.x,b.y);
  h.fillStyle(color,live?.6:.16).fillCircle(a.x,a.y,r).fillCircle(b.x,b.y,r);
  outline(h.lineStyle(6,ink,.93),rail,angle);
  outline(h.lineStyle(contrast?3.5:2.6,color,1),rail,angle);
  if(hitboxes)outline(h.lineStyle(1,light,.95),rail,angle,9);
  const size=Math.min(10,r*.53);
  // Crossed blades repeat along the dangerous length. At both end caps
  // the cream dial empties toward the single tick of contact.
  const n=Math.max(1,Math.floor(length/(main?69:91)));
  for(let i=0;i<n;i++){
    const p=polar(a,angle,length*(i+.5)/n);
    if(marked.some(old=>Math.hypot(old.x-p.x,old.y-p.y)<32))continue;
    marked.push(p);
    for(const sign of [-1,1]){
      for(const [width,tone] of [[5.6,ink],[2.6,live?warning:light]]){
        f.lineStyle(width,tone,main?.96:.8).lineBetween(p.x-size,p.y-size*sign,p.x+size,p.y+size*sign);
      }
    }
  }
  if(main)for(const p of length<45?[a]:[a,b]){
    const dial=Math.min(17,r*.75);
    f.fillStyle(ink,.87).fillCircle(p.x,p.y,dial+2);
    f.lineStyle(2,warning,1).strokeCircle(p.x,p.y,dial);
    arc(f.lineStyle(4,light,1),p,dial,remaining);
    f.fillStyle(color,1).fillCircle(p.x,p.y,dial*.31);
  }
}

export function drawEngineCue(h:Pen,f:Pen,c:EngineCue|DistrictState|DistrictProp,now:number,reduced:boolean,
  hitboxes:boolean,contrast:boolean,boss:Vec){
  if(now>=c.until)return;
  const light=contrast?0xffffff:0xffedbf,gold=contrast?0xffe74f:0xffc264,mint=contrast?0x63fffc:0x8df3ce;
  if(c.kind==='district-engine-steam'){
    const left=(c.at-now)/(c.at-c.warned);
    // Leave room around both dials. Adjacent jets share a single cross
    // where their marks would collide, but retain each exact outline.
    const marked=[c.rails[0].from,c.rails[0].to];
    c.rails.forEach((r,i)=>steam(h,f,r,left,hitboxes,contrast,i===0,marked));
    return;
  }
  if(c.kind==='district-engine-drive'){
    const a=Math.atan2(c.to.y-c.from.y,c.to.x-c.from.x);
    for(const sign of [-1,1]){
      const from=polar(boss,a+sign*tau/4,34),to=polar(c.to,a+sign*tau/4,34);
      stroke(h.lineStyle(6,ink,.7),from,to);
      stroke(h.lineStyle(2,light,.64),from,to);
      for(const side of [-1,1])stroke(h,to,polar(to,a+Math.PI+side*.65,10));
    }
    return;
  }
  if(c.kind==='district-state'){
    const locked=now>=c.at,color=locked?(contrast?0xb3e4ff:0xa1c9dd):brass;
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      const start=polar(boss,a-.32,76),end=polar(boss,a+.32,76);
      stroke(h.lineStyle(12,ink,.96),start,end);
      stroke(h.lineStyle(7,color,.98),start,end);
    }
    const p={x:boss.x,y:boss.y+39};
    f.fillStyle(ink,.93).fillCircle(p.x,p.y,21);
    f.lineStyle(3,color,1).strokeCircle(p.x,p.y,19);
    arc(f.lineStyle(4,light,1),p,19,locked?(c.until-now)/(c.until-c.at):(c.at-now)/HZ);
    f.lineStyle(2.6,light,1).beginPath().moveTo(p.x-9,p.y-8).lineTo(p.x+9,p.y-8)
      .lineTo(p.x+8,p.y+3).lineTo(p.x,p.y+11).lineTo(p.x-8,p.y+3).lineTo(p.x-9,p.y-8).strokePath();
    return;
  }
  const gauge=c.flywheel;
  if(!gauge||c.health<=0||now<c.at)return;
  const {x,y,radius:r}=c,{jammed,cutoff,progress,goal}=gauge;
  const live=now<cutoff&&!jammed,tone=jammed?mint:gold;
  const anchor={x:boss.x,y:boss.y-55};
  const length=Math.hypot(c.x-anchor.x,c.y-anchor.y),axis=Math.atan2(c.y-anchor.y,c.x-anchor.x);
  stroke(h.lineStyle(10,ink,.93),anchor,c);
  stroke(h.lineStyle(5,brass,.95),anchor,c);
  for(let d=9;d<length-r-3;d+=15){
    const p=polar(anchor,axis,d);
    h.fillStyle(ink,.98).fillCircle(p.x,p.y,5.5);
    h.fillStyle(gold,1).fillCircle(p.x,p.y,3.3);
  }
  f.fillStyle(ink,.97).fillCircle(x,y,r+4);
  f.lineStyle(3,tone,1).strokeCircle(x,y,r);
  const spin=reduced||jammed?0:now*.036;
  for(let i=0;i<8;i++){
    const a=i*tau/8+spin;
    stroke(f.lineStyle(5,tone,1),polar(c,a,r-3),polar(c,a,r+3));
    if(!jammed)stroke(f.lineStyle(3,brass,1),polar(c,a,8),polar(c,a,r-6));
  }
  if(jammed){
    f.lineStyle(4,mint,1).beginPath().moveTo(x-13,y).lineTo(x-4,y+9).lineTo(x+14,y-10).strokePath();
    for(let i=0;i<4;i++){
      const a=i*tau/4;
      h.lineStyle(4,mint,.87).beginPath().arc(boss.x,boss.y,76,a-.38,a+.38).strokePath();
    }
  }else{
    f.lineStyle(3,light,1).strokeCircle(x,y,8);
    f.fillStyle(tone,1).fillCircle(x,y,3);
  }
  // Outside dial counts down. The separate bar fills only from credited
  // hits on the actual wheel. A jam leaves the check until exposure ends.
  f.lineStyle(6,ink,.95).strokeCircle(x,y,r+7);
  arc(f.lineStyle(3.5,live?light:tone,1),c,r+7,live?(cutoff-now)/Math.ceil(engineRules.cutoff*HZ):(c.until-now)/(c.until-c.at));
  if(live){
    const barY=y+(y>boss.y?-44:36);
    f.fillStyle(ink,.98).fillRect(x-31,barY-2,62,12);
    f.fillStyle(brass,.44).fillRect(x-28,barY+1,56,6);
    f.fillStyle(gold,1).fillRect(x-28,barY+1,56*progress/goal,6);
    for(const step of [-14,0,14])f.fillStyle(ink,1).fillRect(x+step,barY+1,1.5,6);
  }
  if(hitboxes)f.lineStyle(1,light,1).strokeCircle(x,y,r);
}

export function engineFrame(cues:readonly BossCue[],now:number,reduced:boolean){
  if(reduced)return 0;
  let frame=0;
  for(const c of cues){
    if(!('until' in c)||now>=c.until)continue;
    if(c.kind==='district-engine-steam'){
      if(now>=c.at)return now-c.at<4?4:5;
      return c.at-now<=9?3:c.at-now<=23?2:1;
    }
    if(c.kind==='district-prop'&&c.flywheel)frame=c.flywheel.jammed?6:5;
    if(c.kind==='district-state'&&c.style==='armor')frame=now<c.at?1:5;
  }
  return frame;
}
