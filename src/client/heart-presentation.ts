import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { HZ, type Vec } from '../shared/protocol.ts';
import { heartRules, type HeartCue } from '../shared/quarantine-heart.ts';
import type { RaidLane, RaidPad } from '../shared/raid-director.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Return = Extract<HeartCue,{style:'recoil'}>;
const red=0xff9278, brass=0xf5ce84, mint=0x98efd0, ink=0x112227;
const tau=2*Math.PI;
const unit=(x:number)=>Math.min(1,Math.max(0,x));

export function heartFrame(cues:readonly BossCue[],now:number,reduced:boolean) {
  if (reduced) return 0;
  const active=cues.filter(c=>'until' in c && now<c.until);
  if (active.some(c=>c.kind==='raid-heart' && c.style==='opening' && now>=c.at)) return 6;
  const wind=active.find(c=>
    (c.kind==='raid-lane' && c.style==='hose' && !c.disabled && now>=(c.warnAt??0)) ||
    (c.kind==='raid-heart' && 'warnAt' in c && now>=c.warnAt));
  if (wind && 'at' in wind) {
    if (now<wind.at) return wind.at-now>24?1:wind.at-now>9?2:3;
    return now<wind.at+6?4:5;
  }
  return active.some(c=>c.kind==='raid-heart' && c.style==='drift') ? Math.floor(now/9)%2 : 0;
}

function arrow(g:Graphics,p:Vec,angle:number,size:number) {
  const x=Math.cos(angle)*size,y=Math.sin(angle)*size;
  g.lineBetween(p.x-y*.7-x,p.y+x*.7-y,p.x,p.y).lineBetween(p.x,p.y,p.x+y*.7-x,p.y-x*.7-y);
}

// The same notch count pairs a wheel and its outlet even without color.
function notches(g:Graphics,p:Vec,index:number,color:number,ux=1,uy=0) {
  for(let i=0;i<=index;i++) {
    const offset=(i-index/2)*6, x=p.x+ux*offset, y=p.y+uy*offset;
    g.fillStyle(ink,.96).fillCircle(x,y,3.6).fillStyle(color,1).fillCircle(x,y,2.1);
  }
}

function progress(g:Graphics,p:Vec,r:number,amount:number,color:number) {
  if(amount<=0)return;
  g.lineStyle(3.2,color,1).beginPath().arc(p.x,p.y,r,-Math.PI/2,-Math.PI/2+tau*unit(amount)).strokePath();
}

export function drawHeartWheel(h:Graphics,f:Graphics,c:RaidPad,contrast:boolean) {
  const color=contrast?0xffffff:mint;
  if(c.disabled) {
    f.lineStyle(3,color,.85).lineBetween(c.x-9,c.y,c.x-3,c.y+7).lineBetween(c.x-3,c.y+7,c.x+10,c.y-8);
    return;
  }
  const {x,y,radius:r}=c;
  h.fillStyle(ink,.64).fillCircle(x,y,r).lineStyle(2,color,.93).strokeCircle(x,y,r);
  for(const dx of [-1,1]) f.lineStyle(3,color,.9)
    .lineBetween(x+dx*(r-4),y-6,x+dx*(r-4),y+6);
  if (c.progress) {
    f.lineStyle(5,ink,.94).strokeCircle(x,y,r-2);
    progress(f,c,r-2,c.progress/(HZ*heartRules.valveHoldSeconds),contrast?0xffff00:brass);
  }
  // Keep the count readable even while the hold ring fills.
  notches(f,{x,y:y-r+4},c.index,color);
}

