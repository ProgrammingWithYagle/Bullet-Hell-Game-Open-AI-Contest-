import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const mod=f=>import(pathToFileURL(join(process.cwd(),f)));
const [{Game},{viewOf},{PROTOCOL,CONTENT_REVISION,idleInput},{restRaidInput},{interceptorIds,screenPathClear}]=await Promise.all(
 ['src/shared/game.ts','src/shared/view.ts','src/shared/protocol.ts','tests/helpers/sniper-rest-raid-policy.ts','src/shared/tank-interceptor.ts'].map(mod));
const sha=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const [file,first='41',n='1']=process.argv.slice(2);
function run(seed,late,fresh){
 const g=new Game({mode:'short',difficulty:'baby',seed,maxPlayers:4,openingArenaId:'gatehouse',arenaSelection:'fixed'});
 const host=g.addPlayer('host','Soldier','soldier'),p=g.addPlayer('peer','Senn','tank'),seen=new Map();
 const party=[host,p];
 let request=0,sequence=0;
 const buy=(item)=>g.transact(p.id,{kind:'skill',id:'buy-'+ ++request,item});assert(buy('tank-bastion-1').ok);assert(buy(interceptorIds.entry).ok);
 assert(g.start());const opening=g.boss.id;
 for(let n=0;g.phase==='combat';n++){
    assert(n<10000);
    const v=viewOf(g,p.id);
    for(const actor of party){
      const owner=v.players.find(q=>q.id===actor.id);
      const command=restRaidInput(v,owner,[...seen.values()]);
      if(actor===p)command.e=false;
      assert(g.submitInput(actor.id,{...idleInput(),...command,sequence:++sequence,clientTick:g.combatTick}));
    }
    g.step();
    for(const event of g.drainEvents()){if(event.type==='shots')for(const shot of event.shots)seen.set(shot.id,{...shot,seenAt:g.combatTick});if(event.type==='remove')for(const id of event.ids)seen.delete(id);}
 }
 assert.equal(p.progress.clears,1);
 const exit=g.combatTick,phase=g.phase;
 const sent=late?g.submitInput(p.id,{...idleInput(),e:true,sequence:++sequence,clientTick:g.combatTick-1}):false;
 const seq=sequence,entered=g.tick;
 let bought=false;
 while(g.phase!=='combat'){
   assert(g.tick-entered<5000&&g.phase!=='defeat');
   if(g.phase==='shop'&&!bought){assert.equal(p.totalSp,9);assert(buy(interceptorIds.standfast).ok);bought=true;}
   if(['mutationVote','contractVote'].includes(g.phase)){
      const pick=g.phase==='contractVote'?Math.max(0,g.contractCards.findIndex(c=>c.bossId==='stitchwright')):0;
      for(const actor of party)g.vote(actor.id,pick);
   }
   g.step();
 }
 assert(bought);
 const snap=()=>{
   const k=g.kitStatus(p.id);
   return {now:g.combatTick,ack:p.ack,eAt:p.eAt,dash:p.dashUntil,pending:p.pending.length,x:p.x,y:p.y,phase:k.interceptorPhase,canArm:k.interceptorCanArm,heading:k.interceptorHeading};
 };
 const intermissionTicks=g.tick-entered;
 const timeline=[snap()];
 for(let i=0;i<7;i++){
   assert(g.submitInput(p.id,{...idleInput(),e:fresh&&i===0,sequence:++sequence,clientTick:g.combatTick}));
   g.step();
   timeline.push(snap());
 }
 return {seed,opening,phase,late,fresh,exit,intermissionTicks,seq,sent,encounter:g.encounter,boss:g.boss.id,stage:g.currentArenaId,timeline};
}
const rows=[];
for(let seed=Number(first);seed<Number(first)+Number(n);seed++){
 for(const [late,fresh] of [[false,false],[true,false],[false,true]]){
   const row=run(seed,late,fresh);
   rows.push(row);
   console.log(JSON.stringify({seed,late,fresh,boss:row.boss,phase:row.phase,exit:row.exit,wait:row.intermissionTicks,before:row.timeline[0],last:row.timeline.at(-1)}));
 }
 if(rows.at(-1).boss==='stitchwright')break;
}
writeFileSync(file,JSON.stringify({protocol:PROTOCOL,revision:CONTENT_REVISION,game:sha('src/shared/game.ts'),driver:sha(new URL(import.meta.url)),rows},null,2)+'\n',{flag:'wx'});
