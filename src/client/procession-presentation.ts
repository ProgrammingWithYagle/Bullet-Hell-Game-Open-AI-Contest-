import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { processionRules, type ProcessionCue } from '../shared/crown-procession.ts';
import type { Carpet } from '../shared/procession-floor.ts';
import { HZ, type Vec } from '../shared/protocol.ts';
import type { RaidProp } from '../shared/raid-director.ts';

type Graphics = Phaser.GameObjects.Graphics;
type Walk = Extract<ProcessionCue,{kind:'raid-state'}>;
type Order = Extract<ProcessionCue,{kind:'raid-carpet'}>;
const gold=0xf9d783, red=0xff886c, mint=0x99f5ce, ink=0x101922;
const half=Math.PI/2;
const lowering = (w:Walk,now:number) => now>=w.restAt || now<w.stoppedUntil;

export function processionSignals(cues:readonly BossCue[],now:number) {
  const walk=cues.find((c):c is Walk=>c.kind==='raid-state' && c.style==='procession' && now<c.until);
  const order=cues.find((c):c is Order=>c.kind==='raid-carpet' && !c.cancelled && now>=c.warnAt && now<c.until);
  return {walk,order};
}

function decreePose(order:Order,now:number) {
  const left=order.at-now;
  return left>34 ? 1 : left>12 ? 2 : left>0 ? 3 : left>-3 ? 4 : 5;
}

export function processionFrame(cues:readonly BossCue[],now:number,reduced:boolean) {
  if (reduced) return 0;
  const {walk,order}=processionSignals(cues,now);
  if (order && order.style==='last-word') return decreePose(order,now);
  if (walk && lowering(walk,now)) return 6;
  if (order) return decreePose(order,now);
  return walk && now>=walk.at ? Math.floor(now/9)%2 : 0;
}

export function attendantFrame(p:RaidProp,walk:Walk|undefined,order:Order|undefined,now:number,reduced:boolean) {
  if (p.health<=0) return 7;
  if (walk && now>=walk.restAt) return 7;
  if (reduced) return 0;
  if (order && order.bearer===p.id) return decreePose(order,now);
  if (walk && lowering(walk,now)) return 6;
  return Math.hypot(p.x-p.oldX,p.y-p.oldY)>.15 ? Math.floor(now/7+p.index/2)%2 : 0;
}

function diamond(g:Graphics,{x,y}:Vec,r:number) {
  g.lineBetween(x-r,y,x,y-r).lineBetween(x,y-r,x+r,y)
    .lineBetween(x+r,y,x,y+r).lineBetween(x,y+r,x-r,y);
}

function clock(g:Graphics,{x,y}:Vec,r:number,t:number,color:number) {
  const start=-half;
  g.lineStyle(5,ink,.92).strokeCircle(x,y,r);
  g.lineStyle(3,color,1).beginPath().arc(x,y,r,start,start+Math.PI*2*Math.max(0,Math.min(1,t))).strokePath();
}

export function drawShoulder(g:Graphics,p:RaidProp,walk:Walk|undefined,order:Order|undefined,
                             now:number,contrast:boolean) {
  if (!walk || now>=walk.restAt) return;
  if (p.health<=0) {
    // A broken shaft over the kneeling pose distinguishes a fallen bearer from the rest.
    for(const [width,tint] of [[7,ink],[3,contrast?0xffffff:red]])
      g.lineStyle(width,tint,1).lineBetween(p.x-16,p.y+9,p.x-3,p.y+5).lineBetween(p.x+3,p.y+12,p.x+16,p.y+8);
    return;
  }
  const mark=contrast?0xffff00:gold;
  if (walk.first===p.id) {
    // The first shoulder keeps a double notch for the return, even between orders.
    for (const x of [p.x+16,p.x+24])
      g.lineStyle(6,ink,1).lineBetween(x-2,p.y-47,x+2,p.y-56)
        .lineStyle(3,mark,1).lineBetween(x-2,p.y-47,x+2,p.y-56);
  }
  if (!order || order.bearer!==p.id || now>=order.at) return;
  diamond(g.lineStyle(7,ink,.95),p,p.radius+15);
  diamond(g.lineStyle(3.5,mark,1),p,p.radius+15);
  clock(g,p,p.radius+3,(order.at-now)/(order.at-order.warnAt),contrast?0xffffff:mark);
}

