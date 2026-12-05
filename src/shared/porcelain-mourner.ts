import type { SignatureContext } from './boss-director.ts';
import type { DistrictProp } from './district-director.ts';
import { clearCaliperFloor } from './anatomist-floor.ts';
import { earthPosition,movingEarthContact } from './gravedigger-floor.ts';
import { distance } from './geometry.ts';
import { maskFloor,maskRayContact,porcelainPlan,porcelainWalk,type MaskRay,type MaskTrack } from './porcelain-floor.ts';
import { HZ,type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-porcelain-walk';from:Vec;to:Vec;reply:boolean};
type Arrangement=Life&{kind:'district-porcelain-set';bornAt:number;cover:number;shadow:Vec;exit:Vec;reply:boolean;
  spreadAt:number;earnedBy?:string;method?:'cover'|'break'};
type Route=Life&MaskTrack&{kind:'district-porcelain-route';piece:number};
type Volley=Life&Vec&{kind:'district-porcelain-volley';rays:MaskRay[];speed:number};
type Crack=Life&Vec&{kind:'district-porcelain-crack';piece:number;rays:MaskRay[];speed:number;broken:boolean};
type Witness={method:'cover';piece:number;shot:number}|{method:'break';piece:number};
type Opening=Life&Vec&Witness&{kind:'district-porcelain-open';set:number;player:string;multiplier:number};
export type PorcelainCue=Walk|Arrangement|Route|Volley|Crack|Opening;
export type PorcelainSound='porcelain-set'|'porcelain-burst'|'porcelain-cover'|'porcelain-crack'|'porcelain-open';
export const maskRules={warning:1.58,replyWarning:1.43,fanAt:.90,crackAt:2.56,crackWarning:1.5,
  health:65,fanDamage:12,splitDamage:13,fanSpeed:236,advancedFanSpeed:264,splitSpeed:174,advancedSplitSpeed:202,
  coveredOpening:3.1,brokenOpening:2.2,multiplier:1.43,advancedMultiplier:1.55} as const;
const ticks=(s:number)=>Math.ceil(s*HZ);
const xy=({x,y}:Vec)=>({x,y});
const eligible=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class PorcelainMourner {
  private walk:Walk|undefined;
  private score:Arrangement|undefined;
  private opening:Opening|undefined;
  private maskBodies:DistrictProp[]=[];
  private tracks:Route[]=[];
  private fan:Volley|undefined;
  private cracks:Crack[]=[];
  private readonly coverShots=new Map<number,MaskRay>();
  private coverSoundAt=-1;
  private now=0;
  private openingId=0;
  private selected:string|undefined;
  private count=0;
  private phase=0;
  private advanced=false;
  private scoutUntil=0;
  private retryAt=0;
  private replyAt=0;
  private following=false;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean){
    this.walk=this.score=this.opening=this.fan=undefined;
    this.maskBodies=[];this.tracks=[];this.cracks=[];this.coverShots.clear();
    this.selected=undefined;this.coverSoundAt=-1;
    this.scoutUntil=this.retryAt=this.replyAt=this.nextSignatureAt=this.releaseAt=0;
    if(encounter)this.count=0;
  }
  busy(){return Boolean(this.walk||this.score||this.opening||this.retryAt||this.replyAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  weakPoints(){return this.maskBodies.filter(piece=>piece.at<=this.now&&piece.health>0);}
  cues():(DistrictProp|PorcelainCue)[]{
    const rows:(DistrictProp|PorcelainCue)[]=[...this.maskBodies,...this.tracks,...this.cracks];
    if(this.walk)rows.push(this.walk);
    if(this.score)rows.push(this.score);
    if(this.fan)rows.push(this.fan);
    if(this.opening)rows.push(this.opening);
    return structuredClone(rows);
  }
  coverContact(from:Vec,to:Vec,pad:number,now:number){
    let first:{piece:number;time:number}|undefined;
    for(const p of this.maskBodies){
      if(p.health<=0||now<p.at)continue;
      const time=movingEarthContact(from,to,{x:p.oldX,y:p.oldY},p,p,pad);
      if(time!==null&&(!first||time<first.time))first={piece:p.id,time};
    }
    return first;
  }
  block(id:number,piece:number,now:number,boss:Vec,actors:SignatureContext['targets']){
    const ray=this.coverShots.get(id),score=this.score,fan=this.fan;
    this.coverShots.delete(id);
    if(score&&fan&&ray&&piece===score.cover&&!score.earnedBy&&now<score.spreadAt){
      const player=actors.find(p=>eligible(p)&&distance(p,score.shadow)<=maskFloor.shadowRadius&&maskRayContact(p,p,fan,ray,9));
      if(player)this.open(now,boss,player.id,{method:'cover',piece,shot:id});
    }
    if(now<=this.coverSoundAt+3&&this.coverSoundAt>=0)return false;
    this.coverSoundAt=now;
    return true;
  }
  hit(id:number,amount:number,now:number,boss:Vec,actor?:string){
    const piece=this.maskBodies.find(row=>row.id===id);
    if(!piece||piece.health<=0||now<piece.at)return 0;
    const damage=Math.min(Math.max(0,amount),piece.health);
    piece.health-=damage;
    if(piece.health>0)return damage;
    const warning=this.cracks.find(row=>row.piece===id);
    if(warning)warning.broken=true;
    if(this.score&&now<this.score.spreadAt&&actor)
      this.open(now,boss,actor,{method:'break',piece:id});
    return damage;
  }
  private open(now:number,boss:Vec,player:string,witness:Witness){
    const score=this.score;
    if(!score||score.earnedBy)return;
    score.earnedBy=player;
    score.method=witness.method;
    const until=now+ticks(witness.method==='cover'?maskRules.coveredOpening:maskRules.brokenOpening);
    this.opening={kind:'district-porcelain-open',id:this.openingId,...xy(boss),at:now,until,set:score.id,player,...witness,
      multiplier:this.advanced?maskRules.advancedMultiplier:maskRules.multiplier};
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.33));
  }
  cast(c:SignatureContext,target:Vec){
    if(this.busy())return;
    this.count++;
    this.selected='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.scoutUntil=c.tick+ticks(12);
    this.nextSignatureAt=c.tick+ticks(8.5);
    this.begin(c,false);
  }
  private target(c:SignatureContext){
    const players=c.targets.filter(eligible);
    return players.find(p=>p.id===this.selected)??players[(this.count-1)%players.length];
  }
  private begin(c:SignatureContext,reply:boolean){
    const target=this.target(c);
    if(!target)return;
    this.following=reply;
    const to=porcelainWalk(c,target,this.count+Number(reply));
    if(!to){this.place(c,target,reply);return;}
    const from=xy(c.boss),speed=(this.advanced?154:130)*Math.min(1.17,c.movementSpeedScale??1);
    this.walk={kind:'district-porcelain-walk',id:c.id(),from,to,at:c.tick,until:c.tick+ticks(distance(from,to)/speed),reply};
  }
  private place(c:SignatureContext,target:Vec,reply:boolean){
    const plan=porcelainPlan(c,target,this.count+Number(reply));
    if(!plan){
      if(c.tick<this.scoutUntil)this.retryAt=c.tick+ticks(.22);
      else this.nextSignatureAt=c.tick+ticks(1.15);
      return;
    }
    const {tracks,cover,shadow,exit,source,fan,splits}=plan;
    const bornAt=c.tick,at=bornAt+ticks(reply?maskRules.replyWarning:maskRules.warning),spreadAt=at+ticks(maskRules.crackAt);
    const splitAt=spreadAt+ticks(maskRules.crackWarning),fanAt=at+ticks(maskRules.fanAt);
    const fanSpeed=this.advanced?maskRules.advancedFanSpeed:maskRules.fanSpeed;
    const splitSpeed=this.advanced?maskRules.advancedSplitSpeed:maskRules.splitSpeed;
    this.maskBodies=tracks.map(({from,width,height},index)=>({kind:'district-prop',role:'fragment',id:c.id(),...from,
      oldX:from.x,oldY:from.y,at,until:splitAt+(this.advanced?index*7:0),health:maskRules.health,maxHealth:maskRules.health,
      radius:0,width,height,angle:0,speed:maskFloor.moveSpeed,index}));
    this.tracks=tracks.map((track,index)=>({kind:'district-porcelain-route',id:c.id(),piece:this.maskBodies[index].id,
      ...track,at,until:at+ticks(distance(track.from,track.to)/maskFloor.moveSpeed)}));
    this.cracks=splits.map((rays,index)=>{
      const piece=this.maskBodies[index];
      return {kind:'district-porcelain-crack',id:c.id(),...tracks[index].to,piece:piece.id,at:piece.until-ticks(maskRules.crackWarning),
        until:piece.until,rays,speed:splitSpeed,broken:false};
    });
    const until=Math.max(...this.cracks.map(row=>row.until))+1;
    this.score={kind:'district-porcelain-set',id:c.id(),bornAt,at,until,spreadAt,cover:this.maskBodies[cover].id,shadow,exit,reply};
    this.openingId=c.id();
    this.fan={kind:'district-porcelain-volley',id:c.id(),...source,rays:fan,speed:fanSpeed,at:fanAt,
      until:fanAt+ticks(Math.max(...fan.map(ray=>ray.range))/fanSpeed)+1};
    this.releaseAt=at;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.52));
    c.cueSound?.('porcelain-set');
  }
  private emit(c:SignatureContext,at:Vec,rays:MaskRay[],speed:number,damage:number,record:boolean){
    for(const ray of rays){
      if(!clearCaliperFloor(c,at,ray.to,ray.radius))continue;
      const id=c.emitHostile?.(at,ray.angle,speed,damage*c.damageScale,ray.radius,ray.range);
      if(record&&id!==undefined)this.coverShots.set(id,ray);
    }
  }
  step(c:SignatureContext){
    if(c.paused)return;
    const now=c.tick,walk=this.walk,score=this.score,fan=this.fan;
    this.now=now;
    if(walk){
      const t=Math.min(1,(now-walk.at+1)/(walk.until-walk.at)),next=earthPosition(walk.from,walk.to,t);
      const safe=clearCaliperFloor(c,c.boss,next,c.radius);
      if(safe)Object.assign(c.boss,next);
      if(safe&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.target(c);
      if(target)this.place(c,target,walk.reply);
      return;
    }
    if(score){
      for(const [index,piece] of this.maskBodies.entries()){
        const trail=this.tracks[index];
        piece.oldX=piece.x;piece.oldY=piece.y;
        if(piece.health>0&&now>=trail.at&&now<trail.until){
          const point=earthPosition(trail.from,trail.to,(now-trail.at+1)/(trail.until-trail.at));
          Object.assign(piece,point);
        }
        const crack=this.cracks[index];
        if(piece.health>0&&now===crack.at)c.cueSound?.('porcelain-crack');
        if(piece.health>0&&now===crack.until){
          piece.health=0;
          c.cueSound?.('porcelain-burst');
          this.emit(c,crack,crack.rays,crack.speed,maskRules.splitDamage,false);
        }
      }
      if(fan&&now===fan.at){
        c.cueSound?.('porcelain-burst');
        this.emit(c,fan,fan.rays,fan.speed,maskRules.fanDamage,true);
      }
      if(now>=score.until){
        this.score=this.fan=undefined;
        this.maskBodies=[];this.tracks=[];this.cracks=[];this.coverShots.clear();
        if(!score.earnedBy&&!score.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))
          this.replyAt=now+ticks(.59);
      }
    }
    if(this.opening){
      if(now===this.opening.at+1)c.cueSound?.('porcelain-open');
      if(now>=this.opening.until)this.opening=undefined;
    }
    if(this.replyAt&&now>=this.replyAt){this.replyAt=0;this.scoutUntil=now+ticks(8);this.begin(c,true);}
    if(this.retryAt&&now>=this.retryAt){this.retryAt=0;this.begin(c,this.following);}
  }
}
