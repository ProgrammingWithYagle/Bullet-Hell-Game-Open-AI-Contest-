import type Phaser from 'phaser';
import type { BossCue } from '../shared/boss-director.ts';
import { chartSize, starPoint } from '../shared/astronomer-floor.ts';
import { isTransit, type SkyCue } from '../shared/unlit-astronomer.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics = Phaser.GameObjects.Graphics;
const ink=0x101726, tau=2*Math.PI;
const sky=(c:BossCue):c is SkyCue=>c.kind==='endless-sky';
const stroke=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const around=(p:Vec,a:number,r:number)=>({x:p.x+r*Math.cos(a),y:p.y+r*Math.sin(a)});

function chevron(g:Graphics,p:Vec,a:number,r:number) {
  for(const side of [-1,1])stroke(g,around(p,a+side*2.52,r),p);
}

function dial(g:Graphics,p:Vec,r:number,amount:number,color:number) {
  if(amount<=0)return;
  g.lineStyle(3.4,color,1).beginPath().arc(p.x,p.y,r,-Math.PI/2,-Math.PI/2+tau*Math.min(1,amount)).strokePath();
}

// The full circle is the collision disk. The four-point star stays inside it
// even on the smallest projection in a narrow passage.
function darkStar(h:Graphics,f:Graphics,p:Vec,r:number,lit:boolean,warning:number,color:number,contrast:boolean) {
  h.fillStyle(ink,lit?.92:.69).fillCircle(p.x,p.y,r);
  h.fillStyle(color,lit?.52:.13).fillCircle(p.x,p.y,r-1);
  f.lineStyle(4,ink,.94).strokeCircle(p.x,p.y,r).lineStyle(lit?2.8:1.6,color,1).strokeCircle(p.x,p.y,r);
  if(!lit)dial(f,p,r-3.5,warning,color);
  const reach=r*(lit?.76:.54);
  f.fillStyle(contrast?0xffffff:lit?0xfff1db:color,1);
  for(let i=0;i<4;i++) {
    const a=i*tau/4,tip=around(p,a,reach);
    const u=around(p,a-Math.PI/2,reach*.3),v=around(p,a+Math.PI/2,reach*.3);
    f.fillTriangle(u.x,u.y,v.x,v.y,tip.x,tip.y);
  }
}

function guide(f:Graphics,p:Vec,r:number,color:number,progress:number,angle:number) {
  f.lineStyle(5,ink,1).strokeCircle(p.x,p.y,r);
  f.lineStyle(2.4,color,1).strokeCircle(p.x,p.y,r);
  for(let i=0;i<4;i++){
    const a=Math.PI/2*i;
    stroke(f,around(p,a,r-4),around(p,a,r+3));
  }
  const tip=around(p,angle,r+8);
  f.lineStyle(5,ink,1);chevron(f,tip,angle,10);
  f.lineStyle(2.6,color,1);chevron(f,tip,angle,10);
  if(progress>0){
    f.lineStyle(5,ink,.9).strokeCircle(p.x,p.y,r-5);
    dial(f,p,r-5,progress,color);
  }
}

export function drawSkyCue(h:Graphics,f:Graphics,c:SkyCue,now:number,reduced:boolean,hitboxes:boolean,contrast:boolean) {
  if(now>=c.until)return;
  const safe=contrast?0xffffff:0x99efda,brass=contrast?0xffed50:0xf4d28c;
  if(c.style==='drift'){
    if(!reduced){h.lineStyle(1.5,brass,.38);stroke(h,c.from,c.to);h.strokeCircle(c.to.x,c.to.y,4);}
    return;
  }
  if(c.style==='aperture'){
    const [x,y]=[c.x,c.y],r=67;
    for(const side of [-1,1]){
      for(const [size,color] of [[6,ink],[3,safe]]){
        f.lineStyle(size,color,1);
        chevron(f,{x:x+side*r,y:y-5},side<0?0:Math.PI,17);
        if(c.count===2)chevron(f,{x:x+side*(r+13),y:y-5},side<0?0:Math.PI,17);
      }
    }
    f.lineStyle(3,safe,.96).lineBetween(x-10,y+47,x-3,y+54).lineBetween(x-3,y+54,x+10,y+41);
    const left=(c.until-now)/(c.until-c.at);
    f.lineStyle(6,ink,.95).lineBetween(x-43,y+62,x+43,y+62);
    f.lineStyle(3,safe,1).lineBetween(x-43*left,y+62,x+43*left,y+62);
    return;
  }
  const lit=now>=c.at,warning=(c.at-now)/(c.at-c.marked);
  const danger=contrast?0xffe944:lit?0xff9179:0xfbc999;
  if(!isTransit(c)){
    for(const d of c.disks)darkStar(h,f,d,d.radius,lit,warning,danger,contrast);
    for(let i=1;i<c.path.length;i++){
      const a=c.path[i-1],b=c.path[i],half={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      h.lineStyle(5,ink,.95);stroke(h,a,half);
      h.lineStyle(2,safe,1);stroke(h,a,half);
    }
    const before=c.path[c.path.length-2],exit=c.exit;
    for(const [weight,color] of [[5,ink],[2.3,safe]]){
      f.lineStyle(weight,color,1).strokeCircle(exit.x,exit.y,14);
      chevron(f,exit,Math.atan2(exit.y-before.y,exit.x-before.x),9);
    }
    return;
  }
  const chart=c.chart,t=Math.max(0,now-c.at),end=chart.duration-1;
  if(c.observed)return;
  // Draw exactly the unspent part of each orbit. In single file all three
  // objects share a track, so draw the guide last and keep its center clear.
  for(const band of [-1,1,0] as const){
    const p=starPoint(chart,band,t),color=band?danger:safe;
    h.lineStyle(band?1.7:2.8,color,band?.55:.84).beginPath().moveTo(p.x,p.y);
    for(let j=t+1;j<=end;j++){const q=starPoint(chart,band,j);h.lineTo(q.x,q.y);}
    h.strokePath();
    for(let j=end;j>t+12;j-=22){
      const q=starPoint(chart,band,j),from=starPoint(chart,band,j-1);
      const a=Math.atan2(q.y-from.y,q.x-from.x);
      chevron(h,q,a,band?7:9);
      if(c.style==='retrograde')chevron(h,around(q,a,-7),a,band?7:9);
    }
  }
  for(const band of [-1,1] as const)darkStar(h,f,starPoint(chart,band,t),chart.star,lit,warning,danger,contrast);
  const p=starPoint(chart,0,t),a=starPoint(chart,0,t-1);
  guide(f,p,chart.lens,safe,c.focus/chartSize.trace,Math.atan2(p.y-a.y,p.x-a.x));
  if(hitboxes)h.lineStyle(1,safe,.92).strokeCircle(p.x,p.y,chart.lens-chartSize.player);
}

export function skyFrame(cues:readonly BossCue[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const active=cues.filter(sky).filter(q=>now<q.until);
  const chart=active.find(q=>'marked' in q);
  const opening=active.find(q=>q.style==='aperture'&&now>=q.at);
  if(opening&&(!chart||chart.marked<=opening.at))return now-opening.at<9?6:7;
  if(!chart)return 0;
  if(now<chart.at)return now-chart.marked<9?1:chart.at-now>9?2:3;
  return now-chart.at<8?4:5;
}
