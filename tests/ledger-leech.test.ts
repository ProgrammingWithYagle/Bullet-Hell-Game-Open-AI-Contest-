import assert from 'node:assert/strict';
import test from 'node:test';
import { bellSoundSpecs } from '../src/client/bell-sound.ts';
import { signatureHelp } from '../src/client/extension-ui.ts';
import { drawLedgerCue, ledgerFrame, sealAnchor } from '../src/client/ledger-presentation.ts';
import { ledgerGuide, ledgerHint } from '../src/client/ledger-text.ts';
import { clearCaliperFloor } from '../src/shared/anatomist-floor.ts';
import { runtimeArena } from '../src/shared/arena-layouts.ts';
import type { SignatureContext } from '../src/shared/boss-director.ts';
import { Game, data } from '../src/shared/game.ts';
import { distance, segmentCircle, type Rect } from '../src/shared/geometry.ts';
import { ledgerCircles, ledgerRow } from '../src/shared/ledger-floor.ts';
import { LedgerLeech, ledgerRules, type LedgerPrint } from '../src/shared/ledger-leech.ts';
import { districtMovement, freshTerrain, type DistrictArea } from '../src/shared/district-director.ts';
import { HZ, idleInput, type BossVariant, type Vec } from '../src/shared/protocol.ts';
import { viewOf } from '../src/shared/view.ts';

const bossId = 'ledger-leech' as const;
const ticks = (value: number) => Math.ceil(value * HZ);
type Actor = SignatureContext['targets'][number] & { connected?: boolean; status?: string };
const point = ({ x,y }: Vec): Vec => ({x,y});
const actor = (id: string, { x,y }: Vec, connected = true): Actor =>
  ({ id, x, y, oldX:x, oldY:y, connected, status:'active' });
function move(player: Actor, p: Vec) { Object.assign(player, point(p), {oldX:p.x,oldY:p.y}); }
function fixture(variant: BossVariant = 'normal', phase = 0, obstacles: Rect[] = []) {
  const book = new LedgerLeech(), first = actor('one',{x:815,y:610});
  let serial=1;
  const damage: { id:string; amount:number; tick:number }[] = [], sounds: { id:string; tick:number }[] = [];
  const c: SignatureContext = { bossId, tick:0, boss:{x:770,y:334}, radius:58, targets:[first],
    bounds:{ x:0,y:0,width:1600,height:1000 }, obstacles, phase, variant, brutal:variant !== 'normal', damageScale:1,
    id:() => serial++, damage:(id,amount) => damage.push({id,amount,tick:c.tick}),
    cueSound:id => sounds.push({id,tick:c.tick}), spawnRat:() => {} };
  const payments:{id?:string;amount:number}[]=[];
  c.hurtBoss=(amount,id)=>payments.push({id,amount});
  const cues=()=>book.cues();
  const until=(n:number)=>{while(c.tick<n){c.tick++;book.step(c);}};
  const areas=(style:DistrictArea['style'])=>cues().filter((q):q is DistrictArea=>q.kind==='district-area'&&q.style===style);
  const seals=()=>areas('seal'),pads=()=>areas('cleanse');
  const prints=(style:LedgerPrint['style'])=>cues().filter((q):q is LedgerPrint=>q.kind==='district-ledger-print'&&q.style===style);
  const open=()=>cues().filter(q=>q.kind==='district-ledger-open');
  const cast=()=>book.cast(c);
  return {c,book,first,cues,seals,pads,prints,open,until,cast,damage,sounds,payments};
}

test('Only active human seats take seals. Rotate through the roster without a decoy or follower taking a turn',()=>{
  const f=fixture();
  f.c.targets.push(actor('decoy:b',f.first),actor('retinue:7',f.first),actor('absent',f.first,false),
    actor('two',f.first),actor('three',f.first),actor('four',f.first));
  f.cast();
  assert.deepEqual(f.seals().map(s=>s.targetId),['one','two']);
  const before=f.cues();
  f.cast();
  assert.deepEqual(f.cues(),before);
  const walk=before.find(q=>q.kind==='district-ledger-walk');
  assert(walk);
  walk.to.x=-1;
  assert.notDeepEqual(f.cues(),before);
  f.until(330);
  f.cast();
  assert.deepEqual(f.seals().map(s=>s.targetId).sort(),['four','three']);
  f.book.reset(true);
  assert.deepEqual(f.cues(),[]);
  f.cast();
  assert.deepEqual(f.seals().map(s=>s.targetId),['one','two']);
});

