import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { regentRules, type RegentCue } from '../shared/drowned-regent.ts';
import { type Vec } from '../shared/protocol.ts';

type Pen=Phaser.GameObjects.Graphics;
const night=0x091323,foam=0x8aecd9,gold=0xffda78,ember=0xff745b,pearl=0xfff3ce;
const tau=2*Math.PI;
const polar=(p:Vec,a:number,r:number)=>({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});
const line=(g:Pen,p:Vec,q:Vec)=>g.lineBetween(p.x,p.y,q.x,q.y);
function dial(g:Pen,p:Vec,r:number,t:number,tone:number){
  if(t<=0)return;
  g.lineStyle(6,night,.96).strokeCircle(p.x,p.y,r);
  g.lineStyle(3.5,tone,1).beginPath().arc(p.x,p.y,r,-tau/4,-tau/4+tau*Math.min(t,.99999)).strokePath();
}
function crown(f:Pen,x:number,y:number,color:number,solid:boolean){
  const outline=()=>f.beginPath().moveTo(x-11,y-6).lineTo(x-6,y-1).lineTo(x,y-10)
    .lineTo(x+6,y-1).lineTo(x+11,y-6).lineTo(x+8,y+4).lineTo(x-8,y+4).lineTo(x-11,y-6);
  f.lineStyle(5,night,1);outline().strokePath();
  if(solid){f.fillStyle(color,1);outline().fillPath();}
  f.lineStyle(2,color,1);outline().strokePath();
  f.lineStyle(2.5,night,1).lineBetween(x-8,y+8,x+8,y+8);
  f.lineStyle(1.5,color,1).lineBetween(x-8,y+8,x+8,y+8);
}
export function regentCrown(f:Pen,boss:Vec,contrast:boolean){
  f.fillStyle(night,.94).fillCircle(boss.x,boss.y,16);
  crown(f,boss.x,boss.y,contrast?0xffffff:gold,true);
}
function arrow(f:Pen,tip:Vec,a:number,color:number,size=10){
  for(const dx of [-.64,.64]){
    const end=polar(tip,a+Math.PI+dx,size);
    line(f.lineStyle(5,night,.94),tip,end);
    line(f.lineStyle(2.5,color,1),tip,end);
  }
}
function cross(f:Pen,p:Vec,n:number,tone:number){
  for(const sign of [1,-1]){
    f.lineStyle(5,night,.94).lineBetween(p.x-n,p.y-n*sign,p.x+n,p.y+n*sign);
    f.lineStyle(2.5,tone,1).lineBetween(p.x-n,p.y-n*sign,p.x+n,p.y+n*sign);
  }
}
function tide(h:Pen,f:Pen,q:Extract<RegentCue,{kind:'district-regent-tide'}>,now:number,hitboxes:boolean,contrast:boolean){
  const {x,y,radius:r,eye}=q;
  const left=q.at-now,filled=left<=0,impact=filled&&left>-6;
  const glow=contrast?0xffffff:pearl,red=contrast?0xff5479:ember;
  const tone=impact?glow:filled?foam:red;
  const alpha=impact?.55:filled?.17:.23;
  // The channel stays transparent. Use the same two radii as the swept hit.
  if(eye)h.lineStyle(r-eye,tone,alpha).strokeCircle(x,y,(r+eye)/2);
  else h.fillStyle(tone,alpha).fillCircle(x,y,r);
  for(const d of eye?[eye,r]:[r]){
    h.lineStyle(6,night,.92).strokeCircle(x,y,d);
    h.lineStyle(contrast?3.6:2.6,tone,1).strokeCircle(x,y,d);
    if(hitboxes&&!filled)h.lineStyle(1,glow,1).strokeCircle(x,y,d+(d===r?9:-9));
  }
  if(filled&&!impact){
    if(now<q.floodUntil){
      const span=Math.min(25,r*.57);
      for(const k of [-1,0,1]){
        const dy=y+span*k*.48;
        h.lineStyle(2,foam,.88).beginPath().moveTo(x-span,dy).lineTo(x-span*.5,dy-2)
          .lineTo(x,dy).lineTo(x+span*.5,dy-2).lineTo(x+span,dy).strokePath();
      }
    }
    return;
  }
  if(!filled)dial(f,q,r+5,left/(q.at-q.warned),glow);
  if(eye){
    for(let n=0;n<8;n++)cross(f,polar(q,tau*n/8,(r+eye)/2),5,tone);
  }else{
    cross(f,q,Math.min(11,r*.45),tone);
    if(r>=40)for(let n=0;n<4;n++)cross(f,polar(q,tau*(n+.5)/4,r*.68),4,tone);
  }
  if(q.drains&&!filled){
    for(let n=0;n<4;n++)arrow(f,polar(q,n*tau/4,r+15),n*tau/4,glow);
  }
}

