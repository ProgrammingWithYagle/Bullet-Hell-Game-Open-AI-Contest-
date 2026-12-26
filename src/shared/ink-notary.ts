import type { SignatureContext } from './boss-director.ts';
import { clearInkFloor, inkFloor, inkPlan, inkStrokeContact, notaryWalk, throughInkMouth, type InkPlan, type InkStroke } from './ink-floor.ts';
import { distance, segmentCircle } from './geometry.ts';
import { HZ, type Vec } from './protocol.ts';

type Life={id:number;at:number;until:number};
type Walk=Life&{kind:'district-ink-walk';from:Vec;to:Vec;reply:boolean};
type Diagram=Life&{
  kind:'district-ink-diagram';center:Vec;bornAt:number;drawAt:number;mark:Vec;blot:InkPlan['blot'];
  mouth:InkPlan['mouth'];strokes:InkStroke[];reply:boolean;setAt:number;blotAt:number;
};
type Signature=Life&Vec&{kind:'district-ink-signature';diagram:number;mark:Vec;player:string;progress:number;carrying:boolean};
type Opening=Life&Vec&{kind:'district-ink-open';diagram:number;player:string;multiplier:number};
export type InkCue=Walk|Diagram|Signature|Opening;
export type InkSound='notary-draw'|'notary-set'|'notary-carry'|'notary-blot'|'notary-open';
export const inkRules={
  warning:.95,replyWarning:.78,draw:1.6,active:2.95,hold:.52,blotLag:1.24,opening:2.9,
  multiplier:1.38,advancedMultiplier:1.52,strokeDamage:16,advancedStrokeDamage:19,blotDamage:20,advancedBlotDamage:24,
} as const;
const ticks=(seconds:number)=>Math.ceil(HZ*seconds);
const coords=({x,y}:Vec)=>({x,y});
const living=(p:SignatureContext['targets'][number])=>!p.id.startsWith('retinue:')&&!p.id.startsWith('decoy:')&&
  (!('connected' in p)||p.connected===true);

export class InkNotary {
  private walk:Walk|undefined;
  private diagram:Diagram|undefined;
  private signature:Signature|undefined;
  private opening:Opening|undefined;
  private strokesHit=new Set<string>();
  private blotsHit=new Set<string>();
  private writtenFor:string|undefined;
  private earned:string|undefined;
  private phase=0;
  private advanced=false;
  private count=0;
  private replyAt=0;
  nextSignatureAt=0;
  releaseAt=0;

  reset(encounter:boolean) {
    this.walk=this.diagram=this.signature=this.opening=undefined;
    this.strokesHit.clear();
    this.blotsHit.clear();
    this.writtenFor=this.earned=undefined;
    this.replyAt=this.releaseAt=this.nextSignatureAt=0;
    if(encounter)this.count=0;
  }

  busy(){return Boolean(this.walk||this.diagram||this.opening||this.replyAt);}
  multiplier(now:number){return this.opening&&now<this.opening.until?this.opening.multiplier:1;}
  cues():InkCue[]{
    const rows=[this.walk,this.diagram,this.signature,this.opening];
    return structuredClone(rows.filter((cue):cue is InkCue=>cue!==undefined));
  }

  cast(c:SignatureContext,target:Vec) {
    if(this.busy())return;
    this.count++;
    this.writtenFor='id' in target&&typeof target.id==='string'?target.id:undefined;
    this.phase=c.phase;
    this.advanced=c.brutal;
    this.nextSignatureAt=c.tick+ticks(7.15);
    this.begin(c,false);
  }

  private choose(c:SignatureContext) {
    const pilots=c.targets.filter(living);
    return pilots.find(p=>p.id===this.writtenFor)??pilots[(this.count-1)%pilots.length];
  }

  private begin(c:SignatureContext,reply:boolean) {
    const target=this.choose(c);
    if(!target)return;
    const goal=notaryWalk(c,target,this.count+Number(reply));
    if(!goal){this.draw(c,target,reply);return;}
    const from=coords(c.boss), speed=(this.advanced?145:123)*Math.min(c.movementSpeedScale??1,1.17);
    this.walk={kind:'district-ink-walk',id:c.id(),from,to:goal,at:c.tick,until:c.tick+ticks(distance(from,goal)/speed),reply};
  }

