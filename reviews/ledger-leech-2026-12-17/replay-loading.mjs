// Observe the input boundary on an already verified local review pair.
import assert from 'node:assert/strict';
import {setTimeout as sleep} from 'node:timers/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
const [folder,scope,audience]=process.argv.slice(2);
assert(/^reviews\/[a-z0-9-]+$/.test(scope)&&['testing','public'].includes(audience));
const mod=f=>import(pathToFileURL(join(process.cwd(),f)));
const [{Session},{PROTOCOL,CONTENT_REVISION},{restRaidInput},{runTankWorker,ordinaryShort,remember,inputFrame,confirmedPurchase}]=await Promise.all(
 ['src/client/session.ts','src/shared/protocol.ts','tests/helpers/sniper-rest-raid-policy.ts','tests/helpers/tank-interceptor-transport.ts'].map(mod));
const sha=x=>createHash('sha256').update(x).digest('hex');
const meta=JSON.parse(readFileSync(join(scope,'frozen-verification.json')));
const row=meta.audiences.find(a=>a.audience===audience);
assert(meta.passed&&row.passed&&row.caseCount===7);
for(const url of [row.url,row.endpoint])assert(/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(url));
const health=await (await fetch(row.endpoint+'/api/health')).json();
const metrics=async()=>{const m=await (await fetch(row.endpoint+'/api/metrics')).json();return m.rooms===0&&m.connections===0;};
assert(health.protocolVersion===PROTOCOL&&health.contentRevision===CONTENT_REVISION&&health.sourceCommit===meta.sourceCommit&&health.audience===audience);
assert(await metrics());
const code=Buffer.from(await (await fetch(new URL(row.worker.path,row.url))).arrayBuffer());
assert.equal(sha(code),row.worker.sha256);
async function until(predicate,label,ms=10500){
 const start=Date.now();
 while(!await predicate()){
   assert(Date.now()-start<ms,label);
   await sleep(7);
 }
}
async function play(t){
 const v=t.view;
 const actor=()=>v().players.find(p=>p.id===t.id);
 const snap=()=>{const p=actor(),view=v();return {phase:view.phase,tick:view.tick,now:view.combatTick,boss:view.boss.id,ack:p.ack,eAt:p.eAt,dash:p.dashUntil,x:p.x,y:p.y,armed:p.kit.interceptorCanArm};};
 const buy=async (kind,item)=>{const answer=await t.purchase({kind,item});assert(answer.ok,item+' '+answer.reason);};
 await buy('skill','tank-bastion-1');await buy('skill','tank-interceptor-1');assert(actor().weapon);
 for(const item of ['damage','fire-rate','reload'])await t.purchase({kind:'upgrade',item});
 t.start();
 await until(()=>v().phase==='combat','enter first combat');
 const start=snap(),stop=Date.now()+171000;
 while(v().phase==='combat'){
   assert(Date.now()<stop);
   t.input({...restRaidInput(v(),actor(),[...t.observed.values()]),e:false});
   t.allyPolicy?.();
   await sleep(23);
 }
 t.stopAlly?.();
 assert.equal(actor().progress.clears,1);
 assert.equal(actor().eAt,0);
 const cleared=snap();
 let voted='';
 await until(()=>{
    if((v().phase==='mutationVote'||v().phase==='contractVote')&&voted!==v().phase){t.vote(0);voted=v().phase;}
    return v().phase==='shop';
 },'enter shop',60000);
 await buy('skill','tank-interceptor-standfast-1');
 await until(()=>v().phase==='loading'&&v().phaseEnds-v().tick<=5,'loading',70000);
 const sent=snap(),remaining=v().phaseEnds-v().tick;
 assert(remaining>=1&&remaining<=5&&sent.eAt<=sent.now);
 const edge=t.input({e:true});
 await until(()=>v().phase==='combat','second combat');
 const entry=snap(),neutral=t.input({});
 await until(()=>actor().ack>=neutral&&v().combatTick>=sent.now+8,'neutral');
 const observed=snap();
 assert(observed.ack>=neutral&&observed.dash<=observed.eAt&&observed.now>sent.now);
 const replay=observed.eAt>sent.now;
 let after;
 if(!replay){
   assert(observed.armed&&observed.x===start.x&&observed.y===start.y);
   const live=t.input({e:true});
   await until(()=>actor().ack>=live&&actor().eAt>v().combatTick,'fresh charge');
   after=snap();
 }
 return {start,cleared,sent,remaining,edge,entry,neutral,observed,replay,after};
}
async function peer(){
 const host=new Session(row.endpoint),tank=new Session(row.endpoint);
 const join={...ordinaryShort,maxPlayers:4};
 const events=[],observed=new Map(),answers=[];
 let h=0,p=0;
 tank.onEvents=batch=>remember(events,observed,batch,tank.view?.combatTick??0);
 tank.onPurchase=a=>answers.push(a);
 try{
   await host.connect({...join,name:'Control',classId:'soldier'});
   await tank.connect({...join,name:'Senn',classId:'tank'},{roomId:host.room.roomId});
   await until(()=>host.view?.players.length===2&&tank.view?.players.length===2,'two players');
   assert.equal(tank.view.owner,host.id);assert.notEqual(tank.id,host.id);
   const send=opts=>host.input(inputFrame(host.view,++h,opts));
   const result=await play({id:tank.id,events,observed,view:()=>tank.view,input:opts=>{tank.input(inputFrame(tank.view,++p,opts));return p;},start:()=>host.start(),
     vote:n=>{host.vote(n);tank.vote(n);},stopAlly:()=>send({}),
     allyPolicy:()=>{const name=host.view.players.find(o=>o.id===host.id);if(name?.status==='active')send(restRaidInput(host.view,name,[...observed.values()]));},
     purchase:async cmd=>{const at=answers.length;tank.purchase(cmd);await until(()=>confirmedPurchase(tank.view,tank.id,cmd,answers[at]),'purchase');return answers[at];}});
   host.endMatch();await until(()=>host.view?.endedByHost&&tank.view?.endedByHost,'exit');return result;
 }finally{await tank.close();await host.close();}
}
const results=await Promise.allSettled([runTankWorker(code.toString('utf8'),play),peer()]);
await until(metrics,'probe room closed',20000);
const trials=results.map(({status,value,reason},i)=>({transport:i?'peer':'worker',status,...value,...(reason?{error:String(reason)}:{})}));
const report={audience,source:meta.sourceCommit,protocol:PROTOCOL,content:CONTENT_REVISION,worker:sha(code),trialDriver:sha(readFileSync(new URL(import.meta.url))),trials};
writeFileSync(folder,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(trials.map(t=>[t.transport,t.status,t.error,t.replay,t.remaining,t.sent?.now,t.observed?.now,t.observed?.eAt,t.observed?.y,t.after?.eAt]));
assert(trials.every(t=>t.status==='fulfilled'));