export function drawRegentCue(h:Pen,f:Pen,q:RegentCue,now:number,reduced:boolean,hitboxes:boolean,
    contrast:boolean,boss:Vec,target?:Vec,local=false){
  if(now>=q.until)return;
  const pale=contrast?0xffffff:pearl,blue=contrast?0x8affff:foam;
  if(q.kind==='district-regent-tide'){
    tide(h,f,q,now,hitboxes,contrast);
    return;
  }
  if(q.kind==='district-regent-glide'){
    if(reduced||now>=q.until)return;
    const a=Math.atan2(q.to.y-q.from.y,q.to.x-q.from.x);
    line(h.lineStyle(2,blue,.46),boss,q.to);
    arrow(h,q.to,a,blue,8);
    return;
  }
  if(q.kind==='district-regent-open'){
    dial(f,boss,63,(q.until-now)/(q.until-q.at),gold);
    for(const n of [0,1,2,3])arrow(f,polar(boss,n*tau/4,48),n*tau/4+Math.PI,pale,14);
    return;
  }
  if(now<q.arrive){
    const p=q.landing;
    h.fillStyle(night,.6).fillCircle(p.x,p.y,23);
    dial(f,p,28,(q.arrive-now)/(q.arrive-q.at),gold);
    crown(f,p.x,p.y,gold,true);
    for(const a of [0,Math.PI])arrow(f,polar(p,a,39),a+Math.PI,gold,9);
  }
  if(now>=q.lock)return;
  const radius=regentRules.reflectionRadius;
  for(const [i,m] of q.mirrors.entries()){
    const match=q.aligned===i,tone=match?gold:blue;
    h.fillStyle(tone,match?.36:.16).fillCircle(m.x,m.y,radius);
    f.lineStyle(6,night,.94).strokeCircle(m.x,m.y,radius);
    f.lineStyle(contrast?3.6:2.6,tone,1).strokeCircle(m.x,m.y,radius);
    if(hitboxes)f.lineStyle(1,pale,1).strokeCircle(m.x,m.y,radius-9);
    if(match){
      const y=m.y-46;
      f.fillStyle(night,.96).fillCircle(m.x,y,13);
      f.lineStyle(3.5,tone,1).beginPath().moveTo(m.x-7,y).lineTo(m.x-1,y+6).lineTo(m.x+8,y-7).strokePath();
    }else{
      f.fillStyle(night,.93).fillCircle(m.x,m.y,16);
      crown(f,m.x,m.y,tone,false);
    }
  }
  if(target){
    const tone=q.aligned<0?blue:gold;
    dial(f,target,22,(q.lock-now)/(q.lock-q.at),tone);
    for(const sign of [-1,1]){
      const a=sign>0?0:Math.PI;
      arrow(f,polar(target,a,25),a+Math.PI,tone,local?12:8);
    }
  }
}

export function regentFrame(cues:readonly BossCue[],now:number,reduced:boolean){
  if(reduced)return 0;
  let frame=0;
  for(const q of cues){
    if(!('until' in q)||now>=q.until)continue;
    if(q.kind==='district-regent-tide'){
      if(now<q.at)return q.at-now<=10?3:q.at-now<=25?2:1;
      if(now-q.at<6)return 4;
      if(now-q.at<14)frame=5;
    }
    if(q.kind==='district-regent-court'){
      if(now<q.arrive)return q.arrive-now<=10?3:q.arrive-now<=24?2:1;
      if(now-q.arrive<6)return 4;
      if(now<q.lock)frame=5;
    }
    if(q.kind==='district-regent-open')frame=6;
  }
  return frame;
}