test('The seal has a 42 tick preview, a four second bounded slow and no charge at expiration',()=>{
  const f=fixture();f.cast();
  const [s]=f.seals(),state=freshTerrain();
  assert.deepEqual([s.at,s.until,f.pads().length],[42,162,2]);
  const speed=(t:number,p:Vec)=>districtMovement(f.cues(),p,f.first.id,t,state,{x:1,y:0},false).multiplier;
  assert.equal(speed(41,f.first),1);
  assert.equal(speed(42,f.first),.8);
  assert.equal(speed(161,f.first),.8);
  assert.equal(speed(162,f.first),1);
  f.until(42);
  const [red]=f.prints('seal');
  assert.equal(red.at,42+ticks(ledgerRules.stampLead));
  move(f.first,{x:710,y:800});
  f.until(162);
  assert.deepEqual([f.pads().length,f.seals().length,f.payments.length,f.damage.length,f.open().length],[0,0,0,0,0]);
});

test('A pending seal never pays early. Standing on the shield at activation spends it exactly once',()=>{
  const f=fixture();f.cast();const [shield,gold]=f.pads(),[seal]=f.seals();
  move(f.first,shield);f.until(seal.at-1);
  assert(!f.open().length&&f.seals().length===1);
  f.until(seal.at);
  assert(!f.pads().length&&!f.seals().length&&!f.prints('seal').length);
  const [opening]=f.open();
  assert(opening&&!opening.gold&&opening.owner===f.first.id&&opening.seal===seal.id);
  move(f.first,gold);f.until(seal.until);
  assert.equal(f.book.multiplier(opening.at),1.45);
  assert.equal(f.book.multiplier(opening.until-1),1.45);
  assert.equal(f.book.multiplier(opening.until),1);
  assert.equal(opening.until-opening.at,ticks(4.5));
  assert(!f.damage.length&&!f.payments.length);
  assert.equal(f.sounds.filter(s=>s.id==='ledger-shield').length,1);
});

test('The whole body must reach the entry disk. A shield cancels its own pending print',()=>{
  const f=fixture();f.cast();f.until(42);
  const [shield]=f.pads(),[mark]=f.prints('seal');
  move(f.first,{x:shield.x+shield.radius-8.99,y:shield.y});
  f.until(43);
  assert.equal(f.seals().length,1);
  move(f.first,{x:shield.x+shield.radius-9.1,y:shield.y});
  f.until(44);
  assert.equal(f.open().length,1);
  assert.equal(f.prints('seal').length,0);
  move(f.first,mark);f.until(mark.at+1);
  assert(!f.damage.length);
});

test('Two co-signers hit back once each. The second cannot move the first deadline or multiply the bonus',()=>{
  const f=fixture(),other=actor('two',{x:712,y:636});
  f.c.targets.push(other);f.cast();f.until(42);
  const gold=f.pads()[1];
  move(f.first,gold);f.until(43);
  const [mark]=f.prints('gold');
  assert.deepEqual([mark.x,mark.y,mark.radius,mark.at],[gold.x,gold.y,gold.radius,43+ticks(1.65)]);
  assert.deepEqual(f.prints('seal').map(p=>p.owner),['two']);
  move(other,gold);f.until(55);
  assert.deepEqual(f.prints('gold'),[mark]);
  assert.deepEqual(f.payments,[{id:'one',amount:145},{id:'two',amount:145}]);
  assert.equal(f.book.multiplier(55),1.75);
  move(f.first,{x:700,y:180});f.until(mark.until);
  assert.deepEqual(f.damage,[{id:'two',amount:19,tick:mark.at}]);
  assert.equal(f.payments.length,2);
});

test('Crossing a footprint only hurts on its release tick, including a swept contact between two clear endpoints',()=>{
  const f=fixture();f.cast();f.until(42);
  const [mark]=f.prints('seal'),x=mark.x-mark.radius-30;
  move(f.first,{x,y:mark.y});f.until(mark.at-1);
  f.first.x=mark.x+mark.radius+30;
  f.until(mark.until);
  assert.deepEqual(f.damage,[{id:'one',amount:19,tick:mark.at}]);
  assert(!f.prints('seal').length);
});

