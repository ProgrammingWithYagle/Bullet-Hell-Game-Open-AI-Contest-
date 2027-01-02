import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import type { DistrictArea } from '../shared/district-director.ts';
import { ledgerRules, type LedgerCue } from '../shared/ledger-leech.ts';
import { HZ, type Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const ink=0x231925, paper=0xffefd0, tau=Math.PI*2;
const warning=Math.ceil(ledgerRules.warning*HZ);

export function sealAnchor(c:DistrictArea,cues:readonly BossCue[]):Vec{
  const partner=cues.find((q):q is DistrictArea=>q.kind==='district-area'&&q.style==='seal'&&!q.disabled&&q.id!==c.id);
  const y=c.y-65;
  if(!partner||Math.abs(c.y-partner.y)>46)return {x:c.x,y};
  const dx=c.x-partner.x,side=Math.sign(dx)||(c.index?1:-1);
  return {x:c.x+side*Math.max(0,(46-Math.abs(dx))/2),y};
}
function clock(g:Graphics,p:Vec,r:number,remaining:number,color:number){
  if(remaining<=0)return;
  g.lineStyle(3.1,color,1).beginPath().arc(p.x,p.y,r,-tau/4,-tau/4+tau*Math.min(.9999,remaining)).strokePath();
}

function shield(g:Graphics,{x,y}:Vec,r:number){
  g.beginPath().moveTo(x,y-r).lineTo(x+r*.86,y-r*.72).lineTo(x+r*.7,y+r*.46)
    .lineTo(x,y+r).lineTo(x-r*.7,y+r*.46).lineTo(x-r*.86,y-r*.72).lineTo(x,y-r).strokePath();
  g.lineBetween(x-r*.38,y-r*.06,x-r*.05,y+r*.28).lineBetween(x-r*.05,y+r*.28,x+r*.45,y-r*.36);
}
function turn(g:Graphics,{x,y}:Vec,r:number){
  g.beginPath().moveTo(x-r*.64,y+r*.62).lineTo(x+r*.24,y+r*.62)
    .arc(x+r*.24,y,r*.62,Math.PI/2,-Math.PI/2,true).lineTo(x-r*.83,y-r*.62).strokePath();
  for(const side of [-1,1])g.lineBetween(x-r*.83,y-r*.62,x-r*.26,y-r*(.62+side*.5));
}

export function drawLedgerCue(h:Graphics,f:Graphics,c:DistrictArea|LedgerCue,now:number,hitboxes:boolean,
  contrast:boolean,boss:Vec,first=true,anchor?:Vec){
  if(now>=c.until||c.kind==='district-ledger-walk')return;
  const white=contrast?0xffffff:paper,green=contrast?0x68ffdf:0xaae9d5,gold=contrast?0xffea56:0xffce73;
  const danger=contrast?0xff717c:0xfa806a,live=now>=c.at;
  if(c.kind==='district-area'){
    if(c.disabled)return;
    if(c.style==='seal'){
      const label=anchor??{x:c.x,y:c.y-65};
      const tone=live?danger:white;
      h.fillStyle(ink,.98).fillCircle(label.x,label.y,22);
      h.fillStyle(paper,.96).fillCircle(label.x,label.y,16);
      f.lineStyle(5,ink,1).lineBetween(label.x,label.y+21,c.x,c.y-24);
      f.lineStyle(2.5,tone,1).lineBetween(label.x,label.y+21,c.x,c.y-24);
      clock(f,label,19,live?(c.until-now)/(c.until-c.at):(c.at-now)/warning,tone);
      return;
    }
    const {x,y,radius:r}=c,accent=c.index?gold:green;
    h.fillStyle(ink,contrast?.92:.79).fillCircle(x,y,r);
    h.fillStyle(accent,live?.22:.09).fillCircle(x,y,r);
    f.lineStyle(5,ink,.95).strokeCircle(x,y,r);
    f.lineStyle(2.3,accent,1).strokeCircle(x,y,r);
    clock(f,c,r-4.5,live?(c.until-now)/(c.until-c.at):(c.at-now)/warning,white);
    f.lineStyle(r<24?1.7:3,accent,1);
    (c.index?turn:shield)(f,c,Math.min(21,(r-5)*.64));
    if(hitboxes)h.lineStyle(1,white,.85).strokeCircle(x,y,r-9);
    return;
  }
  if(c.kind==='district-ledger-open'){
    if(!first||!live)return;
    const color=c.gold?gold:green,center={x:boss.x,y:boss.y+6};
    const angle=tau*(c.until-now)/(c.until-c.at);
    for(const g of [h,f]){
      g.lineStyle(g===h?7:3,g===h?ink:color,1).beginPath().arc(center.x,center.y,61,-tau/4,-tau/4+angle).strokePath();
      for(const d of [-1,1]){
        const tip=center.x+d*51;
        for(const s of [-1,1])g.lineBetween(tip,center.y,tip+d*10,center.y+s*9);
      }
    }
    return;
  }
  const {x,y,radius:r}=c;
  // Every red impression is stationary. Pips show print order and the extra
  // inner circle identifies the copy even with music, colour and motion off.
  const edge=live?white:danger;
  h.fillStyle(ink,contrast?.95:.77).fillCircle(x,y,r);
  h.fillStyle(danger,live?.6:.18).fillCircle(x,y,r);
  f.lineStyle(5,ink,1).strokeCircle(x,y,r).lineStyle(2.4,edge,1).strokeCircle(x,y,r);
  if(c.style==='copy')f.lineStyle(1.7,white,1).strokeCircle(x,y,r*.66);
  if(!live)clock(f,c,r-4,(c.at-now)/(c.at-c.warned),white);
  const reach=Math.min(14,r*.31);
  for(const s of [-1,1]){
    f.lineStyle(6,ink,1).lineBetween(x-reach,y-reach*s,x+reach,y+reach*s);
    f.lineStyle(3,edge,1).lineBetween(x-reach,y-reach*s,x+reach,y+reach*s);
  }
  for(let i=0;i<c.order;i++){
    const gap=Math.min(6,r*.21);
    f.fillStyle(white,1).fillCircle(x+(i-(c.order-1)/2)*gap,y+r*.53,gap*.33);
  }
  if(hitboxes)h.lineStyle(1,danger,.9).strokeCircle(x,y,r+9);
}

export function ledgerFrame(cues:readonly BossCue[],now:number,reduced:boolean){
  if(reduced)return 0;
  let lead=Infinity,pressed=Infinity,open=false,moving=false;
  for(const c of cues){
    if(!('until' in c)||now>=c.until)continue;
    if(c.kind==='district-ledger-open')open=true;
    if(c.kind==='district-ledger-walk')moving=true;
    if(c.kind==='district-ledger-print'||(c.kind==='district-area'&&c.style==='seal')){
      if(now<c.at)lead=Math.min(lead,c.at-now);
      else pressed=Math.min(pressed,now-c.at);
    }
  }
  if(pressed<7)return pressed<3?4:5;
  if(lead<=8)return 3;
  if(lead<=32)return 2;
  if(open)return 6;
  return moving||Number.isFinite(lead)?1:0;
}
