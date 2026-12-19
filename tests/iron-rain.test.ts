import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game, data } from '../src/shared/game.ts';
import { idleInput, type ClassId, type Shot } from '../src/shared/protocol.ts';

const totalDamage = (shots: readonly Shot[]) => shots.reduce((sum,shot) => sum+shot.damage,0);

function fight(classId: ClassId, tier: number, iron: boolean, capstone?: string) {
  const game = new Game({mode:'standard',difficulty:'normal',seed:73,maxPlayers:1,openingArenaId:'gatehouse'});
  game.encounter = 9;
  const player = game.addPlayer('solo','Balance fixture',classId);
  const weapon = data.weapons.find(row => row.classId===classId && row.tier===tier)!;
  if (tier>0) assert(game.transact(player.id,{kind:'weapon',item:weapon.id,id:'weapon'}).ok);
  function learn(id: string) {
    const node = data.skills.find(card => card.id===id)!;
    if (node.prerequisite) learn(node.prerequisite);
    assert(game.transact(player.id,{kind:'skill',item:id,id:'skill-'+id}).ok,id);
  }
  if (capstone) learn(capstone);
  if (iron) game.mutations.push({id:'iron-rain',remaining:3});
  assert(game.start());
  const arena = {...game.arena,obstacles:[],lavaPits:[]};
  Object.defineProperty(game,'arena',{get:() => arena});
  Object.defineProperty(game,'obstacles',{get:() => arena.obstacles});
  Object.assign(player,{x:630,y:620,oldX:630,oldY:620});
  Object.assign(game.boss,{x:1310,y:760,staggerUntil:9999});
  function step(fire: boolean) {
    assert(game.submitInput(player.id,{...idleInput(),aim:0,fire,sequence:player.ack+1,clientTick:game.combatTick}));
    game.step();
    return game.drainEvents().flatMap(event => event.type === 'shots' ? event.shots.filter(shot => shot.owner===player.id) : []);
  }
  function fire() {
    const ammo = player.ammo;
    const shots = step(true);
    for (let tick=0;tick<20;tick++) shots.push(...step(false));
    assert.equal(player.ammo,ammo-1);
    return shots;
  }
  return {game,player,weapon,fire};
}

test('Iron Rain shares one round across one extra projectile and keeps the same damage budget per full volley', () => {
  for (const weapon of data.weapons.filter(row => row.classId!=='swordsman')) {
    const ordinary = fight(weapon.classId as ClassId,weapon.tier,false).fire();
    const spread = fight(weapon.classId as ClassId,weapon.tier,true).fire();
    assert.equal(ordinary.length,weapon.pellets,weapon.id);
    assert.equal(spread.length,ordinary.length+1,weapon.id);
    assert.equal(new Set(spread.map(shot => shot.id)).size,spread.length,weapon.id);
    assert(spread.every(shot => shot.damage>0 && Math.hypot(shot.vx,shot.vy)>0),weapon.id);
    assert(Math.abs(totalDamage(spread)/totalDamage(ordinary)-.95)<.0001,weapon.id);
    if (weapon.pellets===1) {
      const arc = Math.abs(Math.atan2(spread[0].vy,spread[0].vx)-Math.atan2(spread[1].vy,spread[1].vx));
      assert(arc >= 8.99 * Math.PI/180,weapon.id);
    }
  }
});

test('a bought extra-projectile capstone keeps its own contribution when Iron Rain changes the volley', () => {
  const ordinary = fight('tank',3,false,'tank-breaching-path-1-6').fire();
  const spread = fight('tank',3,true,'tank-breaching-path-1-6').fire();
  assert.equal(ordinary.length,9);
  assert.equal(spread.length,10);
  assert(Math.abs(totalDamage(spread)/totalDamage(ordinary)-.95)<.0001);
});

test('Iron Rain sword cuts gain one ordinary target and preserve the paid melee delivery', () => {
  const rows = [false,true].map(iron => {
    const f = fight('swordsman',3,iron);
    const targets = Array.from({length:7},(_,i) => f.game.minions.spawn(9000+i,{kind:'ordinary',x:720+(i%2)*12,
      y:620+(i-3)*12,health:1000,radius:8,damage:0,speed:0},f.game.combatTick)!);
    assert.equal(f.fire().length,0);
    const injured = targets.map(target=>1000-target.health).filter(loss=>loss>0);
    assert(injured.length>0);
    return injured;
  });
  assert.equal(rows[1].length,rows[0].length+1);
  assert(rows[1].every(value=>Math.abs(value/rows[0][0]-.95)<.0001));
});