test('A stacked pair of red stamps cannot double-hit the same body on one tick',()=>{
  const f=fixture();f.c.targets.push(actor('two',f.first));f.cast();f.until(42);
  assert.equal(f.prints('seal').length,2);
  f.until(f.prints('seal')[0].until);
  assert.deepEqual(f.damage.map(hit=>hit.id).sort(),['one','two']);
});

test('An absent signer cannot claim either circle. Crossing lava postpones the seal for a real approach',()=>{
  const f=fixture();f.c.hazardCircles=[{...point(f.first),radius:27}];
  f.cast();assert.equal(f.seals().length,0);
  assert(!f.book.busy());
  f.until(f.book.nextSignatureAt);move(f.first,{x:640,y:498});f.cast();
  const [s]=f.seals();assert(s);
  move(f.first,f.pads()[1]);f.first.connected=false;
  f.until(s.at);
  assert(!f.pads().length&&!f.open().length&&!f.payments.length&&!f.prints('seal').length);
});

test('Dry floor and a direct approach for both circles in the narrow Crown Crypt passage and every issued arena',()=>{
  for(const arena of data.arenas)for(const difficulty of ['baby','normal','hellish'] as const){
    const a=runtimeArena(arena.id,difficulty),floor={...a,hazardCircles:a.lavaPits};
    const starts:Vec[]=[a.playerSpawn];
    if(arena.id==='crown-crypt'&&difficulty!=='hellish')starts.push({x:211,y:240},{x:210.7,y:303.75});
    for(const p of starts){
      const pads=ledgerCircles(floor,[p],a.bossSpawn,1);
      assert(pads&&pads.length===2);
      assert(distance(pads[0],pads[1])>pads[0].radius+pads[1].radius+20);
      for(const pad of pads){
        assert(clearCaliperFloor(floor,pad,pad,pad.radius));
        assert(clearCaliperFloor(floor,p,pad,data.rules.playerRadius-.01));
        assert(distance(p,pad)>pad.radius+28&&distance(p,pad)<=194);
      }
      const row=ledgerRow(floor,p,1.25,5);
      assert(row.length>=3&&distance(p,row[0])<row[0].radius+9);
      for(const m of row)assert(clearCaliperFloor(floor,m,m,m.radius));
    }
  }
});

test('The four pages read forward, backward, in from the edges and out from the middle, with a fixed first warning',()=>{
  for(const [phase,order] of [[0,1,2],[4,3,2,1,0],[0,4,1,3,2],[2,1,3,0,4]].entries()){
    const f=fixture(phase===3?'brutal':'normal',phase);
    f.cast();f.c.phase=phase===0?2:0;f.until(162);
    const line=f.prints('line');
    assert.equal(line.length,order.length);
    const origin=line[order.indexOf(0)],second=line[order.indexOf(1)],stride=distance(origin,second);
    assert(distance(origin,f.first)<origin.radius+9&&stride>2*origin.radius);
    for(const [i,stamp] of line.entries()){
      assert(Math.abs(distance(origin,stamp)-stride*order[i])<1e-5);
      assert.equal(stamp.at,162+ticks(1.36)+i*ticks(.28));
      assert.equal(stamp.order,i+1);
    }
    move(f.first,{x:1040,y:640});f.until(line[0].at-1);
    assert.deepEqual(f.prints('line'),line);
  }
});

test('Brutal gives the first print a fresh, non-overlapping warning. Crazed aims a new three-print row',()=>{
  for(const form of ['brutal','crazed'] as const){
    const f=fixture(form);f.cast();f.until(162);
    const line=f.prints('line');
    assert(!f.prints('copy').length);
    move(f.first,{x:430,y:286});
    f.until(form==='brutal'?line[0].at+ticks(.3):line.at(-1)!.at+ticks(.26));
    const echoes=f.prints('copy');
    assert.equal(echoes.length,form==='brutal'?1:3);
    assert.equal(echoes[0].warned,f.c.tick);
    assert.equal(echoes[0].at-f.c.tick,ticks(1.36));
    if(form==='brutal')assert.deepEqual(point(echoes[0]),point(line[0]));
    else assert(distance(f.first,echoes[0])<echoes[0].radius+9);
    assert(!f.prints('line').some(p=>!distance(p,echoes[0])));
    f.until(echoes.at(-1)!.until);
    assert(!f.book.busy());
  }
});