export function drawPumpLine(
  h:Graphics,f:Graphics,c:RaidLane|Return,cues:readonly BossCue[],
  now:number,contrast:boolean,hitboxes:boolean,
) {
  const active=now>=c.at, reversed='disabled' in c && c.disabled;
  const back=c.style==='recoil', color=contrast?0xffffff:reversed?mint:active?red:back?0xebb2fb:brass;
  const {x1,y1,x2,y2,width}=c,dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
  const a=Math.atan2(dy,dx),at=(t:number)=>({x:x1+dx*t,y:y1+dy*t});
  if (reversed) {
    h.lineStyle(2,color,.48).lineBetween(x1,y1,x2,y2);
    if (len>42) arrow(h,at(.56),a+Math.PI,8);
    return;
  }
  const alpha=active?.38:.12;
  h.lineStyle(width,color,alpha).lineBetween(x1,y1,x2,y2)
    .fillStyle(color,alpha).fillCircle(x1,y1,width/2).fillCircle(x2,y2,width/2);
  h.lineStyle(active?3:1.6,color,.94);
  for(const side of [-1,1]) {
    const x=-Math.sin(a)*side*width/2,y=Math.cos(a)*side*width/2;
    h.lineBetween(x1+x,y1+y,x2+x,y2+y);
  }
  h.beginPath().arc(x2,y2,width/2,a-Math.PI/2,a+Math.PI/2).strokePath();
  if(back)h.beginPath().arc(x1,y1,width/2,a+Math.PI/2,a+Math.PI*1.5).strokePath();
  if (len>40) {
    for(let d=32;d<len-6;d+=66) {
      arrow(h,at(d/len),a,8);
      if(back)arrow(h,at((d-9)/len),a,6);
    }
  }
  // A wall may leave only a rounded outlet tip. Put the row across the
  // pipe there, clear of the central timer. Dots always mean a real wheel.
  if(c.style==='hose' && now>=(c.warnAt??0) && now<c.until && cues.some(q=>
    q.kind==='raid-pad' && q.style==='valve' && q.index===c.index &&
    !q.disabled && q.at<=now && now<q.until && (c.warnAt===undefined || q.at===c.warnAt))) {
    const along=Math.min(57,Math.max(18,len*.87)), cross=len<33;
    const point={x:x1+Math.cos(a)*along,y:y1+Math.sin(a)*along};
    notches(f,point,c.index,color,cross?-Math.sin(a):1,cross?Math.cos(a):0);
  }
  if(!active && (back || c.index===0)) progress(h,at(0),width/2-2,
    (now-(c.warnAt??0))/(c.at-(c.warnAt??0)),color);
  if(hitboxes)h.lineStyle(1,0xffffff,1).strokeCircle(x1,y1,width/2).strokeCircle(x2,y2,width/2);
}

export function drawHeart(h:Graphics,f:Graphics,c:HeartCue,now:number,reduced:boolean,contrast:boolean,hitboxes:boolean) {
  const safe=contrast?0xffffff:mint;
  if (c.style==='drift') {
    if (!reduced) h.lineStyle(1,safe,.31).lineBetween(c.from.x,c.from.y,c.to.x,c.to.y).strokeCircle(c.to.x,c.to.y,5);
    return;
  }
  if(c.style==='opening') {
    const {x,y,radius}=c,r=radius+8;
    for(const side of [-1,1]) {
      const x0=x+side*r;
      f.lineStyle(3,safe,.97).lineBetween(x0,y-12,x0,y+12)
        .lineBetween(x0,y-12,x0-side*7,y-18).lineBetween(x0,y+12,x0-side*7,y+18);
    }
    const top=y-r, fill=unit((c.until-now)/(c.until-c.at));
    f.fillStyle(ink,.92).fillRect(x-36,top-3,72,7).fillStyle(safe,1).fillRect(x-34*fill,top-1,68*fill,3);
    notches(f,{x,y:top-8},Math.min(1,c.turns-1),safe);
    return;
  }
  if(c.style==='recoil')return drawPumpLine(h,f,c,[],now,contrast,hitboxes);
  const {x,y,radius:r}=c,active=now>=c.at, danger=contrast?0xffff00:active?red:brass;
  h.fillStyle(danger,active?.39:.085).fillCircle(x,y,r).lineStyle(active?4:1.7,danger,.97).strokeCircle(x,y,r);
  if(!active)progress(f,c,r,(now-c.warnAt)/(c.at-c.warnAt),danger);
  if(active)f.lineStyle(3,danger,.97).lineBetween(x-7,y-7,x+7,y+7).lineBetween(x-7,y+7,x+7,y-7);
  if(c.style==='rupture') {
    const a=Math.atan2(c.exit.y-y,c.exit.x-x);
    h.lineStyle(3,safe,.96).lineBetween(x,y,c.exit.x,c.exit.y).strokeCircle(c.exit.x,c.exit.y,10);
    arrow(h,c.exit,a,9);
  } else if (!active) {
    for(let i=0;i<4;i++) {
      const a=Math.PI/4+i*tau/4;
      f.lineStyle(2,danger,1);
      arrow(f,{x:x+Math.cos(a)*(r-7),y:y+Math.sin(a)*(r-7)},a+Math.PI,6);
    }
  }
}
