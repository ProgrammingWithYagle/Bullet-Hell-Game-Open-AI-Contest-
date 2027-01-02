import type Phaser from 'phaser';
import type { HiveCue } from '../shared/spore-beekeeper.ts';
import type { Vec } from '../shared/protocol.ts';

type Graphics=Phaser.GameObjects.Graphics;
const spores=[0xe5bf80,0xdd9c90,0xffd3a2],safe=0xb3debc,dormant=0xadb3a8;
const line=(g:Graphics,a:Vec,b:Vec)=>g.lineBetween(a.x,a.y,b.x,b.y);
const polar=(p:Vec,a:number,d:number)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
const heading=(a:Vec,b:Vec)=>Math.atan2(b.y-a.y,b.x-a.x);

function arrow(g:Graphics,target:Vec,angle:number) {
  for(const turn of [-.53,.53])line(g,target,polar(target,angle+Math.PI+turn,13));
}

export function drawHiveCue(h:Graphics,f:Graphics,cue:HiveCue,now:number) {
  if(cue.kind==='district-hive-walk'||now>=cue.until)return;
  if(cue.kind==='district-hive-open'){
    h.lineStyle(3,safe,.95).strokeCircle(cue.x,cue.y,70);
    f.lineStyle(3,safe,.95);
    arrow(f,{x:cue.x,y:cue.y-78},Math.PI/2);
    return;
  }
  if(cue.kind==='district-hive-score'){
    const {from,to}=cue.fallback,angle=heading(from,to);
    h.lineStyle(2.3,safe,.96).strokeCircle(from.x,from.y,5);
    for(const side of [-1,1]){
      const a=angle+side*Math.PI/2;
      const edge=polar(from,a,12);
      line(h,edge,polar(to,a,12));
    }
    arrow(h,to,angle);
    return;
  }
  const tone=spores[cue.lane]??spores[0];
  if(cue.kind==='district-hive-dispatch'){
    if(now<cue.arrives){
      h.lineStyle(2,tone,.55);
      line(h,cue.from,cue.post);
      h.strokeCircle(cue.post.x,cue.post.y,19);
    }
    return;
  }
  if(cue.vacant){
    if(now<cue.at)h.lineStyle(1.4,dormant,.46).strokeCircle(cue.x,cue.y,21);
    return;
  }
  if(now>=cue.at)return;
  const strong=cue.at-now<=23;
  h.lineStyle(strong?2.4:1.4,tone,strong?.93:.43);
  for(const ray of cue.rays){
    line(h,cue,ray.to);
    if(strong)arrow(h,ray.to,ray.angle);
  }
  f.lineStyle(strong?3:1.7,tone,strong?.94:.66).strokeCircle(cue.x,cue.y,23);
}

export function hiveFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced)return 0;
  const rows=cues.filter((cue):cue is HiveCue=>cue.kind.startsWith('district-hive-'));
  if(rows.some(cue=>cue.kind==='district-hive-open'&&now<cue.until))return 6;
  const walk=rows.find(cue=>cue.kind==='district-hive-walk'&&now<cue.until);
  if(walk)return [0,1,2,1][Math.floor(Math.max(0,now-walk.at)/6)%4];
  const hive=rows.find(cue=>cue.kind==='district-hive-score');
  if(!hive)return 0;
  if(now<hive.bornAt+22)return 3;
  if(now<hive.at)return 4;
  return rows.some(cue=>cue.kind==='district-hive-volley'&&!cue.vacant&&Math.abs(cue.at-now)<9)?5:0;
}
