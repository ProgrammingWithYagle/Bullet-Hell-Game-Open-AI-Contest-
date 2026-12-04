import type Phaser from 'phaser';
import { canalPoint } from '../shared/canal-floor.ts';
import type { CanalCue } from '../shared/canal-diver.ts';
import type { DistrictProp } from '../shared/district-director.ts';

type Graphics=Phaser.GameObjects.Graphics;
const water=0x82b6bc,ripple=0xa3d6d7,warning=0xf0d2a0,surge=0xe3a18a,open=0xb8e8cb;

export function drawCanalCue(g:Graphics,front:Graphics,cue:CanalCue|DistrictProp,now:number,reduced:boolean) {
  if(now>=cue.until||cue.kind==='district-canal-wade') return;
  if(cue.kind==='district-canal-dive') {
    const progress=Math.max(0,Math.min(1,(now-cue.at+1)/(cue.until-cue.at)));
    const [first,...points]=cue.points;
    g.lineStyle(3,water,.85).beginPath().moveTo(first.x,first.y);
    for(const point of points) g.lineTo(point.x,point.y);
    g.strokePath();
    if(now<cue.at) return;
    const wake=canalPoint(cue.points,cue.length*progress);
    g.lineStyle(3,ripple,.88).strokeEllipse(wake.x,wake.y,56,27).lineStyle(2,water,.62).strokeEllipse(wake.x,wake.y,71,39);
    return;
  }
  const {x,y}=cue;
  if(cue.kind==='district-prop') {
    if(cue.role!=='float'||cue.health<=0||now<cue.at) return;
    front.fillStyle(0x172e32,.93).fillCircle(x,y,cue.radius);
    front.lineStyle(2.6,warning,.98).strokeCircle(x,y,cue.radius).lineBetween(x-8,y-1,x+8,y-1)
      .lineBetween(x,y-7,x,y+6);
    front.lineStyle(3,open,.98).beginPath().arc(x,y,cue.radius+5,-Math.PI/2,
      -Math.PI/2+Math.PI*2*cue.health/cue.maxHealth).strokePath();
    return;
  }
  if(cue.kind==='district-canal-open') {
    g.lineStyle(cue.broken?3.1:2.2,cue.broken?open:water,.91).strokeCircle(x,y,73);
    if(cue.broken) front.lineStyle(3,open,.98).lineBetween(x-12,y-92,x,y-80).lineBetween(x,y-80,x+12,y-92);
    return;
  }
  if(now<cue.bornAt) return;
  if(cue.kind==='district-canal-pool') {
    if(cue.actual) return;
    g.fillStyle(water,.07).fillCircle(x,y,cue.radius);
    g.lineStyle(2,water,.67).strokeCircle(x,y,cue.radius);
    if(!reduced) g.lineStyle(2,water,.32).strokeCircle(x,y,8+((now-cue.bornAt)%20)*.43);
    return;
  }
  const ink=cue.broken?open:now>=cue.at?surge:warning;
  const alpha = cue.broken ? .035 : now >= cue.at ? .37 : .13;
  g.fillStyle(ink,alpha).fillCircle(x,y,cue.radius).lineStyle(cue.broken?2.2:3.2,ink,.96).strokeCircle(x,y,cue.radius);
  if(cue.broken) {
    g.lineStyle(3,open,.98).lineBetween(x-11,y,x-3,y+8).lineBetween(x-3,y+8,x+13,y-9);
    return;
  }
  if(now<cue.at) {
    const fill = reduced ? .48 : Math.min(.91,(now-cue.bornAt)/Math.max(1,cue.at-cue.bornAt));
    g.lineStyle(2.2,ink,.79).strokeCircle(x,y,Math.max(15,cue.radius*fill));
    for(const step of cue.exits) g.lineStyle(2,open,.86).strokeCircle(step.x,step.y,13);
  }
}

export function canalFrame(cues:readonly {kind:string}[],now:number,reduced:boolean) {
  if(reduced) return 0;
  const active=cues.filter((cue):cue is CanalCue=>cue.kind.startsWith('district-canal-')).filter(cue=>now<cue.until);
  const wade=active.find(cue=>cue.kind==='district-canal-wade');
  if(wade) return [0,1,2,1][Math.floor(Math.max(0,now-wade.at)/6)%4];
  const dive=active.find(cue=>cue.kind==='district-canal-dive');
  if(dive) return now<dive.at-8?3:4;
  const surface=active.find(cue=>cue.kind==='district-canal-surface'&&now>=cue.at);
  if(surface?.kind==='district-canal-surface') return surface.broken?6:5;
  return active.some(cue=>cue.kind==='district-canal-open')?6:0;
}