test('Stagger clears all pending strikes while a new encounter also clears the earned damage clock',()=>{
  const f=fixture('crazed');f.cast();
  move(f.first,f.pads()[1]);f.until(42);
  const [gold]=f.prints('gold');assert(gold);
  f.book.reset(false);
  assert.equal(f.book.multiplier(f.c.tick),1.75);
  f.until(gold.until);
  assert(!f.damage.length&&!f.book.busy());
  f.book.reset(true);
  assert.equal(f.book.multiplier(f.c.tick),1);
  assert(!f.cues().length);
});

test('Signed and unsigned players see different instructions from the same public cues in all fifteen locales',()=>{
  const f=fixture('crazed');f.cast();
  const [seal]=f.seals(),start=f.cues(),outsider=actor('observer',f.first);
  move(f.first,f.pads()[1]);f.until(seal.at);
  const [gold]=f.prints('gold'),[bonus]=f.open();
  f.until(162);
  const [line]=f.prints('line');
  f.until(f.prints('line').at(-1)!.at+ticks(.26));
  const [copy]=f.prints('copy');
  assert.equal(data.locales.length,15);
  const game=new Game({openingBossId:bossId,maxPlayers:1});
  game.addPlayer('one','Scribe','soldier');game.start();
  const view=viewOf(game,'one');view.bossCues=start;
  for(const {id} of data.locales){
    const prompts:string[]=[ledgerGuide(id),ledgerHint(id,0,start,f.first),ledgerHint(id,0,start,outsider),
      ledgerHint(id,seal.at,[gold],f.first),ledgerHint(id,seal.at,[bonus],f.first),
      ledgerHint(id,line.warned,[line],f.first),ledgerHint(id,copy.warned,[copy],f.first)];
    assert.equal(new Set(prompts).size,7,id);
    assert.equal(signatureHelp(view,id,'one'),prompts[1]);
    assert.equal(ledgerHint(id,gold.at,[gold,bonus],f.first),prompts[4]);
    if(id!=='en')assert.notEqual(ledgerGuide(id),ledgerGuide('en'));
  }
  assert.equal(ledgerGuide('__proto__'),ledgerGuide('en'));
});

test('Seven living atlas poses preserve frame seven for defeat and all six cues have unique pitches',()=>{
  const f=fixture();f.cast();
  const [s]=f.seals();move(f.first,f.pads()[0]);f.until(s.at);
  const [bonus]=f.open();
  assert.deepEqual([ledgerFrame([],0,false),...[0,12,s.at-4,s.at,s.at+5].map(t=>ledgerFrame([s],t,false)),
    ledgerFrame([bonus],s.at,false)],[0,1,2,3,4,5,6]);
  for(const time of [0,12,38,42,47,70])assert.equal(ledgerFrame([s,bonus],time,true),0);
  const sounds=Object.entries(bellSoundSpecs).filter(([id])=>id.startsWith('ledger-'));
  assert.equal(sounds.length,6);
  for(const [,spec] of sounds)assert.equal(Object.values(bellSoundSpecs).filter(a=>a.frequency===spec.frequency).length,1);
});

test('Each entry uses a distinct shape, the red circle has the announced footprint and order dots work in high contrast',()=>{
  const f=fixture();f.cast();
  const [shield,gold]=f.pads();
  f.until(162);
  const line=f.prints('line');
  function render(c:Parameters<typeof drawLedgerCue>[2],now:number,contrast:boolean){
    const records:unknown[][]=[];
    const pen:object=new Proxy({}, {get:(_,key)=>(...args:unknown[])=>{records.push([key,...args]);return pen;}});
    const g=pen as Parameters<typeof drawLedgerCue>[0];
    drawLedgerCue(g,g,c,now,true,contrast,f.c.boss);
    return records;
  }
  for(const contrast of [false,true]){
    const a=render(shield,12,contrast),b=render(gold,12,contrast);
    assert.equal(b.filter(call=>call[0]==='arc').length,a.filter(call=>call[0]==='arc').length+1);
    for(const q of line){
      const records=render(q,q.warned,contrast);
      assert(records.some(([id,x,y,r])=>id==='strokeCircle'&&x===q.x&&y===q.y&&r===q.radius));
      assert.equal(records.filter(([id,,,r])=>id==='fillCircle'&&Number(r)<5).length,q.order);
      assert.deepEqual(render(q,q.until,contrast),[]);
    }
  }
});