  private draw(c:SignatureContext,target:Vec,reply:boolean) {
    const plan=inkPlan(c,target,this.count,reply);
    if(!plan){this.nextSignatureAt=c.tick+ticks(1.15);return;}
    const bornAt=c.tick,drawAt=bornAt+ticks(reply?inkRules.replyWarning:inkRules.warning);
    const setAt=drawAt+ticks(inkRules.draw),until=setAt+ticks(inkRules.active);
    const blotAt=setAt+ticks(inkRules.blotLag);
    this.diagram={kind:'district-ink-diagram',id:c.id(),...plan,at:setAt,until,bornAt,drawAt,setAt,blotAt,reply};
    this.signature=undefined;
    this.earned=undefined;
    this.strokesHit.clear();
    this.blotsHit.clear();
    this.releaseAt=setAt;
    this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.33));
    c.cueSound?.('notary-draw');
  }

  private register(c:SignatureContext,diagram:Diagram) {
    if(this.earned)return;
    const now=c.tick,inside=c.targets.filter(p=>living(p)&&distance(p,diagram.mark)<=inkFloor.holdRadius);
    if(!this.signature&&now<diagram.blotAt&&inside.length) {
      const player=inside.find(p=>p.id===this.writtenFor)??inside[0];
      this.signature={kind:'district-ink-signature',id:c.id(),diagram:diagram.id,mark:diagram.mark,player:player.id,
        ...coords(player),at:now,until:diagram.until,progress:0,carrying:false};
    }
    const stamp=this.signature;
    if(!stamp)return;
    const player=c.targets.find(p=>p.id===stamp.player&&living(p));
    if(!player||this.strokesHit.has(stamp.player)||this.blotsHit.has(stamp.player)){
      this.signature=undefined;
      return;
    }
    Object.assign(stamp,coords(player));
    if(!stamp.carrying) {
      if(now>=diagram.blotAt||distance(player,diagram.mark)>inkFloor.holdRadius){this.signature=undefined;return;}
      stamp.progress++;
      if(stamp.progress>=ticks(inkRules.hold)){
        stamp.carrying=true;
        c.cueSound?.('notary-carry');
      }
      return;
    }
    const previous={x:player.oldX,y:player.oldY};
    if(throughInkMouth(c,previous,player,diagram.center,diagram.mouth)){
      this.earned=player.id;
      this.signature=undefined;
    } else if(distance(player,diagram.center)>=diagram.mouth.outerRadius) this.signature=undefined;
  }

  private inkHits(c:SignatureContext,diagram:Diagram) {
    const now=c.tick;
    for(const p of c.targets){
      const from={x:p.oldX,y:p.oldY};
      if(!this.strokesHit.has(p.id)&&diagram.strokes.some(stroke=>clearInkFloor(c,stroke.from,stroke.to,stroke.width/2)&&inkStrokeContact(from,p,stroke))){
        this.strokesHit.add(p.id);
        c.damage(p.id,(this.advanced?inkRules.advancedStrokeDamage:inkRules.strokeDamage)*c.damageScale,'direct');
      }
      if(now>=diagram.blotAt&&!this.blotsHit.has(p.id)&&clearInkFloor(c,diagram.blot,diagram.blot,diagram.blot.radius)&&
        segmentCircle(from,p,diagram.blot,diagram.blot.radius+inkFloor.body)!==null){
        this.blotsHit.add(p.id);
        c.damage(p.id,(this.advanced?inkRules.advancedBlotDamage:inkRules.blotDamage)*c.damageScale,'direct');
      }
    }
  }

  step(c:SignatureContext) {
    if(c.paused)return;
    const now=c.tick, walk=this.walk, diagram=this.diagram;
    if(walk) {
      const t=Math.max(0,Math.min(1,(now-walk.at+1)/(walk.until-walk.at)));
      const next={x:walk.from.x+(walk.to.x-walk.from.x)*t,y:walk.from.y+(walk.to.y-walk.from.y)*t};
      const legal=clearInkFloor(c,c.boss,next,c.radius);
      if(legal)Object.assign(c.boss,next);
      if(legal&&now+1<walk.until)return;
      this.walk=undefined;
      const target=this.choose(c);
      if(target)this.draw(c,target,walk.reply);
      return;
    }
    if(diagram&&now>=diagram.until){
      const carrier=c.targets.find(p=>p.id===this.earned&&living(p));
      this.diagram=this.signature=undefined;
      if(carrier&&distance(carrier,diagram.center)>=diagram.mouth.outerRadius){
        const until=now+ticks(inkRules.opening);
        this.opening={kind:'district-ink-open',id:c.id(),...coords(c.boss),at:now,until,diagram:diagram.id,player:carrier.id,
          multiplier:this.advanced?inkRules.advancedMultiplier:inkRules.multiplier};
        this.nextSignatureAt=Math.max(this.nextSignatureAt,until+ticks(.36));
        c.cueSound?.('notary-open');
      }else if(!diagram.reply&&(c.variant==='crazed'&&this.phase>=1||c.brutal&&this.phase>=3))this.replyAt=now+ticks(.51);
    }else if(diagram&&now>=diagram.setAt){
      if(now===diagram.setAt)c.cueSound?.('notary-set');
      if(now===diagram.blotAt)c.cueSound?.('notary-blot');
      this.inkHits(c,diagram);
      this.register(c,diagram);
    }
    if(this.opening&&now>=this.opening.until)this.opening=undefined;
    if(this.replyAt&&now>=this.replyAt){this.replyAt=0;this.begin(c,true);}
  }
}