export function drawMarch(h:Graphics,f:Graphics,walk:Walk,boss:Vec,now:number,contrast:boolean) {
  const lowered=lowering(walk,now), dx=walk.endX-boss.x, dy=walk.endY-boss.y;
  const range=(walk.restAt-Math.max(now,walk.at))*processionRules.routeSpeedPxPerSecond/HZ;
  const fraction=Math.min(1,Math.max(0,range)/Math.max(.001,Math.hypot(dx,dy)));
  const end={x:boss.x+dx*fraction,y:boss.y+dy*fraction};
  if (!lowered && now<walk.restAt && Math.hypot(boss.x-end.x,boss.y-end.y)>34) {
    const c=contrast?0xffffff:0xc5c8a0;
    const dx=end.x-boss.x,dy=end.y-boss.y;
    const n=Math.max(1,Math.floor(Math.hypot(dx,dy)/25));
    for (let i=1;i<n;i++) h.fillStyle(c,.77).fillCircle(boss.x+dx*i/n,boss.y+dy*i/n,2.4);
    h.lineStyle(2,c,.9).strokeRect(end.x-10,end.y-10,20,20);
  }
  if (!lowered) return;
  const joined=walk.stoppedUntil>=walk.restAt;
  const rest=now>=walk.restAt || joined, until=rest?walk.until:walk.stoppedUntil;
  const start=joined || !rest ? walk.stoppedUntil-processionRules.openingSeconds*HZ : walk.restAt;
  const color=contrast?0xffffff:mint;
  clock(h,boss,65,(until-now)/(until-start),color);
  for(const dx of [-9,9]) {
    const x=boss.x+dx,y=boss.y+50;
    for(const [size,tint] of [[7,ink],[3,color]])
      f.lineStyle(size,tint,1).lineBetween(x-7,y,x,y+8).lineBetween(x,y+8,x+7,y);
  }
}

function outline(g:Graphics,c:Carpet) {
  const {x1,y1,x2,y2}=c, r=c.width/2, a=Math.atan2(y2-y1,x2-x1);
  const dx=-Math.sin(a)*r,dy=Math.cos(a)*r;
  g.lineBetween(x1+dx,y1+dy,x2+dx,y2+dy).lineBetween(x1-dx,y1-dy,x2-dx,y2-dy)
    .beginPath().arc(x1,y1,r,a+half,a+3*half).strokePath()
    .beginPath().arc(x2,y2,r,a-half,a+half).strokePath();
}

export function drawCarpets(h:Graphics,f:Graphics,order:Order,now:number,contrast:boolean,hitboxes:boolean) {
  if (order.cancelled || now<order.warnAt || now>=order.until) return;
  const active=now>=order.at, last=order.style==='last-word';
  const edge=contrast?0xffffff:active?red:last?0xe8afff:gold;
  for (const {carpets,exit} of order.prints) {
    for (const c of carpets) {
      const {x1,y1,x2,y2,width}=c, alpha=active?.43:.14;
      h.lineStyle(width,edge,alpha).lineBetween(x1,y1,x2,y2)
        .fillStyle(edge,alpha).fillCircle(x1,y1,width/2).fillCircle(x2,y2,width/2);
      outline(h.lineStyle(5,ink,.86),c);
      outline(h.lineStyle(active?3.5:2.4,edge,1),c);
      if (hitboxes) outline(h.lineStyle(1,edge,.67),{...c,width:width+18});
      const d=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/(d||1),uy=(y2-y1)/(d||1);
      for (let step=20;step<d;step+=48) {
        const x=x1+ux*step,y=y1+uy*step,r=Math.min(9,width*.35);
        h.lineStyle(2,edge,.95).lineBetween(x-uy*r,y+ux*r,x+uy*r,y-ux*r);
        if (order.style==='reply') h.lineBetween(x-uy*r-ux*5,y+ux*r-uy*5,x+uy*r-ux*5,y-ux*r-uy*5);
      }
    }
    // A ring with a tick marks a tested escape. It is never an interaction prompt.
    const {x,y}=exit, safe=contrast?0x00ffff:mint;
    f.lineStyle(5,ink,1).strokeCircle(x,y,11).lineStyle(2,safe,1).strokeCircle(x,y,11);
    for(const [width,tint] of [[5,ink],[2.5,safe]])
      f.lineStyle(width,tint,1).lineBetween(x-5,y,x-1,y+4).lineBetween(x-1,y+4,x+6,y-5);
  }
}