test('Real movement opens the chosen shared window for one ordinary shot from a stationary teammate',()=>{
  function run(index:number){
    const g=new Game({mode:'raid',difficulty:'normal',arenaSelection:'fixed',openingArenaId:'gatehouse',maxPlayers:2,
      freePlay:{openingBossId:bossId,variant:'normal'},seed:111});
    const p=g.addPlayer('one','Scribe','soldier'),q=g.addPlayer('two','Reader','soldier');
    assert(g.start());
    const coins=[p.coins,q.coins],budget=g.boss.health;
    let sequence=0;
    const advance=(goal:Vec,fire=false)=>{
      sequence++;
      const d=Math.max(5,distance(p,goal));
      assert(g.submitInput(p.id,{...idleInput(),sequence,moveX:(goal.x-p.x)/d,moveY:(goal.y-p.y)/d,clientTick:g.combatTick}));
      assert(g.submitInput(q.id,{...idleInput(),sequence,fire,aim:Math.atan2(g.boss.y-q.y,g.boss.x-q.x),clientTick:g.combatTick}));
      g.step();return g.drainEvents();
    };
    for(let i=0;i<60;i++)advance(p);
    const pads=g.bossCues().filter((c):c is DistrictArea=>c.kind==='district-area'&&c.style==='cleanse');
    assert.equal(pads.length,2);
    while(g.combatTick<=pads[0].at+2)advance(pads[index]??p);
    const cues=viewOf(g,q.id).bossCues;
    const opening=cues.find(c=>c.kind==='district-ledger-open');
    if(index<0)assert(!opening);
    else assert(opening?.kind==='district-ledger-open'&&opening.owner===p.id&&opening.gold===(index===1));
    assert.equal(budget-g.boss.health,index===1?145:0);
    assert.deepEqual(coins,[p.coins,q.coins]);
    const hp=g.boss.health;
    assert(advance(p,true).some(e=>e.type==='shots'&&e.shots.some(s=>s.owner===q.id)));
    for(let i=0;i<21&&g.boss.health===hp;i++)advance(p);
    assert(g.boss.health<hp);
    return hp-g.boss.health;
  }
  const base=run(-1);
  assert(Math.abs(run(0)-base*ledgerRules.shield)<1e-7);
  assert(Math.abs(run(1)-base*ledgerRules.gold)<1e-7);
});

test('Overlapping survivors keep two separate paper seals with stable leader lines',()=>{
  const f=fixture();f.c.targets.push(actor('two',f.first));f.cast();
  const [a,b]=f.seals(),cues=f.cues();
  const p=sealAnchor(a,cues),q=sealAnchor(b,cues);
  assert.equal(distance(p,q),46);
  assert.equal((p.x+q.x)/2,f.first.x);
  assert.deepEqual(sealAnchor(a,[a]),{x:a.x,y:a.y-65});
});

test('In Baby Gatehouse neither direct route can claim the other circle on the way in',()=>{
  const a=runtimeArena('gatehouse','baby'),p={x:1213,y:280};
  const pair=ledgerCircles({...a,hazardCircles:a.lavaPits},[p],a.bossSpawn,626);
  assert(pair);
  for(const [i,pad] of pair.entries()){
    const other:Vec&{radius:number}=pair[1-i];
    assert.equal(segmentCircle(p,pad,other,other.radius-4),null);
  }
});

test('Crossing lava at the page turn or during the Crazed reply keeps its full fresh warning',()=>{
  const f=fixture('crazed');f.cast();f.until(161);
  f.c.hazardCircles=[{...point(f.first),radius:19}];
  f.until(162);assert(!f.prints('line').length&&f.book.busy());
  move(f.first,{x:448,y:330});f.until(174);
  const line=f.prints('line');assert.equal(line[0].at-174,41);
  const copyTick=line.at(-1)!.at+ticks(.26);
  f.until(copyTick-1);move(f.first,{x:815,y:610});f.until(copyTick);
  assert(!f.prints('copy').length&&f.book.busy());
  move(f.first,{x:1210,y:700});f.until(copyTick+12);
  const [copy]=f.prints('copy');
  assert.equal(copy.at-f.c.tick,41);
  assert(!('owner' in copy));
});
